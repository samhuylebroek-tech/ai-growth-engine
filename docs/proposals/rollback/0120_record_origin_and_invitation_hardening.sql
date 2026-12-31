-- Rollback for 0120: restores browser-set creation times, rewritable origins, viewer access to archived goals and
-- units, invitations that outlive their sender's rights, member-chosen competitor websites and direct snapshot inserts.
DROP TRIGGER IF EXISTS pin_created_at ON public.crm_contacts;
DROP TRIGGER IF EXISTS pin_created_at ON public.crm_deals;
DROP TRIGGER IF EXISTS pin_created_at ON public.growth_strategies;
DROP TRIGGER IF EXISTS pin_created_at ON public.growth_opportunities;
DROP TRIGGER IF EXISTS pin_created_at ON public.growth_goals;
DROP TRIGGER IF EXISTS org_origin_guard ON public.organizations;
DROP TRIGGER IF EXISTS documents_origin_guard ON public.documents;
DROP TRIGGER IF EXISTS runs_origin_guard ON public.agent_runs;
DROP TRIGGER IF EXISTS runs_finish_guard ON public.agent_runs;
DROP TRIGGER IF EXISTS competitors_website_guard ON public.competitors;
DROP FUNCTION IF EXISTS public.pin_created_at();
DROP FUNCTION IF EXISTS public.guard_record_origin();
DROP FUNCTION IF EXISTS public.guard_run_finish();
DROP FUNCTION IF EXISTS public.guard_competitor_website();
ALTER POLICY growth_read ON public.growth_goals USING (public.has_workspace_role(workspace_id, 'viewer'));
ALTER POLICY business_units_read ON public.business_units USING (public.has_workspace_role(workspace_id, 'viewer'));
GRANT INSERT ON public.competitor_snapshots TO authenticated;
CREATE POLICY competitor_snapshots_create ON public.competitor_snapshots FOR INSERT TO authenticated WITH CHECK (public.has_workspace_role(workspace_id, 'member') AND created_by = auth.uid());
DROP FUNCTION IF EXISTS public.record_competitor_snapshot_verified(uuid, text, jsonb, text);
-- accept_invitation: re-apply the definition from drizzle/migrations/0062_active_plan_required.sql.
