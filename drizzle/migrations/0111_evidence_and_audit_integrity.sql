-- PROPOSED migration 0111: results that count as evidence, and the change log, can only be written by the
-- people responsible for them. Findings of the deep security scan and the break-in test of 21 Dec 2026.
--  1. Experiment results: recording measurements and closing an experiment (evaluate / complete) now needs
--     editor rights in that business. A plain member could enter invented counts and finish the experiment,
--     after which the result counted as measured evidence.
--  2. Primary goal: only an editor or higher can make a goal the primary goal, also when it is the first one.
--     The primary goal moves its tasks ahead in automated runs.
--  3. Change log: log_audit only accepts an organization administrator, a fixed list of actions and a real
--     organization, and marks the entry as written from the app. Any member could write any log line for
--     their organization, and any signed-in user could write lines without an organization, so a log line
--     that looked like a credit correction or a billing change could be forged.
-- No existing rows are changed. Idempotent.

CREATE OR REPLACE FUNCTION public.require_evidence_editor(_workspace uuid)
RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Server-side maintenance without a signed-in user is not a member request.
  IF auth.uid() IS NULL THEN RETURN; END IF;
  IF NOT public.has_workspace_role(_workspace, 'editor'::public.org_role) THEN
    RAISE EXCEPTION 'Only an editor or administrator can record or finalize experiment results.' USING ERRCODE = '42501';
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.require_evidence_editor(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.require_evidence_editor(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.guard_experiment_observation_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.require_evidence_editor(NEW.workspace_id);
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_experiment_observation_role() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS experiment_observations_editor ON public.experiment_observations;
CREATE TRIGGER experiment_observations_editor BEFORE INSERT ON public.experiment_observations
  FOR EACH ROW EXECUTE FUNCTION public.guard_experiment_observation_role();

CREATE OR REPLACE FUNCTION public.guard_experiment_result_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('evaluating','completed') THEN
    PERFORM public.require_evidence_editor(NEW.workspace_id);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_experiment_result_role() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS growth_experiments_result_editor ON public.growth_experiments;
CREATE TRIGGER growth_experiments_result_editor BEFORE UPDATE OF status ON public.growth_experiments
  FOR EACH ROW EXECUTE FUNCTION public.guard_experiment_result_role();

CREATE OR REPLACE FUNCTION public.guard_goal_priority()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
begin
  if new.priority is distinct from 'primary' then return new; end if;
  if tg_op = 'UPDATE' and old.priority = 'primary' then return new; end if;
  -- Server-side maintenance without a signed-in user is not a member request.
  if auth.uid() is null then return new; end if;
  if public.has_workspace_role(new.workspace_id, 'editor'::public.org_role) then return new; end if;
  raise exception 'Only an editor or administrator can make a goal the primary goal.' using errcode = '42501';
end $$;
DROP TRIGGER IF EXISTS growth_goal_priority_guard ON public.growth_goals;
CREATE TRIGGER growth_goal_priority_guard BEFORE INSERT OR UPDATE OF priority ON public.growth_goals
  FOR EACH ROW EXECUTE FUNCTION public.guard_goal_priority();

CREATE OR REPLACE FUNCTION public.log_audit(_org uuid, _action text, _target_type text, _target_id text, _metadata jsonb DEFAULT '{}'::jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if _org is null or not exists (select 1 from public.organizations where id = _org) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not (public.has_org_role(_org, 'admin'::public.org_role)
          or (public.has_platform_role('platform_owner'::public.platform_role) and public.session_mfa_verified())) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  -- Only the changes the app itself reports; credits, billing and security lines come from the database alone.
  if _action not in ('organization.renamed','member.role_changed','member.removed','policy.changed','subscription.plan_changed') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  insert into public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
  values (_org, auth.uid(), _action, left(_target_type,50), left(_target_id,100),
          case when jsonb_typeof(coalesce(_metadata,'{}'::jsonb)) = 'object' and pg_column_size(_metadata) <= 4000
               then _metadata else '{}'::jsonb end || jsonb_build_object('reported_by_app', true));
end $$;
