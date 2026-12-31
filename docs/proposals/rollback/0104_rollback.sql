-- Rollback for proposal 0104: restores the previous co-member rule. The revoked trigger-function rights and the
-- fixed search_path are safe to keep and are deliberately not restored.
create or replace function public.shares_org_with(_user uuid)
returns boolean
language sql
stable security definer
set search_path to 'public'
as $function$
  select exists(select 1 from public.organization_members a join public.organization_members b on a.org_id = b.org_id where a.user_id = auth.uid() and b.user_id = _user)
$function$;
