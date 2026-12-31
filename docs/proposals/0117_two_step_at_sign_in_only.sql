-- PROPOSED migration 0117: owner decision (30 Dec 2026) — customers with two-step verification are asked at every
-- sign-in only, not again every 12 hours. The control center keeps its 15-minute rule (session_mfa_verified).
CREATE OR REPLACE FUNCTION public.mfa_satisfied()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(auth.jwt()->>'aal', '') = 'aal2'
      OR NOT EXISTS (SELECT 1 FROM auth.mfa_factors f WHERE f.user_id = auth.uid() AND f.status = 'verified')
$$;
