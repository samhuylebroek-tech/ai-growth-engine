-- PROPOSED migration 0098: inbound webhook values must be JSON numbers within a sane bound.
-- Found in the phase-5 hardening review: the string "NaN" or "Infinity" cast to numeric and slipped past the
-- negative-value check. Only the value validation of receive_integration_webhook changes; idempotent.
CREATE OR REPLACE FUNCTION public.receive_integration_webhook(_id uuid, _ts bigint, _signature text, _body text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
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
END $$;
REVOKE ALL ON FUNCTION public.receive_integration_webhook(uuid,bigint,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.receive_integration_webhook(uuid,bigint,text,text) TO anon, authenticated;
