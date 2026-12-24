-- PROPOSED migration 0100: signed-in users no longer read rate_limit_policies directly.
-- Found by the phase-6 scan (policy "signed-in users read rate limits" USING (true)). The table holds 14 global
-- rules and no tenant data; the app never selects it, and only SECURITY DEFINER functions (limit_for,
-- check/consume_rate_limit, the insert triggers) read it, so they keep working as table owner. Idempotent.
DROP POLICY IF EXISTS "signed-in users read rate limits" ON public.rate_limit_policies;
REVOKE ALL ON public.rate_limit_policies FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.rate_limit_policies TO service_role;
ALTER TABLE public.rate_limit_policies ENABLE ROW LEVEL SECURITY;
