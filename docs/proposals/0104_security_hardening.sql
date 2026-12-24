-- Proposal 0104 — security hardening before public launch (21 Dec 2026).
-- No table, column or data change. Three permission tightenings:
--
-- 1. Internal trigger functions are no longer callable through the API by anyone. Triggers keep working: the
--    database runs them itself and does not check the caller's EXECUTE right when a trigger fires.
-- 2. task_run_gate_message gets a fixed search_path like every other function.
-- 3. Co-member profile names are readable only while the shared organization is active, matching has_org_role,
--    so a suspended organization no longer exposes colleagues' names.

do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prorettype = 'trigger'::regtype
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
  end loop;
end $$;

alter function public.task_run_gate_message(text) set search_path = public;

create or replace function public.shares_org_with(_user uuid)
returns boolean
language sql
stable security definer
set search_path to 'public'
as $function$
  select exists(
    select 1
      from public.organization_members a
      join public.organization_members b on a.org_id = b.org_id
      join public.organizations o on o.id = a.org_id
     where a.user_id = auth.uid() and b.user_id = _user and o.status = 'active')
$function$;

-- Follow-up applied the same day as drizzle migration 0101 (proposal 0105): a BEFORE trigger on growth_goals lets
-- only editors and above set priority = 'primary', except when the business has no other active primary goal.
