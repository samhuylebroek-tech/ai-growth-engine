-- 0125 (owner request, 31 Dec 2026): advertisements are really set up and placed from inside Upnova.
-- Reason: Google Ads and Meta Ads existed only as simulated providers; the database refused every real execution.
-- Change:
--  1. Three real advertising providers (google_ads, meta_ads for Facebook and Instagram, openai_ads for ChatGPT ads)
--     with the levels read, draft, publish and budget, on the existing external-action lifecycle (0065).
--  2. A new action "pause campaign".
--  3. The execution gate lets these three run for real, but only when: an administrator approved this exact action
--     by hand (the autonomy policy never counts), the customer set a maximum daily budget on the connection, and the
--     action's daily budget is given and not above that maximum. Every other real provider stays refused.
--  4. The maximum daily budget is set by a workspace administrator and logged.
-- Impact: one nullable column; no existing row changes; simulated providers behave as before.
-- Rollback: docs/proposals/rollback/0125_rollback.sql.
ALTER TABLE public.connector_connections ADD COLUMN IF NOT EXISTS daily_budget_cap numeric(12,2);
ALTER TABLE public.connector_connections DROP CONSTRAINT IF EXISTS connector_connections_daily_budget_cap_check;
ALTER TABLE public.connector_connections ADD CONSTRAINT connector_connections_daily_budget_cap_check
  CHECK (daily_budget_cap IS NULL OR (daily_budget_cap > 0 AND daily_budget_cap <= 100000));
COMMENT ON COLUMN public.connector_connections.daily_budget_cap IS 'Highest daily budget (account currency) an advertising action on this connection may set; set by a workspace administrator.';

CREATE OR REPLACE FUNCTION public.integration_provider(_key text)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT CASE _key
    WHEN 'google_analytics' THEN '{"category":"analytics","levels":["read"]}'
    WHEN 'search_console' THEN '{"category":"analytics","levels":["read"]}'
    WHEN 'hubspot' THEN '{"category":"crm","levels":["read"]}'
    WHEN 'stripe' THEN '{"category":"payments","levels":["read"]}'
    WHEN 'google_ads' THEN '{"category":"advertising","levels":["read","draft","publish","budget"]}'
    WHEN 'meta_ads' THEN '{"category":"advertising","levels":["read","draft","publish","budget"]}'
    WHEN 'openai_ads' THEN '{"category":"advertising","levels":["read","draft","publish","budget"]}'
    WHEN 'sim.google_ads' THEN '{"category":"advertising","levels":["read","draft","modify","publish","budget"]}'
    WHEN 'sim.meta_ads' THEN '{"category":"advertising","levels":["read","draft","modify","publish","budget"]}'
    WHEN 'sim.linkedin_ads' THEN '{"category":"advertising","levels":["read","draft","modify","publish","budget"]}'
    WHEN 'sim.google_analytics' THEN '{"category":"analytics","levels":["read"]}'
    WHEN 'sim.search_console' THEN '{"category":"analytics","levels":["read"]}'
    WHEN 'sim.hubspot' THEN '{"category":"crm","levels":["read","draft","modify","execute"]}'
    WHEN 'sim.salesforce' THEN '{"category":"crm","levels":["read","draft","modify","execute"]}'
    WHEN 'sim.mailchimp' THEN '{"category":"email","levels":["read","draft","publish"]}'
    WHEN 'sim.automation' THEN '{"category":"automation","levels":["read","draft","execute"]}'
    WHEN 'sim.stripe' THEN '{"category":"payments","levels":["read"]}'
    WHEN 'sim.wordpress' THEN '{"category":"website","levels":["read","draft","modify","publish"]}'
    ELSE NULL END::jsonb
$function$;

CREATE OR REPLACE FUNCTION public.connector_required_scopes(_connector text)
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT CASE _connector
    WHEN 'google_analytics' THEN ARRAY['https://www.googleapis.com/auth/analytics.readonly']
    WHEN 'search_console' THEN ARRAY['https://www.googleapis.com/auth/webmasters.readonly']
    WHEN 'hubspot' THEN ARRAY['crm.objects.deals.read']
    WHEN 'google_ads' THEN ARRAY['https://www.googleapis.com/auth/adwords']
    WHEN 'meta_ads' THEN ARRAY['ads_management']
    WHEN 'openai_ads' THEN ARRAY['ads_api_key']
    WHEN 'stripe' THEN ARRAY['read_only_restricted_key']
    ELSE NULL END
$function$;

CREATE OR REPLACE FUNCTION public.external_action_spec(_type text)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT CASE _type
    WHEN 'ads.create_campaign_draft' THEN '{"level":"draft","providers":["google_ads","meta_ads","linkedin_ads","openai_ads"],"state":"paused_draft","required":["name"]}'
    WHEN 'ads.launch_campaign' THEN '{"level":"publish","providers":["google_ads","meta_ads","linkedin_ads","openai_ads"],"state":"active","required":["name"]}'
    WHEN 'ads.change_budget' THEN '{"level":"budget","providers":["google_ads","meta_ads","linkedin_ads","openai_ads"],"state":"budget_updated","required":["name","daily_budget"]}'
    WHEN 'ads.pause_campaign' THEN '{"level":"publish","providers":["google_ads","meta_ads","linkedin_ads","openai_ads"],"state":"paused","required":["name"]}'
    WHEN 'crm.create_task' THEN '{"level":"execute","providers":["hubspot","salesforce"],"state":"open","required":["subject"]}'
    WHEN 'crm.update_deal' THEN '{"level":"modify","providers":["hubspot","salesforce"],"state":"updated","required":["deal","change"]}'
    WHEN 'email.prepare_draft' THEN '{"level":"draft","providers":["mailchimp","automation"],"state":"draft","required":["subject","body"]}'
    WHEN 'email.send_campaign' THEN '{"level":"publish","providers":["mailchimp"],"state":"sent","required":["subject","body"]}'
    WHEN 'automation.create_workflow_draft' THEN '{"level":"draft","providers":["automation"],"state":"draft","required":["name"]}'
    WHEN 'content.save_draft' THEN '{"level":"draft","providers":["wordpress"],"state":"draft","required":["title","body"]}'
    WHEN 'content.publish' THEN '{"level":"publish","providers":["wordpress"],"state":"published","required":["title","body"]}'
    WHEN 'seo.update_metadata' THEN '{"level":"modify","providers":["wordpress"],"state":"saved","required":["url","meta_title"]}'
    ELSE NULL END::jsonb
