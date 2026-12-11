-- Phase-5 hardening: value validation, tenant isolation, audit trail, correction history, secret revocation.
DO $$
DECLARE m public.metric_definitions%ROWTYPE; owner uuid; other uuid; r jsonb; wid uuid; s text; ts bigint; b text;
  n int; pass int := 0; first_id uuid;
BEGIN
  SELECT md.* INTO m FROM public.metric_definitions md WHERE NOT md.archived AND md.unit='count'
    AND public.org_plan_active(md.org_id) LIMIT 1;
  IF m.id IS NULL THEN RAISE EXCEPTION 'FAIL no count metric'; END IF;
  SELECT o.created_by INTO owner FROM public.organizations o WHERE o.id=m.org_id;
  SELECT om.user_id INTO other FROM public.organization_members om WHERE om.org_id <> m.org_id
    AND NOT EXISTS (SELECT 1 FROM public.organization_members x WHERE x.org_id=m.org_id AND x.user_id=om.user_id) LIMIT 1;
  IF other IS NULL THEN RAISE EXCEPTION 'FAIL no user of another organization'; END IF;
  PERFORM set_config('request.jwt.claims', json_build_object('role','authenticated','sub',owner)::text, true);
  SET LOCAL ROLE authenticated;
  r := public.create_integration_webhook(m.id, 'make', 'QA hardening');
  wid := (r->>'id')::uuid; s := r->>'secret';
  RESET ROLE;
  -- Another organization's member sees nothing and can neither revoke nor create.
  PERFORM set_config('request.jwt.claims', json_build_object('role','authenticated','sub',other)::text, true);
  SET LOCAL ROLE authenticated;
  SELECT count(*) INTO n FROM public.integration_webhooks WHERE org_id=m.org_id;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL foreign webhooks visible %', n; END IF; pass := pass+1;
  SELECT count(*) INTO n FROM public.integration_webhook_deliveries WHERE org_id=m.org_id;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL foreign deliveries visible'; END IF; pass := pass+1;
  SELECT count(*) INTO n FROM public.performance_measurements WHERE org_id=m.org_id;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL foreign measurements visible'; END IF; pass := pass+1;
  BEGIN PERFORM public.revoke_integration_webhook(wid); RAISE EXCEPTION 'FAIL foreign revoke';
  EXCEPTION WHEN insufficient_privilege THEN pass := pass+1; END;
  BEGIN PERFORM public.create_integration_webhook(m.id, 'zapier', 'x'); RAISE EXCEPTION 'FAIL foreign create';
  EXCEPTION WHEN insufficient_privilege THEN pass := pass+1; END;
  RESET ROLE;
  SET LOCAL ROLE anon;
  ts := extract(epoch FROM now())::bigint;
  FOREACH b IN ARRAY ARRAY[
    '{"event_id":"h-1","period":"2026-10","value":"NaN"}',
    '{"event_id":"h-2","period":"2026-10","value":"Infinity"}',
    '{"event_id":"h-3","period":"2026-10","value":"12"}',
    '{"event_id":"h-4","period":"2026-10","value":1e15}',
    '{"event_id":"h-5","period":"2999-01","value":1}',
    '{"event_id":"bad id!","period":"2026-10","value":1}',
    'not json'] LOOP
    r := public.receive_integration_webhook(wid, ts, encode(extensions.hmac(ts::text||'.'||b, s, 'sha256'),'hex'), b);
    IF r->>'status' <> 'invalid' THEN RAISE EXCEPTION 'FAIL accepted % -> %', b, r; END IF; pass := pass+1;
  END LOOP;
  b := '{"event_id":"h-6","period":"2026-09","value":4}';
  r := public.receive_integration_webhook(wid, ts, encode(extensions.hmac(ts::text||'.'||b, s, 'sha256'),'hex'), b);
  IF r->>'status' <> 'created' THEN RAISE EXCEPTION 'FAIL valid %', r; END IF; pass := pass+1;
  b := '{"event_id":"h-7","period":"2026-09","value":5}';
  r := public.receive_integration_webhook(wid, ts, encode(extensions.hmac(ts::text||'.'||b, s, 'sha256'),'hex'), b);
  IF r->>'status' <> 'corrected' THEN RAISE EXCEPTION 'FAIL correction %', r; END IF; pass := pass+1;
  RESET ROLE;
  -- History: original kept, correction points at it; every rejection is in the audit trail with a reason.
  SELECT p.corrects_id INTO first_id FROM public.performance_measurements p
   WHERE p.request_key = md5('webhook:'||wid::text||':h-7')::uuid;
  IF NOT EXISTS (SELECT 1 FROM public.performance_measurements WHERE id=first_id AND value=4) THEN
    RAISE EXCEPTION 'FAIL original not kept'; END IF; pass := pass+1;
  SELECT count(*) INTO n FROM public.integration_webhook_deliveries WHERE webhook_id=wid AND outcome='rejected' AND detail<>'';
  IF n <> 7 THEN RAISE EXCEPTION 'FAIL audit rejections %', n; END IF; pass := pass+1;
  PERFORM set_config('request.jwt.claims', json_build_object('role','authenticated','sub',owner)::text, true);
  SET LOCAL ROLE authenticated;
  PERFORM public.revoke_integration_webhook(wid);
  RESET ROLE;
  IF EXISTS (SELECT 1 FROM public.integration_webhook_secrets WHERE webhook_id=wid) THEN
    RAISE EXCEPTION 'FAIL secret kept after revoke'; END IF; pass := pass+1;
  SELECT count(*) INTO n FROM public.performance_measurements WHERE metric_id=m.id AND source='webhook:make'
    AND request_key IN (md5('webhook:'||wid::text||':h-6')::uuid, md5('webhook:'||wid::text||':h-7')::uuid);
  IF n <> 2 THEN RAISE EXCEPTION 'FAIL history lost on revoke'; END IF; pass := pass+1;
  RAISE EXCEPTION '_RESULT pass=% fail=0', pass;
END $$;
