-- PROPOSED migration 0097: signed inbound webhooks for Zapier, Make, n8n or any own tool
-- (staging via apply-proposal.ts; production needs separate approval).
-- An admin creates a webhook for one tracked metric; the secret is shown once and readable by nobody afterwards.
-- Deliveries are verified in SQL (HMAC-SHA256 over "<timestamp>.<body>", 5-minute window), stored only as
-- imported results, deduplicated by event id, rate limited per webhook, and refused once revoked or when the
-- plan is inactive. No service role is involved: the public route calls one anon-executable function.

CREATE TABLE IF NOT EXISTS public.integration_webhooks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 org_id uuid NOT NULL REFERENCES public.organizations(id),
 workspace_id uuid NOT NULL REFERENCES public.workspaces(id),
 metric_id uuid NOT NULL,
 tool text NOT NULL CHECK (tool IN ('zapier','make','n8n','custom')),
 label text NOT NULL CHECK (length(trim(label)) BETWEEN 1 AND 80),
 hourly_limit integer NOT NULL DEFAULT 120 CHECK (hourly_limit BETWEEN 1 AND 1000),
 created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 revoked_at timestamptz, revoked_by uuid,
 last_received_at timestamptz, last_error text CHECK (length(last_error) <= 200),
 received_count integer NOT NULL DEFAULT 0,
 FOREIGN KEY (metric_id, org_id, workspace_id) REFERENCES public.metric_definitions(id, org_id, workspace_id),
 UNIQUE (id, org_id, workspace_id)
);
REVOKE ALL ON public.integration_webhooks FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.integration_webhooks TO authenticated;
GRANT ALL ON public.integration_webhooks TO service_role;
ALTER TABLE public.integration_webhooks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS integration_webhooks_read ON public.integration_webhooks;
CREATE POLICY integration_webhooks_read ON public.integration_webhooks FOR SELECT TO authenticated
 USING (public.has_workspace_role(workspace_id, 'viewer'));

-- Secrets live in a table no API role can read.
CREATE TABLE IF NOT EXISTS public.integration_webhook_secrets (
 webhook_id uuid PRIMARY KEY REFERENCES public.integration_webhooks(id),
 secret text NOT NULL CHECK (length(secret) = 64)
);
REVOKE ALL ON public.integration_webhook_secrets FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.integration_webhook_secrets TO service_role;
ALTER TABLE public.integration_webhook_secrets ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.integration_webhook_deliveries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 webhook_id uuid NOT NULL REFERENCES public.integration_webhooks(id),
 org_id uuid NOT NULL, workspace_id uuid NOT NULL,
 event_id text CHECK (length(event_id) <= 120),
 outcome text NOT NULL CHECK (outcome IN ('created','corrected','unchanged','duplicate','rejected')),
 detail text NOT NULL DEFAULT '' CHECK (length(detail) <= 200),
 measurement_id uuid,
 received_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS integration_webhook_deliveries_recent ON public.integration_webhook_deliveries(webhook_id, received_at DESC);
REVOKE ALL ON public.integration_webhook_deliveries FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.integration_webhook_deliveries TO authenticated;
GRANT ALL ON public.integration_webhook_deliveries TO service_role;
ALTER TABLE public.integration_webhook_deliveries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS integration_webhook_deliveries_read ON public.integration_webhook_deliveries;
CREATE POLICY integration_webhook_deliveries_read ON public.integration_webhook_deliveries FOR SELECT TO authenticated
 USING (public.has_workspace_role(workspace_id, 'viewer'));

CREATE OR REPLACE FUNCTION public.create_integration_webhook(_metric uuid, _tool text, _label text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE m public.metric_definitions%ROWTYPE; w uuid; s text;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 SELECT * INTO m FROM public.metric_definitions WHERE id = _metric;
 IF NOT FOUND OR NOT public.has_workspace_role(m.workspace_id, 'admin') THEN
  RAISE EXCEPTION 'webhook_denied' USING ERRCODE='42501'; END IF;
 IF NOT public.org_plan_active(m.org_id) THEN RAISE EXCEPTION 'plan_inactive' USING ERRCODE='42501'; END IF;
 IF m.archived THEN RAISE EXCEPTION 'Archived metrics do not accept new values'; END IF;
 IF (SELECT count(*) FROM public.integration_webhooks WHERE workspace_id = m.workspace_id AND revoked_at IS NULL) >= 20 THEN
  RAISE EXCEPTION 'webhook_limit'; END IF;
 INSERT INTO public.integration_webhooks(org_id, workspace_id, metric_id, tool, label, created_by)
 VALUES (m.org_id, m.workspace_id, m.id, _tool, trim(_label), auth.uid()) RETURNING id INTO w;
 s := encode(gen_random_bytes(32), 'hex');
 INSERT INTO public.integration_webhook_secrets(webhook_id, secret) VALUES (w, s);
 RETURN jsonb_build_object('id', w, 'secret', s);
END $$;
REVOKE ALL ON FUNCTION public.create_integration_webhook(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_integration_webhook(uuid,text,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.revoke_integration_webhook(_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE w public.integration_webhooks%ROWTYPE;
BEGIN
 SELECT * INTO w FROM public.integration_webhooks WHERE id = _id FOR UPDATE;
 IF NOT FOUND OR auth.uid() IS NULL OR NOT public.has_workspace_role(w.workspace_id, 'admin') THEN
  RAISE EXCEPTION 'webhook_denied' USING ERRCODE='42501'; END IF;
 IF w.revoked_at IS NULL THEN
  UPDATE public.integration_webhooks SET revoked_at = now(), revoked_by = auth.uid() WHERE id = _id;
  DELETE FROM public.integration_webhook_secrets WHERE webhook_id = _id;
 END IF;
END $$;
REVOKE ALL ON FUNCTION public.revoke_integration_webhook(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_integration_webhook(uuid) TO authenticated;

-- Public delivery. Returns {status, ...}; never reveals tenant identifiers.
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
  ev := p->>'event_id'; per := p->>'period'; v := (p->>'value')::numeric;
 EXCEPTION WHEN others THEN p := NULL; END;
 IF p IS NULL OR ev IS NULL OR ev !~ '^[A-Za-z0-9._:-]{1,120}$' OR per IS NULL OR per !~ '^\d{4}-(0[1-9]|1[0-2])$' OR v IS NULL THEN
  INSERT INTO public.integration_webhook_deliveries(webhook_id, org_id, workspace_id, outcome, detail)
  VALUES (w.id, w.org_id, w.workspace_id, 'rejected', 'invalid_payload');
  UPDATE public.integration_webhooks SET last_error = 'invalid_payload', last_received_at = now() WHERE id = w.id;
  RETURN jsonb_build_object('status','invalid'); END IF;
 SELECT * INTO m FROM public.metric_definitions WHERE id = w.metric_id;
 ps := (per || '-01')::date; pe := (ps + interval '1 month' - interval '1 day')::date;
 IF m.archived OR (m.unit IN ('count','currency','days','ratio') AND v < 0)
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
