-- Five synthetic sector chains, existing explicitly marked QA identities only.
-- This verifies persistence/authorization, NOT registration, AI quality or market outcomes.
-- Runs only through scripts/staging/phase6-regression.ts; final exception rolls everything back.
DO $$
DECLARE
  u uuid; outsider uuid; sector record; o uuid; w uuid; g uuid; s uuid; plan uuid; i uuid;
  c uuid; asset uuid; v1 uuid; v2 uuid; proposal uuid; metric uuid; hook uuid; secret text;
  r jsonb; b text; ts bigint; original uuid; corrected uuid; n int; p int := 0;
BEGIN
  SELECT id INTO u FROM auth.users WHERE raw_app_meta_data->>'staging_test_user'='true' ORDER BY id LIMIT 1;
  SELECT id INTO outsider FROM auth.users WHERE raw_app_meta_data->>'staging_test_user'='true' AND id<>u ORDER BY id LIMIT 1;
  IF u IS NULL OR outsider IS NULL THEN RAISE EXCEPTION 'QA identities missing'; END IF;
  FOR sector IN SELECT * FROM (VALUES
    ('Restaurant','Reserveringen','Lokale gasten',10,12,20),
    ('Fitness','Nieuwe leden','Lokale sporters',5,7,10),
    ('B2B-software','Gekwalificeerde demoaanvragen','Kleine ondernemingen',2,3,6),
    ('Webshop','Bestellingen','Online consumenten',20,25,40),
    ('Lokale dienstverlening','Offerteaanvragen','Huishoudens in de regio',4,5,8)
  ) AS x(industry,kpi,audience,initial_value,actual_value,target_value)
  LOOP
    RESET ROLE;
    PERFORM set_config('request.jwt.claims',json_build_object('sub',u,'role','authenticated')::text,true);
    SET LOCAL ROLE authenticated;
    o := public.create_organization('QA fase 6 — '||sector.industry,'QA geïsoleerde sectorproef');
    SELECT id INTO w FROM public.workspaces WHERE org_id=o;
    PERFORM public.confirm_business_profile(w,
      jsonb_build_object('industry',sector.industry,'description','Synthetische QA-case; geen echt klantbedrijf'),
      jsonb_build_array(jsonb_build_object('key','Sector','value',sector.industry,'source_type','user','source_ref','QA fase 6','confidence',1,'verified',true)));
    r := public.save_business_answers(w,jsonb_build_array(
      jsonb_build_object('key','Ideal customer','value',sector.audience,'expected',null)));
    IF (r->>'saved')::int<>1 THEN RAISE EXCEPTION 'onboarding %',sector.industry; END IF; p:=p+1;
    SELECT count(*) INTO n FROM public.business_facts WHERE workspace_id=w AND verified AND value=sector.audience;
    IF n<>1 THEN RAISE EXCEPTION 'confirmed fact %',sector.industry; END IF; p:=p+1;
    INSERT INTO public.growth_goals(org_id,workspace_id,title) VALUES(o,w,sector.kpi) RETURNING id INTO g;
    -- Deliberately synthetic saved strategy, not an AI-generated strategy.
    INSERT INTO public.growth_strategies(org_id,workspace_id,goal_id,request_key,summary,body)
      VALUES(o,w,g,gen_random_uuid(),'QA: interne ketenproef',jsonb_build_object('actions',jsonb_build_array(
        jsonb_build_object('title','QA '||sector.kpi,'detail','Voorbereiden, niet publiceren','kind','campaign','channel','organic','week',1)))) RETURNING id INTO s;
    r := public.create_growth_plan_draft(s); plan := (r->>'plan_id')::uuid;
    IF r->>'status'<>'draft' THEN RAISE EXCEPTION 'plan draft'; END IF; p:=p+1;
    r := public.approve_growth_plan(plan);
    IF r->>'status'<>'approved' THEN RAISE EXCEPTION 'plan approval'; END IF; p:=p+1;
    SELECT id INTO i FROM public.growth_initiatives WHERE plan_version_id=plan;
    r := public.create_growth_initiative_work(i); c := (r->>'campaign_id')::uuid;
    IF c IS NULL OR NOT EXISTS(SELECT 1 FROM public.campaigns WHERE id=c AND goal_id=g AND strategy_id=s AND status='draft') THEN RAISE EXCEPTION 'campaign chain'; END IF; p:=p+1;
    PERFORM public.create_growth_initiative_work(i);
    SELECT count(*) INTO n FROM public.campaigns WHERE initiative_id=i;
    IF n<>1 THEN RAISE EXCEPTION 'duplicate campaign'; END IF; p:=p+1;
    SELECT count(*) INTO n FROM public.tasks WHERE project_id=(r->>'project_id')::uuid;
    IF n<>1 THEN RAISE EXCEPTION 'task chain'; END IF; p:=p+1;
    -- Reject -> edit -> resubmit -> approve -> withdraw to draft, without external execution.
    INSERT INTO public.execution_notes(org_id,workspace_id,entity_type,entity_id,kind,content_type,title,body,created_by)
      VALUES(o,w,'campaigns',c,'proposal','draft','campaign-proposal',jsonb_build_object('v',1,'status','draft','text','QA versie 1')::text,u) RETURNING id INTO proposal;
    UPDATE public.execution_notes SET body=jsonb_build_object('v',1,'status','rejected','text','QA versie 1','decidedBy',u)::text WHERE id=proposal;
    IF NOT EXISTS(SELECT 1 FROM public.execution_notes WHERE id=proposal AND body::jsonb->>'status'='rejected') THEN RAISE EXCEPTION 'reject'; END IF; p:=p+1;
    UPDATE public.execution_notes SET body=jsonb_build_object('v',1,'status','draft','text','QA aangepaste versie 2')::text WHERE id=proposal;
    UPDATE public.execution_notes SET body=jsonb_build_object('v',1,'status','approved','text','QA aangepaste versie 2','decidedBy',u)::text WHERE id=proposal;
    IF NOT EXISTS(SELECT 1 FROM public.execution_notes WHERE id=proposal AND body::jsonb->>'status'='approved') THEN RAISE EXCEPTION 'resubmit'; END IF; p:=p+1;
    UPDATE public.execution_notes SET body=jsonb_build_object('v',1,'status','draft','text','QA aangepaste versie 2')::text WHERE id=proposal;
    IF NOT EXISTS(SELECT 1 FROM public.execution_notes WHERE id=proposal AND body::jsonb->>'status'='draft') THEN RAISE EXCEPTION 'withdraw'; END IF; p:=p+1;
    INSERT INTO public.content_assets(org_id,workspace_id,title,draft_body) VALUES(o,w,'QA '||sector.industry,'QA concept zonder externe publicatie') RETURNING id INTO asset;
    v1 := public.save_content_version(asset); PERFORM public.decide_content_version(v1,'rejected');
    UPDATE public.content_assets SET draft_body='QA aangepast concept zonder resultaatclaims' WHERE id=asset;
    v2 := public.save_content_version(asset); PERFORM public.decide_content_version(v2,'approved');
    IF NOT EXISTS(SELECT 1 FROM public.content_version_decisions WHERE version_id=v1 AND decision='rejected') OR
       NOT EXISTS(SELECT 1 FROM public.content_version_decisions WHERE version_id=v2 AND decision='approved') THEN RAISE EXCEPTION 'content review'; END IF; p:=p+1;
    r := public.define_metric(w,'qa_sector_result',sector.kpi,'count',null,'increase',g,null); metric := (r->>'metric_id')::uuid;
    PERFORM public.record_measurement(metric,'planned','2026-11-01','2026-11-30',sector.target_value,'QA plan, geen resultaat','',gen_random_uuid(),null);
    r := public.create_integration_webhook(metric,'custom','QA fase 6, tijdelijk'); hook := (r->>'id')::uuid; secret := r->>'secret';
    RESET ROLE; SET LOCAL ROLE anon;
    ts := extract(epoch from now())::bigint;
    b := jsonb_build_object('event_id','qa-first','period','2026-11','value',sector.initial_value)::text;
    r := public.receive_integration_webhook(hook,ts,encode(extensions.hmac(ts::text||'.'||b,secret,'sha256'),'hex'),b);
    IF r->>'status'<>'created' THEN RAISE EXCEPTION 'delivery'; END IF; p:=p+1;
    r := public.receive_integration_webhook(hook,ts,encode(extensions.hmac(ts::text||'.'||b,secret,'sha256'),'hex'),b);
    IF r->>'status'<>'duplicate' THEN RAISE EXCEPTION 'dedupe'; END IF; p:=p+1;
    b := jsonb_build_object('event_id','qa-correction','period','2026-11','value',sector.actual_value)::text;
    r := public.receive_integration_webhook(hook,ts,encode(extensions.hmac(ts::text||'.'||b,secret,'sha256'),'hex'),b);
    IF r->>'status'<>'corrected' THEN RAISE EXCEPTION 'correction'; END IF; p:=p+1;
    RESET ROLE;
    SELECT id,corrects_id INTO corrected,original FROM public.performance_measurements WHERE metric_id=metric AND value=sector.actual_value;
    IF original IS NULL OR NOT EXISTS(SELECT 1 FROM public.performance_measurements WHERE id=original AND value=sector.initial_value) THEN RAISE EXCEPTION 'history'; END IF; p:=p+1;
    PERFORM set_config('request.jwt.claims',json_build_object('sub',outsider,'role','authenticated')::text,true); SET LOCAL ROLE authenticated;
    SELECT count(*) INTO n FROM public.business_facts WHERE workspace_id=w;
    IF n<>0 THEN RAISE EXCEPTION 'foreign facts'; END IF; p:=p+1;
    SELECT count(*) INTO n FROM public.performance_measurements WHERE workspace_id=w;
    IF n<>0 THEN RAISE EXCEPTION 'foreign results'; END IF; p:=p+1;
    SELECT count(*) INTO n FROM public.content_assets WHERE workspace_id=w;
    IF n<>0 THEN RAISE EXCEPTION 'foreign content'; END IF; p:=p+1;
    RESET ROLE; PERFORM set_config('request.jwt.claims',json_build_object('sub',u,'role','authenticated')::text,true); SET LOCAL ROLE authenticated;
    PERFORM public.revoke_integration_webhook(hook);
    RESET ROLE; SET LOCAL ROLE anon;
    r := public.receive_integration_webhook(hook,ts,encode(extensions.hmac(ts::text||'.'||b,secret,'sha256'),'hex'),b);
    IF r->>'status'<>'unknown' THEN RAISE EXCEPTION 'revoked delivery %',r; END IF; p:=p+1;
    RESET ROLE;
  END LOOP;
  RAISE EXCEPTION 'FIVE_SECTOR_RESULT pass=% fail=0 (five synthetic persistence chains, not browser or AI validation)',p;
END $$;