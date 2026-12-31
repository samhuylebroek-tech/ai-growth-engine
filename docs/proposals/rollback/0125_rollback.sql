-- Rollback of 0125: real advertising execution is refused again. The column stays (additive) and is ignored.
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
    WHEN 'ads.create_campaign_draft' THEN '{"level":"draft","providers":["google_ads","meta_ads","linkedin_ads"],"state":"paused_draft","required":["name"]}'
    WHEN 'ads.launch_campaign' THEN '{"level":"publish","providers":["google_ads","meta_ads","linkedin_ads"],"state":"active","required":["name"]}'
    WHEN 'ads.change_budget' THEN '{"level":"budget","providers":["google_ads","meta_ads","linkedin_ads"],"state":"budget_updated","required":["name","daily_budget"]}'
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
    WHEN 'advertising' THEN ARRAY['ads.create_campaign_draft','ads.launch_campaign','ads.change_budget']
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
  IF NOT c.simulated THEN RETURN 'real_execution_disabled'; END IF;
  SELECT s.paused INTO paused FROM public.execution_settings s WHERE s.workspace_id = _a.workspace_id;
  IF coalesce(paused, false) THEN RETURN 'paused'; END IF;
  RETURN NULL;
END $function$;

REVOKE ALL ON FUNCTION public.set_ad_budget_cap(uuid, numeric) FROM PUBLIC, anon, authenticated;
