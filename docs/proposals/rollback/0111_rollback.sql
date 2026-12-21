-- Rollback of 0111: members can again record and finalize experiment results, a member can again set the
-- first primary goal, and log_audit accepts any member and any action, as in drizzle 0083/0084, 0101 and 0003.
DROP TRIGGER IF EXISTS experiment_observations_editor ON public.experiment_observations;
DROP TRIGGER IF EXISTS growth_experiments_result_editor ON public.growth_experiments;
DROP FUNCTION IF EXISTS public.guard_experiment_observation_role();
DROP FUNCTION IF EXISTS public.guard_experiment_result_role();
DROP FUNCTION IF EXISTS public.require_evidence_editor(uuid);

CREATE OR REPLACE FUNCTION public.guard_goal_priority()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
begin
  if new.priority is distinct from 'primary' then return new; end if;
  if tg_op = 'UPDATE' and old.priority = 'primary' then return new; end if;
  if auth.uid() is null then return new; end if;
  if public.has_workspace_role(new.workspace_id, 'editor'::public.org_role) then return new; end if;
  if not exists (
    select 1 from public.growth_goals g
     where g.workspace_id = new.workspace_id and g.status = 'active'
       and g.priority = 'primary' and g.id <> new.id
  ) then return new; end if;
  raise exception 'Only an editor or administrator can make a goal the primary goal.' using errcode = '42501';
end $$;

CREATE OR REPLACE FUNCTION public.log_audit(_org uuid, _action text, _target_type text, _target_id text, _metadata jsonb DEFAULT '{}'::jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if _org is not null and not public.is_org_member(_org) and not public.is_platform_staff() then raise exception 'forbidden'; end if;
  insert into public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
  values (_org, auth.uid(), left(_action,100), left(_target_type,50), left(_target_id,100), coalesce(_metadata,'{}'::jsonb));
end $$;
