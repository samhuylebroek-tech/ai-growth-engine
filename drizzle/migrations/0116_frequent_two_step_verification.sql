-- PROPOSED migration 0116: two-step verification is asked for regularly and is enforced once switched on.
-- 1. The Platform Owner's confirmation now expires: the authenticator code must be at most 15 minutes old.
-- 2. An account that switched two-step verification on reaches organization data only from a session confirmed
--    with the authenticator at most 12 hours ago. Accounts without it are unaffected.
-- 3. A read-only helper tells the sign-in screen for the owner area whether the one-time owner set-up is still open.
CREATE OR REPLACE FUNCTION public.session_mfa_age_ok(_max_seconds integer)
RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT coalesce(auth.jwt()->>'aal', '') = 'aal2'
     AND coalesce((
           SELECT max((e->>'timestamp')::bigint)
           FROM jsonb_array_elements(CASE WHEN jsonb_typeof(auth.jwt()->'amr') = 'array' THEN auth.jwt()->'amr' ELSE '[]'::jsonb END) e
           WHERE e->>'method' = 'totp' AND (e->>'timestamp') ~ '^[0-9]{1,12}$'
         ), 0) >= extract(epoch FROM now())::bigint - greatest(_max_seconds, 0)
$$;

CREATE OR REPLACE FUNCTION public.session_mfa_verified()
RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT public.session_mfa_age_ok(900)
$$;

CREATE OR REPLACE FUNCTION public.mfa_satisfied()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.session_mfa_age_ok(43200)
      OR NOT EXISTS (SELECT 1 FROM auth.mfa_factors f WHERE f.user_id = auth.uid() AND f.status = 'verified')
$$;
REVOKE EXECUTE ON FUNCTION public.mfa_satisfied() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mfa_satisfied() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.session_mfa_age_ok(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.session_mfa_age_ok(integer) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.has_org_role(_org uuid, _min public.org_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select exists(
    select 1 from public.organization_members m join public.organizations o on o.id = m.org_id
    where m.org_id = _org and m.user_id = auth.uid() and o.status = 'active'
      and public.role_rank(m.role) >= public.role_rank(_min))
    and public.mfa_satisfied()
$$;

CREATE OR REPLACE FUNCTION public.platform_owner_setup_state()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object(
    'initialized', EXISTS (SELECT 1 FROM public.platform_owner_initialization)
                OR EXISTS (SELECT 1 FROM public.platform_roles WHERE role = 'platform_owner'),
    'requested', EXISTS (SELECT 1 FROM public.platform_owner_requests r
                         WHERE r.user_id = auth.uid() AND r.completed_at IS NULL AND r.expires_at > now()))
$$;
REVOKE EXECUTE ON FUNCTION public.platform_owner_setup_state() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_owner_setup_state() TO authenticated;
