-- Proposal 0105: a goal's "primary" priority raises its tasks in the automated run queue, so members can no longer
-- award it to themselves. Editors and above may; a member may only when no other active primary goal exists.
create or replace function public.guard_goal_priority()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.priority is distinct from 'primary' then return new; end if;
  if tg_op = 'UPDATE' and old.priority = 'primary' then return new; end if;
  -- Server-side maintenance without a signed-in user is not a member request.
  if auth.uid() is null then return new; end if;
  if public.has_workspace_role(new.workspace_id, 'editor'::public.org_role) then return new; end if;
  if not exists (
    select 1 from public.growth_goals g
     where g.workspace_id = new.workspace_id and g.status = 'active'
       and g.priority = 'primary' and g.id <> new.id
  ) then return new; end if;
  raise exception 'Only an editor or administrator can make a goal the primary goal.' using errcode = '42501';
end $$;

revoke all on function public.guard_goal_priority() from public, anon, authenticated;

drop trigger if exists growth_goal_priority_guard on public.growth_goals;
create trigger growth_goal_priority_guard
  before insert or update of priority on public.growth_goals
  for each row execute function public.guard_goal_priority();