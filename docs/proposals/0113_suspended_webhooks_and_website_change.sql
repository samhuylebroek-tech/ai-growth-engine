-- PROPOSED migration 0113: two findings of the deep security scan of 21 Dec 2026.
--  1. Inbound connections: receive_integration_webhook refuses a delivery when the organization is not
--     active (suspended or deleted). It only checked the plan, the revocation and the creator's membership,
--     so a valid secret kept adding measurements to a suspended organization.
--  2. Registered website: once a business has a website, changing it to another site (or clearing it)
--     needs administrator rights in that business. An editor could point the profile at any site and then
--     have the app fetch it. Setting the first website and edits within the same site stay with editors.
-- No existing rows are changed. Idempotent.

CREATE OR REPLACE FUNCTION public.receive_integration_webhook(_id uuid, _ts bigint, _signature text, _body text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
DECLARE
 w public.integration_webhooks%ROWTYPE; m public.metric_definitions%ROWTYPE;
 s text; p jsonb; ev text; per text; v numeric; ps date; pe date;
 req uuid; prior public.performance_measurements%ROWTYPE; live public.performance_measurements%ROWTYPE;
 new_id uuid; src text;
BEGIN
 SELECT * INTO w FROM public.integration_webhooks WHERE id = _id FOR UPDATE;
 IF NOT FOUND OR w.revoked_at IS NOT NULL THEN RETURN jsonb_build_object('status','unknown'); END IF;
 SELECT secret INTO s FROM public.integration_webhook_secrets WHERE webhook_id = _id;
 IF s IS NULL OR _signature IS NULL OR _body IS NULL OR _ts IS NULL
    OR lower(_signature) <> encode(hmac(_ts::text || '.' || _body, s, 'sha256'), 'hex') THEN
  RETURN jsonb_build_object('status','bad_signature'); END IF;
 IF abs(extract(epoch FROM now()) - _ts) > 300 THEN
  INSERT INTO public.integration_webhook_deliveries(webhook_id, org_id, workspace_id, outcome, detail)
  VALUES (w.id, w.org_id, w.workspace_id, 'rejected', 'stale_timestamp');
  RETURN jsonb_build_object('status','stale'); END IF;
 IF (SELECT count(*) FROM public.integration_webhook_deliveries
     WHERE webhook_id = w.id AND received_at > now() - interval '1 hour') >= w.hourly_limit THEN
  UPDATE public.integration_webhooks SET last_error = 'rate_limited' WHERE id = w.id;
  RETURN jsonb_build_object('status','rate_limited'); END IF;
 IF NOT public.org_plan_active(w.org_id)
    OR NOT EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = w.org_id AND o.status = 'active')
    OR NOT EXISTS (SELECT 1 FROM public.organization_members om WHERE om.org_id = w.org_id AND om.user_id = w.created_by) THEN
  INSERT INTO public.integration_webhook_deliveries(webhook_id, org_id, workspace_id, outcome, detail)
  VALUES (w.id, w.org_id, w.workspace_id, 'rejected', 'not_allowed');
  UPDATE public.integration_webhooks SET last_error = 'not_allowed' WHERE id = w.id;
  RETURN jsonb_build_object('status','not_allowed'); END IF;
 BEGIN
  p := _body::jsonb;
  ev := p->>'event_id'; per := p->>'period'; v := CASE WHEN jsonb_typeof(p->'value') = 'number' THEN (p->>'value')::numeric END;
 EXCEPTION WHEN others THEN p := NULL; END;
 IF p IS NULL OR ev IS NULL OR ev !~ '^[A-Za-z0-9._:-]{1,120}$' OR per IS NULL OR per !~ '^\d{4}-(0[1-9]|1[0-2])$' OR v IS NULL THEN
  INSERT INTO public.integration_webhook_deliveries(webhook_id, org_id, workspace_id, outcome, detail)
  VALUES (w.id, w.org_id, w.workspace_id, 'rejected', 'invalid_payload');
  UPDATE public.integration_webhooks SET last_error = 'invalid_payload', last_received_at = now() WHERE id = w.id;
  RETURN jsonb_build_object('status','invalid'); END IF;
 SELECT * INTO m FROM public.metric_definitions WHERE id = w.metric_id;
 ps := (per || '-01')::date; pe := (ps + interval '1 month' - interval '1 day')::date;
 IF m.archived OR abs(v) > 1e12 OR (m.unit IN ('count','currency','days','ratio') AND v < 0)
    OR (m.unit = 'percent' AND (v < -1000 OR v > 1000)) OR ps > current_date THEN
  INSERT INTO public.integration_webhook_deliveries(webhook_id, org_id, workspace_id, event_id, outcome, detail)
  VALUES (w.id, w.org_id, w.workspace_id, ev, 'rejected', 'invalid_value');
  UPDATE public.integration_webhooks SET last_error = 'invalid_value', last_received_at = now() WHERE id = w.id;
  RETURN jsonb_build_object('status','invalid'); END IF;
 src := 'webhook:' || w.tool;
 req := md5('webhook:' || w.id::text || ':' || ev)::uuid;
 SELECT * INTO prior FROM public.performance_measurements WHERE workspace_id = w.workspace_id AND request_key = req;
 IF FOUND THEN
  INSERT INTO public.integration_webhook_deliveries(webhook_id, org_id, workspace_id, event_id, outcome, detail, measurement_id)
  VALUES (w.id, w.org_id, w.workspace_id, ev, CASE WHEN prior.value = v AND prior.period_start = ps THEN 'duplicate' ELSE 'rejected' END,
          CASE WHEN prior.value = v AND prior.period_start = ps THEN '' ELSE 'event_reused' END, prior.id);
  UPDATE public.integration_webhooks SET last_received_at = now() WHERE id = w.id;
  RETURN jsonb_build_object('status', CASE WHEN prior.value = v AND prior.period_start = ps THEN 'duplicate' ELSE 'conflict' END);
 END IF;
 SELECT p2.* INTO live FROM public.performance_measurements p2
  WHERE p2.metric_id = m.id AND p2.kind = 'imported_actual' AND p2.source = src
    AND p2.period_start = ps AND p2.period_end = pe
    AND NOT EXISTS (SELECT 1 FROM public.performance_measurements c WHERE c.corrects_id = p2.id) LIMIT 1;
 IF FOUND AND live.value = v THEN
  INSERT INTO public.integration_webhook_deliveries(webhook_id, org_id, workspace_id, event_id, outcome, measurement_id)
  VALUES (w.id, w.org_id, w.workspace_id, ev, 'unchanged', live.id);
  UPDATE public.integration_webhooks SET last_received_at = now(), last_error = NULL, received_count = received_count + 1 WHERE id = w.id;
  RETURN jsonb_build_object('status','unchanged'); END IF;
 INSERT INTO public.performance_measurements(org_id, workspace_id, metric_id, period_start, period_end, kind, value,
   source, source_ref, note, request_key, corrects_id, created_by)
 VALUES (m.org_id, m.workspace_id, m.id, ps, pe, 'imported_actual', v, src, left('webhook ' || w.label || ' #' || ev, 300), '', req, live.id, w.created_by)
 RETURNING id INTO new_id;
 INSERT INTO public.integration_webhook_deliveries(webhook_id, org_id, workspace_id, event_id, outcome, measurement_id)
 VALUES (w.id, w.org_id, w.workspace_id, ev, CASE WHEN live.id IS NULL THEN 'created' ELSE 'corrected' END, new_id);
 UPDATE public.integration_webhooks SET last_received_at = now(), last_error = NULL, received_count = received_count + 1 WHERE id = w.id;
 RETURN jsonb_build_object('status', CASE WHEN live.id IS NULL THEN 'created' ELSE 'corrected' END);
END $function$;


CREATE OR REPLACE FUNCTION public.website_host(_raw text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  select nullif(
    regexp_replace(
      regexp_replace(
        regexp_replace(
          regexp_replace(
            regexp_replace(
              regexp_replace(lower(btrim(coalesce(_raw, ''))), '^[a-z][a-z0-9+.-]*://', ''),
              '[/?#].*$', ''),
            '^.*@', ''),
          ':[0-9]*$', ''),
        '\.$', ''),
      '^www\.', ''),
    '')
$$;
REVOKE EXECUTE ON FUNCTION public.website_host(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.website_host(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.guard_profile_website()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
begin
  if public.website_host(old.website) is null then return new; end if;
  if public.website_host(new.website) is not distinct from public.website_host(old.website) then return new; end if;
  -- Server-side maintenance without a signed-in user is not a customer request.
  if auth.uid() is null then return new; end if;
  if public.has_workspace_role(new.workspace_id, 'admin'::public.org_role) then return new; end if;
  raise exception 'Only an administrator can change the registered website.' using errcode = '42501';
end $$;

DROP TRIGGER IF EXISTS business_profiles_website_guard ON public.business_profiles;
CREATE TRIGGER business_profiles_website_guard BEFORE UPDATE ON public.business_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_website();