$function$;

CREATE OR REPLACE FUNCTION public.specialist_external_actions(_specialist text)
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT CASE _specialist
    WHEN 'advertising' THEN ARRAY['ads.create_campaign_draft','ads.launch_campaign','ads.change_budget','ads.pause_campaign']
    WHEN 'marketing' THEN ARRAY['ads.create_campaign_draft','email.prepare_draft','automation.create_workflow_draft']
    WHEN 'linkedin' THEN ARRAY['ads.create_campaign_draft']
    WHEN 'seo' THEN ARRAY['seo.update_metadata','content.save_draft']
    WHEN 'content' THEN ARRAY['content.save_draft','content.publish']
    WHEN 'copywriter' THEN ARRAY['content.save_draft','email.prepare_draft']
    WHEN 'cro' THEN ARRAY['seo.update_metadata','content.save_draft']
    WHEN 'sales' THEN ARRAY['crm.create_task']
    WHEN 'crm' THEN ARRAY['crm.create_task','crm.update_deal']
    WHEN 'partnership' THEN ARRAY['crm.create_task']
    WHEN 'event_marketing' THEN ARRAY['email.prepare_draft','email.send_campaign']
    ELSE ARRAY[]::text[] END
$function$;

CREATE OR REPLACE FUNCTION public.external_action_gate(_a external_actions)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE c public.connector_connections%ROWTYPE; paused boolean;
BEGIN
  SELECT * INTO c FROM public.connector_connections WHERE id = _a.connection_id;
  IF NOT FOUND OR c.status IN ('disabled','not_configured') THEN RETURN 'disconnected'; END IF;
  IF c.status = 'expired' OR (c.expires_at IS NOT NULL AND c.expires_at <= now()) THEN RETURN 'expired'; END IF;
  IF c.status = 'insufficient_scope' THEN RETURN 'permission_missing'; END IF;
  IF c.status <> 'connected' THEN RETURN 'connection_error'; END IF;
  IF NOT (_a.required_level = ANY (c.granted_levels)) THEN RETURN 'level_not_granted'; END IF;
  IF NOT (_a.action_type = ANY (public.specialist_external_actions(_a.specialist_key))) THEN RETURN 'specialist_not_allowed'; END IF;
  IF NOT c.simulated THEN
    -- Real execution exists only for the three advertising accounts, and only under the customer's own limits.
    IF c.connector_key NOT IN ('google_ads','meta_ads','openai_ads') THEN RETURN 'real_execution_disabled'; END IF;
    -- A person with administrator rights approved this exact action; the bounded-autonomy policy never counts here.
    IF _a.approval_mode IS DISTINCT FROM 'manual' THEN RETURN 'manual_approval_required'; END IF;
    IF c.daily_budget_cap IS NULL THEN RETURN 'budget_cap_missing'; END IF;
    IF _a.action_type IN ('ads.create_campaign_draft','ads.change_budget') THEN
      IF coalesce(_a.payload->>'daily_budget','') !~ '^[0-9]{1,6}(\.[0-9]{1,2})?$' OR (_a.payload->>'daily_budget')::numeric <= 0 THEN RETURN 'daily_budget_missing'; END IF;
      IF (_a.payload->>'daily_budget')::numeric > c.daily_budget_cap THEN RETURN 'over_budget_cap'; END IF;
    END IF;
  END IF;
  SELECT s.paused INTO paused FROM public.execution_settings s WHERE s.workspace_id = _a.workspace_id;
  IF coalesce(paused, false) THEN RETURN 'paused'; END IF;
  RETURN NULL;
END $function$;

CREATE OR REPLACE FUNCTION public.set_ad_budget_cap(_connection uuid, _cap numeric)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE c public.connector_connections%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO c FROM public.connector_connections WHERE id = _connection FOR UPDATE;
  IF NOT FOUND OR c.workspace_id IS NULL OR NOT public.has_workspace_role(c.workspace_id, 'admin') THEN RAISE EXCEPTION 'Only workspace administrators can manage integrations'; END IF;
  IF c.connector_key NOT IN ('google_ads','meta_ads','openai_ads') THEN RAISE EXCEPTION 'A daily budget limit exists only for advertising accounts'; END IF;
  IF _cap IS NULL OR _cap <= 0 OR _cap > 100000 OR _cap <> round(_cap, 2) THEN RAISE EXCEPTION 'Daily budget limit is not valid'; END IF;
  UPDATE public.connector_connections SET daily_budget_cap = _cap WHERE id = c.id;
  PERFORM public.log_integration_audit(c.org_id, 'integration.budget_cap_changed', c.connector_key, jsonb_build_object('workspace_id', c.workspace_id, 'connection_id', c.id, 'from', c.daily_budget_cap, 'to', _cap));
  RETURN jsonb_build_object('daily_budget_cap', _cap);
END $function$;
REVOKE ALL ON FUNCTION public.set_ad_budget_cap(uuid, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_ad_budget_cap(uuid, numeric) TO authenticated;
