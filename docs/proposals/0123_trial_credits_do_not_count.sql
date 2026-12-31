-- 0123 (owner decision, 31 Dec 2026): switching from the free trial to a paid plan gives extra credits.
-- Reason: both the payment event and the monthly grant counted the 200 trial credits as "already granted this
-- month", so a customer who paid during the trial month received nothing on top.
-- Change: the trial grant (ref 'trial') no longer counts. The first payment adds the full monthly amount of the
-- plan on top of the remaining balance. Switching plans within one month still tops up to the new amount, so
-- nobody collects twice. Refund reversal (0118) is unchanged: it only takes back credits a payment added.
-- Impact: data untouched; only future grants change. Rollback: docs/proposals/rollback/0123_rollback.sql.
CREATE OR REPLACE FUNCTION public.ensure_monthly_credit_grant(_org uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE sub public.subscriptions%ROWTYPE; credits int; granted int; period timestamptz := date_trunc('month',now()); refkey text; added int;
BEGIN
  IF NOT public.has_org_role(_org,'member') THEN RAISE EXCEPTION 'forbidden'; END IF;
  PERFORM 1 FROM public.organizations WHERE id=_org FOR UPDATE;
  SELECT * INTO sub FROM public.subscriptions WHERE org_id=_org;
  IF sub.org_id IS NULL OR sub.status <> 'active' OR sub.plan_key='trial' THEN RETURN 0; END IF;
  SELECT monthly_credits INTO credits FROM public.plans WHERE key=sub.plan_key;
  IF credits IS NULL OR credits<=0 THEN RETURN 0; END IF;
  -- Count the paid-plan grants of this month (also the one a payment event already gave) and top up to the plan amount.
  -- The free-trial grant (ref 'trial') is not counted: switching to a paid plan gives its credits on top (owner, 31 Dec 2026).
  SELECT coalesce(sum(delta),0) INTO granted FROM public.credit_ledger
    WHERE org_id=_org AND reason='plan_grant' AND ref IS DISTINCT FROM 'trial' AND created_at >= period;
  IF granted >= credits THEN RETURN 0; END IF;
  refkey := 'monthly:' || to_char(period AT TIME ZONE 'UTC','YYYY-MM');
  INSERT INTO public.credit_ledger(org_id,delta,reason,ref,created_by) VALUES(_org,credits-granted,'plan_grant',refkey,auth.uid()) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS added=ROW_COUNT;
  IF added=1 THEN
    UPDATE public.subscriptions SET current_period_start=period WHERE org_id=_org;
    INSERT INTO public.audit_logs(org_id,actor_id,action,target_type,target_id,metadata)
      VALUES(_org,auth.uid(),'credits.monthly_granted','organization',_org::text,jsonb_build_object('period',refkey,'credits',credits-granted));
  END IF;
  RETURN CASE WHEN added=1 THEN credits-granted ELSE 0 END;
END $function$;

CREATE OR REPLACE FUNCTION public.apply_stripe_subscription(_event_id text, _env text, _event_type text, _event_at timestamp with time zone, _org uuid, _plan text, _cycle text, _status text, _customer text, _subscription text, _period_start timestamp with time zone, _period_end timestamp with time zone, _trial_end timestamp with time zone, _cancel_at_end boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE cur public.subscriptions; credits int; granted int; inserted int;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  IF _env NOT IN ('sandbox','live') OR _status NOT IN ('trialing','active','past_due','canceled')
     OR _cycle NOT IN ('monthly','yearly') THEN RAISE EXCEPTION 'invalid billing input'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.plans WHERE key = _plan AND key NOT IN ('trial','enterprise')) THEN RAISE EXCEPTION 'unknown plan'; END IF;
  INSERT INTO public.billing_events(event_id, environment, event_type, org_id) VALUES (_event_id, _env, _event_type, _org)
    ON CONFLICT (event_id) DO NOTHING;
  GET DIAGNOSTICS inserted = ROW_COUNT;
  IF inserted = 0 THEN RETURN 'duplicate'; END IF;
  PERFORM 1 FROM public.organizations WHERE id = _org FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknown organization'; END IF;
  SELECT * INTO cur FROM public.subscriptions WHERE org_id = _org FOR UPDATE;
  -- Another Stripe subscription or an older event never overwrites the current state.
  IF cur.org_id IS NOT NULL AND cur.provider = 'stripe' AND cur.provider_ref IS DISTINCT FROM _subscription
     AND cur.status IN ('active','trialing','past_due') AND _status = 'canceled' THEN RETURN 'ignored_other'; END IF;
  IF cur.provider_event_at IS NOT NULL AND _event_at < cur.provider_event_at AND cur.provider_ref = _subscription THEN RETURN 'stale'; END IF;
  INSERT INTO public.subscriptions(org_id, plan_key, status, billing_cycle, trial_ends_at, current_period_start, provider, provider_ref,
      stripe_customer_id, payment_environment, current_period_end, cancel_at_period_end, provider_event_at)
    VALUES (_org, _plan, _status, _cycle, _trial_end, coalesce(_period_start, now()), 'stripe', _subscription,
      _customer, _env, _period_end, coalesce(_cancel_at_end,false), _event_at)
  ON CONFLICT (org_id) DO UPDATE SET plan_key = EXCLUDED.plan_key, status = EXCLUDED.status, billing_cycle = EXCLUDED.billing_cycle,
      trial_ends_at = EXCLUDED.trial_ends_at, current_period_start = EXCLUDED.current_period_start, provider = 'stripe',
      provider_ref = EXCLUDED.provider_ref, stripe_customer_id = EXCLUDED.stripe_customer_id, payment_environment = EXCLUDED.payment_environment,
      current_period_end = EXCLUDED.current_period_end, cancel_at_period_end = EXCLUDED.cancel_at_period_end, provider_event_at = EXCLUDED.provider_event_at;
  -- Owner choice: a paid plan's monthly credits are available right away; top up to the plan amount for this month.
  -- The free-trial grant (ref 'trial') is not counted, so the first payment adds the full plan amount (owner, 31 Dec 2026).
  IF _status = 'active' THEN
    SELECT monthly_credits INTO credits FROM public.plans WHERE key = _plan;
    SELECT coalesce(sum(delta),0) INTO granted FROM public.credit_ledger
      WHERE org_id = _org AND reason = 'plan_grant' AND ref IS DISTINCT FROM 'trial' AND created_at >= date_trunc('month', now());
    IF coalesce(credits,0) > granted THEN
      INSERT INTO public.credit_ledger(org_id, delta, reason, ref)
        VALUES (_org, credits - granted, 'plan_grant', left('stripe:' || _event_id, 100));
    END IF;
  END IF;
  INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
    VALUES (_org, NULL, 'billing.subscription_synced', 'subscription', left(_subscription,100),
      jsonb_build_object('status', _status, 'plan', _plan, 'environment', _env, 'event', _event_type));
  RETURN 'applied';
END $function$;
