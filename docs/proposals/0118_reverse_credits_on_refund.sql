-- PROPOSED migration 0118: a refunded or disputed payment takes back the plan credits it paid for.
-- Before: the payment callback only handled subscription events. A customer who got the money back
-- kept the monthly credits and could still spend them on AI work.
-- Now: the signature-verified callback (service role, as for apply_stripe_subscription) reports the
-- charge, its amount and how much of it went back. The refunded share of one month of plan credits is
-- removed: at most what payments added (free trial credits stay), never below a balance of zero and
-- never twice for the same charge. No data is changed by
-- this migration itself; no table, column, policy or other function changes.
CREATE OR REPLACE FUNCTION public.apply_stripe_payment_reversal(
  _event_id text, _env text, _event_type text, _customer text, _charge text,
  _charge_amount bigint, _reversed_amount bigint
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE sub public.subscriptions; o uuid; base int; target int; already int; bal int; take int; inserted int; refkey text;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  IF _env IS NULL OR _env NOT IN ('sandbox','live')
     OR _event_id IS NULL OR length(_event_id) NOT BETWEEN 3 AND 255
     OR _event_type IS NULL OR length(_event_type) NOT BETWEEN 3 AND 100
     OR _customer IS NULL OR length(_customer) NOT BETWEEN 3 AND 255
     OR _charge IS NULL OR length(_charge) NOT BETWEEN 3 AND 80
     OR _charge_amount IS NULL OR _charge_amount <= 0
     OR _reversed_amount IS NULL OR _reversed_amount < 0 THEN RAISE EXCEPTION 'invalid billing input'; END IF;
  SELECT s.org_id INTO o FROM public.subscriptions s
    WHERE s.stripe_customer_id = _customer AND s.payment_environment = _env AND s.provider = 'stripe'
    ORDER BY s.org_id LIMIT 1;
  IF o IS NULL THEN RETURN 'unknown_customer'; END IF;
  INSERT INTO public.billing_events(event_id, environment, event_type, org_id) VALUES (_event_id, _env, _event_type, o)
    ON CONFLICT (event_id) DO NOTHING;
  GET DIAGNOSTICS inserted = ROW_COUNT;
  IF inserted = 0 THEN RETURN 'duplicate'; END IF;
  PERFORM 1 FROM public.organizations WHERE id = o FOR UPDATE;
  SELECT * INTO sub FROM public.subscriptions WHERE org_id = o FOR UPDATE;
  SELECT monthly_credits INTO base FROM public.plans WHERE key = sub.plan_key;
  -- Only credits that a payment actually added can be taken back; free trial credits are never touched.
  SELECT least(coalesce(base, 0), coalesce(sum(delta), 0))::int INTO base FROM public.credit_ledger
    WHERE org_id = o AND reason = 'plan_grant' AND (ref LIKE 'stripe:%' OR ref LIKE 'monthly:%');
  -- The refunded share of one month of plan credits, counted per charge so repeated or partial refunds add up correctly.
  target := ceil(coalesce(base, 0)::numeric * least(_reversed_amount, _charge_amount) / _charge_amount)::int;
  refkey := left('stripe_reversal:' || _charge, 100);
  SELECT coalesce(-sum(delta), 0) INTO already FROM public.credit_ledger
    WHERE org_id = o AND reason = 'adjustment' AND ref = refkey;
  -- Read the ledger directly: credit_balance() is for signed-in members and refuses the payment callback.
  SELECT greatest(coalesce(sum(delta), 0), 0)::int INTO bal FROM public.credit_ledger WHERE org_id = o;
  take := least(greatest(target - already, 0), bal);
  IF take > 0 THEN
    INSERT INTO public.credit_ledger(org_id, delta, reason, ref) VALUES (o, -take, 'adjustment', refkey);
  END IF;
  INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
    VALUES (o, NULL, 'billing.payment_reversed', 'subscription', left(coalesce(sub.provider_ref, _charge), 100),
      jsonb_build_object('environment', _env, 'event', _event_type, 'charge', _charge,
        'charge_amount', _charge_amount, 'reversed_amount', _reversed_amount,
        'credits_due', greatest(target - already, 0), 'credits_removed', take));
  RETURN CASE WHEN take > 0 THEN 'applied' ELSE 'nothing_to_remove' END;
END $$;
REVOKE ALL ON FUNCTION public.apply_stripe_payment_reversal(text,text,text,text,text,bigint,bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_stripe_payment_reversal(text,text,text,text,text,bigint,bigint) TO service_role;
