-- PROPOSED migration 0120 (security review, 30 Dec 2026). No data changes.
-- 1. Creation times are set by the database, never by the browser (contacts, deals, strategies, opportunities, goals).
-- 2. Who created an organization, who uploaded a document and who started a run can no longer be rewritten; a run's
--    finish time is the moment it is recorded and cannot be moved afterwards.
-- 3. Archived goals and business units are readable only by people who can manage them, not by viewers.
-- 4. An invitation stops working once the person who sent it is no longer an administrator of that organization.
-- 5. Only an administrator decides which competitor website the app may visit.
-- 6. Competitor check results are stored only by the server (proof-checked function); the browser can no longer
--    insert snapshots directly.

CREATE OR REPLACE FUNCTION public.pin_created_at() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN NEW.created_at := now(); END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.pin_created_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS pin_created_at ON public.crm_contacts;
CREATE TRIGGER pin_created_at BEFORE INSERT ON public.crm_contacts FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();
DROP TRIGGER IF EXISTS pin_created_at ON public.crm_deals;
CREATE TRIGGER pin_created_at BEFORE INSERT ON public.crm_deals FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();
DROP TRIGGER IF EXISTS pin_created_at ON public.growth_strategies;
CREATE TRIGGER pin_created_at BEFORE INSERT ON public.growth_strategies FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();
DROP TRIGGER IF EXISTS pin_created_at ON public.growth_opportunities;
CREATE TRIGGER pin_created_at BEFORE INSERT ON public.growth_opportunities FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();
DROP TRIGGER IF EXISTS pin_created_at ON public.growth_goals;
CREATE TRIGGER pin_created_at BEFORE INSERT ON public.growth_goals FOR EACH ROW EXECUTE FUNCTION public.pin_created_at();

-- App sessions cannot rewrite the listed origin columns; database-owned functions and cascades still can.
CREATE OR REPLACE FUNCTION public.guard_record_origin() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE n jsonb := to_jsonb(NEW); o jsonb := to_jsonb(OLD); i int;
BEGIN
  IF current_user NOT IN ('authenticated', 'anon') THEN RETURN NEW; END IF;
  FOR i IN 0 .. TG_NARGS - 1 LOOP
    IF n -> TG_ARGV[i] IS DISTINCT FROM o -> TG_ARGV[i] THEN
      RAISE EXCEPTION 'record origin is immutable' USING ERRCODE = '42501';
    END IF;
  END LOOP;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_record_origin() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS org_origin_guard ON public.organizations;
CREATE TRIGGER org_origin_guard BEFORE UPDATE ON public.organizations FOR EACH ROW EXECUTE FUNCTION public.guard_record_origin('created_by', 'created_at');
DROP TRIGGER IF EXISTS documents_origin_guard ON public.documents;
CREATE TRIGGER documents_origin_guard BEFORE UPDATE ON public.documents FOR EACH ROW EXECUTE FUNCTION public.guard_record_origin('uploaded_by', 'created_at');
DROP TRIGGER IF EXISTS runs_origin_guard ON public.agent_runs;
CREATE TRIGGER runs_origin_guard BEFORE UPDATE ON public.agent_runs FOR EACH ROW EXECUTE FUNCTION public.guard_record_origin('user_id', 'created_at');

CREATE OR REPLACE FUNCTION public.guard_run_finish() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF current_user NOT IN ('authenticated', 'anon') THEN RETURN NEW; END IF;
  IF NEW.finished_at IS DISTINCT FROM OLD.finished_at THEN
    NEW.finished_at := coalesce(OLD.finished_at, now());
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_run_finish() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS runs_finish_guard ON public.agent_runs;
CREATE TRIGGER runs_finish_guard BEFORE UPDATE ON public.agent_runs FOR EACH ROW EXECUTE FUNCTION public.guard_run_finish();

ALTER POLICY growth_read ON public.growth_goals
  USING ((status <> 'archived' AND public.has_workspace_role(workspace_id, 'viewer')) OR public.has_workspace_role(workspace_id, 'member'));
ALTER POLICY business_units_read ON public.business_units
  USING ((NOT archived AND public.has_workspace_role(workspace_id, 'viewer')) OR public.has_workspace_role(workspace_id, 'member'));

