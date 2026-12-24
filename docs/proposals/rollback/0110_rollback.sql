-- Rollback of 0110: restore the earlier plan list. Refused while an organization is on a new plan.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM public.subscriptions WHERE plan_key IN ('essential','growth','pro')) THEN
    RAISE EXCEPTION 'organizations use the new plans; move them first';
  END IF;
END $$;
UPDATE public.plans SET active = true, is_public = true, updated_at = now() WHERE key IN ('starter','professional','agency','enterprise');
UPDATE public.plans SET tier = 3, monthly_credits = 15000, price_monthly_eur = 399, price_yearly_eur = 3990,
  description = 'For established teams', updated_at = now() WHERE key = 'business';
UPDATE public.plan_entitlements SET limit_value = v.l FROM (VALUES ('workspaces',10),('seats',25),('documents',1000)) AS v(f,l)
  WHERE plan_key = 'business' AND feature_key = v.f;
DELETE FROM public.plans WHERE key IN ('essential','growth','pro');
