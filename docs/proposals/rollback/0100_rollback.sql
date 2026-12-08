-- Rollback for 0100: restores the 0061 read access exactly.
GRANT SELECT ON public.rate_limit_policies TO authenticated;
DROP POLICY IF EXISTS "signed-in users read rate limits" ON public.rate_limit_policies;
CREATE POLICY "signed-in users read rate limits" ON public.rate_limit_policies FOR SELECT TO authenticated USING (true);