CREATE OR REPLACE FUNCTION public.accept_invitation(_token uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inv public.invitations; em text; confirmed timestamptz; lim int; seats int; already boolean;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT email,email_confirmed_at INTO em,confirmed FROM auth.users WHERE id=auth.uid();
  IF confirmed IS NULL THEN RAISE EXCEPTION 'Confirm your email before accepting this invitation'; END IF;
  SELECT * INTO inv FROM public.invitations WHERE token=_token FOR UPDATE;
  IF inv.id IS NULL OR inv.accepted_at IS NOT NULL OR inv.expires_at<=now() THEN RAISE EXCEPTION 'invitation invalid or expired'; END IF;
  IF lower(inv.email)<>lower(em) THEN RAISE EXCEPTION 'invitation is for a different email'; END IF;
  PERFORM 1 FROM public.organizations WHERE id=inv.org_id FOR UPDATE;
  -- The sender must still be an administrator here: an invitation never outlives the right to send it.
  IF NOT EXISTS(SELECT 1 FROM public.organization_members m WHERE m.org_id=inv.org_id AND m.user_id=inv.invited_by AND public.role_rank(m.role)>=public.role_rank('admin')) THEN RAISE EXCEPTION 'invitation invalid or expired'; END IF;
  SELECT EXISTS(SELECT 1 FROM public.organization_members WHERE org_id=inv.org_id AND user_id=auth.uid()) INTO already;
  IF NOT already THEN
    SELECT e.limit_value INTO lim FROM public.subscriptions s JOIN public.plan_entitlements e ON e.plan_key=s.plan_key WHERE s.org_id=inv.org_id AND public.org_plan_active(s.org_id) AND e.feature_key='seats';
    IF NOT FOUND THEN RAISE EXCEPTION 'Seat entitlement not configured'; END IF;
    SELECT count(*) INTO seats FROM public.organization_members WHERE org_id=inv.org_id;
    IF lim IS NOT NULL AND seats>=lim THEN RAISE EXCEPTION 'Your team seat limit has been reached'; END IF;
    INSERT INTO public.organization_members(org_id,user_id,role) VALUES(inv.org_id,auth.uid(),inv.role);
  END IF;
  UPDATE public.invitations SET accepted_at=now() WHERE id=inv.id;
  INSERT INTO public.audit_logs(org_id,actor_id,action,target_type,target_id,metadata) VALUES(inv.org_id,auth.uid(),'member.joined','invitation',inv.id::text,jsonb_build_object('role',inv.role,'existing_member',already));
  RETURN inv.org_id;
END $$;

CREATE OR REPLACE FUNCTION public.guard_competitor_website() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF current_user NOT IN ('authenticated', 'anon') THEN RETURN NEW; END IF;
  IF coalesce(NEW.website, '') <> '' AND (TG_OP = 'INSERT' OR coalesce(NEW.website, '') IS DISTINCT FROM coalesce(OLD.website, ''))
     AND NOT public.has_workspace_role(NEW.workspace_id, 'admin') THEN
    RAISE EXCEPTION 'competitor_website_needs_admin' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_competitor_website() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS competitors_website_guard ON public.competitors;
CREATE TRIGGER competitors_website_guard BEFORE INSERT OR UPDATE ON public.competitors FOR EACH ROW EXECUTE FUNCTION public.guard_competitor_website();

CREATE OR REPLACE FUNCTION public.record_competitor_snapshot_verified(_competitor uuid, _site_url text, _pages jsonb, _proof text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c public.competitors; sid uuid; ts timestamptz;
BEGIN
  PERFORM public.verify_ai_accounting(_proof);
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  SELECT * INTO c FROM public.competitors WHERE id = _competitor;
  IF c.id IS NULL OR NOT public.has_workspace_role(c.workspace_id, 'editor') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  IF c.status <> 'active' THEN RAISE EXCEPTION 'competitor archived' USING ERRCODE = '22023'; END IF;
  IF jsonb_typeof(_pages) IS DISTINCT FROM 'array' OR jsonb_array_length(_pages) > 40 THEN RAISE EXCEPTION 'invalid snapshot' USING ERRCODE = '22023'; END IF;
  INSERT INTO public.competitor_snapshots(org_id, workspace_id, competitor_id, site_url, pages, created_by)
    VALUES (c.org_id, c.workspace_id, c.id, _site_url, _pages, auth.uid()) RETURNING id, created_at INTO sid, ts;
  RETURN jsonb_build_object('id', sid, 'created_at', ts);
END $$;
REVOKE ALL ON FUNCTION public.record_competitor_snapshot_verified(uuid, text, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_competitor_snapshot_verified(uuid, text, jsonb, text) TO authenticated, service_role;
DROP POLICY IF EXISTS competitor_snapshots_create ON public.competitor_snapshots;
REVOKE INSERT, UPDATE, DELETE ON public.competitor_snapshots FROM authenticated, anon;
