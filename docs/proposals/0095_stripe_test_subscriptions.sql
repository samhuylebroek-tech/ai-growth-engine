-- PROPOSED migration 0095: Stripe test-mode subscriptions (staging via apply-proposal.ts; production needs separate approval).
-- Only the signature-verified payments webhook (service role) may change billing state, through one function.
ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS stripe_customer_id text;
ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS payment_environment text CHECK (payment_environment IN ('sandbox','live'));
ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS current_period_end timestamptz;
ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS cancel_at_period_end boolean NOT NULL DEFAULT false;
ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS provider_event_at timestamptz;

CREATE TABLE IF NOT EXISTS public.billing_events (
  event_id text PRIMARY KEY CHECK (length(event_id) BETWEEN 3 AND 255),
  environment text NOT NULL CHECK (environment IN ('sandbox','live')),
  event_type text NOT NULL,
  org_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  received_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.billing_events FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.billing_events TO service_role;
ALTER TABLE public.billing_events ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.apply_stripe_subscription(
  _event_id text, _env text, _event_type text, _event_at timestamptz, _org uuid,
  _plan text, _cycle text, _status text, _customer text, _subscription text,
  _period_start timestamptz, _period_end timestamptz, _trial_end timestamptz, _cancel_at_end boolean
) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
  -- Owner choice: a paid plan's monthly credits are available right away; top up only to the plan amount for this month.
  IF _status = 'active' THEN
    SELECT monthly_credits INTO credits FROM public.plans WHERE key = _plan;
    SELECT coalesce(sum(delta),0) INTO granted FROM public.credit_ledger
      WHERE org_id = _org AND reason = 'plan_grant' AND created_at >= date_trunc('month', now());
    IF coalesce(credits,0) > granted THEN
      INSERT INTO public.credit_ledger(org_id, delta, reason, ref)
        VALUES (_org, credits - granted, 'plan_grant', left('stripe:' || _event_id, 100));
    END IF;
  END IF;
  INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
    VALUES (_org, NULL, 'billing.subscription_synced', 'subscription', left(_subscription,100),
      jsonb_build_object('status', _status, 'plan', _plan, 'environment', _env, 'event', _event_type));
  RETURN 'applied';
END $$;
REVOKE ALL ON FUNCTION public.apply_stripe_subscription(text,text,text,timestamptz,uuid,text,text,text,text,text,timestamptz,timestamptz,timestamptz,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_stripe_subscription(text,text,text,timestamptz,uuid,text,text,text,text,text,timestamptz,timestamptz,timestamptz,boolean) TO service_role;
