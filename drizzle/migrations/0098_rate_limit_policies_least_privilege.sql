DROP POLICY IF EXISTS "signed-in users read rate limits" ON public.rate_limit_policies;
REVOKE ALL ON public.rate_limit_policies FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.rate_limit_policies TO service_role;
ALTER TABLE public.rate_limit_policies ENABLE ROW LEVEL SECURITY;