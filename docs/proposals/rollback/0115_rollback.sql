-- Rollback for 0115: restore the earlier read policies that admitted any platform role.
DROP POLICY IF EXISTS "members read org" ON public.organizations;
CREATE POLICY "members read org" ON public.organizations FOR SELECT TO authenticated
 USING (public.is_org_member(id) OR public.is_platform_staff());

DROP POLICY IF EXISTS "members read members" ON public.organization_members;
CREATE POLICY "members read members" ON public.organization_members FOR SELECT TO authenticated
 USING (public.is_org_member(org_id) OR public.is_platform_staff());

DROP POLICY IF EXISTS "members read sub" ON public.subscriptions;
CREATE POLICY "members read sub" ON public.subscriptions FOR SELECT TO authenticated
 USING (public.is_org_member(org_id) OR public.is_platform_staff());

DROP POLICY IF EXISTS "admins read billing" ON public.billing_profiles;
CREATE POLICY "admins read billing" ON public.billing_profiles FOR SELECT TO authenticated
 USING (public.has_org_role(org_id, 'admin'::public.org_role) OR public.is_platform_staff());

DROP POLICY IF EXISTS "members read ledger" ON public.credit_ledger;
CREATE POLICY "members read ledger" ON public.credit_ledger FOR SELECT TO authenticated
 USING (public.is_org_member(org_id) OR public.is_platform_staff());

DROP POLICY IF EXISTS "members read usage" ON public.ai_usage_events;
CREATE POLICY "members read usage" ON public.ai_usage_events FOR SELECT TO authenticated
 USING (public.is_org_member(org_id) OR public.is_platform_staff());

DROP POLICY IF EXISTS "admins read audit" ON public.audit_logs;
CREATE POLICY "admins read audit" ON public.audit_logs FOR SELECT TO authenticated
 USING (((org_id IS NOT NULL) AND public.has_org_role(org_id, 'admin'::public.org_role)) OR public.is_platform_staff());

DROP POLICY IF EXISTS execution_stops_read ON public.execution_stops;
CREATE POLICY execution_stops_read ON public.execution_stops FOR SELECT TO authenticated
 USING ((scope = 'platform'::text) OR public.is_org_member(org_id) OR public.is_platform_staff());
