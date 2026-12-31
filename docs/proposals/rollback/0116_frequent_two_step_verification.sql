-- Rollback for 0116: two-step confirmation no longer expires and is no longer enforced for organization data.
CREATE OR REPLACE FUNCTION public.session_mfa_verified()
RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public' AS $$ SELECT coalesce(auth.jwt()->>'aal', '') = 'aal2' $$;
CREATE OR REPLACE FUNCTION public.has_org_role(_org uuid, _min public.org_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  select exists(
    select 1 from public.organization_members m join public.organizations o on o.id = m.org_id
    where m.org_id = _org and m.user_id = auth.uid() and o.status = 'active'
      and public.role_rank(m.role) >= public.role_rank(_min))
$$;
DROP FUNCTION IF EXISTS public.platform_owner_setup_state();
DROP FUNCTION IF EXISTS public.mfa_satisfied();
DROP FUNCTION IF EXISTS public.session_mfa_age_ok(integer);
