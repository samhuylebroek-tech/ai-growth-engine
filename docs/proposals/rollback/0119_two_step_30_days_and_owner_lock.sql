-- Rollback for 0119: back to "customers at every sign-in only, control center every 15 minutes".
-- The main-administrator lock (one named account, two-step verification first) is deliberately NOT rolled back:
-- re-apply the function bodies from drizzle 0116 only on an explicit owner decision.
CREATE OR REPLACE FUNCTION public.session_mfa_verified() RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT public.session_mfa_age_ok(900)
$$;
CREATE OR REPLACE FUNCTION public.mfa_satisfied() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(auth.jwt()->>'aal', '') = 'aal2'
      OR NOT EXISTS (SELECT 1 FROM auth.mfa_factors f WHERE f.user_id = auth.uid() AND f.status = 'verified')
$$;
