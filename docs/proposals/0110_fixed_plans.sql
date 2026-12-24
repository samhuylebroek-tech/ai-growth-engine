-- APPROVED and applied as a data-only update on 21 Dec 2026 22:06 UTC (connected Lovable Cloud).
-- Proposal 0110: the four fixed plans from the owner's definitive commercial strategy (21 Dec 2026, 19/39/79/149).
-- Data only; no table, policy or function changes. Earlier plans are hidden, not deleted, so history stays readable.
INSERT INTO public.plans (key, name, tier, active, is_public, description, monthly_credits, price_monthly_eur, price_yearly_eur) VALUES
  ('essential', 'Essential', 1, true, true, 'For the self-employed and small businesses getting started', 75, 19, 190),
  ('growth', 'Growth', 2, true, true, 'For growing businesses with a small team', 250, 39, 390),
  ('pro', 'Pro', 3, true, true, 'For teams that run marketing every week', 750, 79, 790)
ON CONFLICT (key) DO NOTHING;

-- Limits: Essential, Growth and Pro take over the limits of the earlier Starter, Professional and Business plans.
INSERT INTO public.plan_entitlements (plan_key, feature_key, limit_value)
SELECT m.new_key, e.feature_key, e.limit_value
FROM (VALUES ('essential', 'starter'), ('growth', 'professional'), ('pro', 'business')) AS m(new_key, old_key)
JOIN public.plan_entitlements e ON e.plan_key = m.old_key
ON CONFLICT (plan_key, feature_key) DO NOTHING;

-- Business becomes the top plan and takes over the limits of the earlier Agency plan (without client organizations).
UPDATE public.plan_entitlements b SET limit_value = a.limit_value
FROM public.plan_entitlements a
WHERE b.plan_key = 'business' AND a.plan_key = 'agency' AND a.feature_key = b.feature_key;
UPDATE public.plans SET tier = 4, monthly_credits = 1750, price_monthly_eur = 149, price_yearly_eur = 1490,
  description = 'For established teams with several brands or locations', updated_at = now() WHERE key = 'business';

-- No fifth plan and no custom plan: the earlier names are closed for new customers and hidden from the website.
UPDATE public.plans SET active = false, is_public = false, updated_at = now()
WHERE key IN ('starter', 'professional', 'agency', 'enterprise');
