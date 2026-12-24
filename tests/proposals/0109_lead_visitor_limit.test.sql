-- Assertions for docs/proposals/0109 (rolled back): enquiry forms accept only the app server and at most
-- 5 enquiries per visitor per hour. No account is created, confirmed or changed; nothing is sent.
do $$
declare
  u uuid; o uuid; w uuid; s uuid; first_payload jsonb; payload jsonb; i int; n int;
  A constant text := repeat('a',64); B constant text := repeat('b',64); C constant text := repeat('c',64);
  P constant text := 'rollback-fixture-only'; pass int := 0; fail int := 0; failures text := '';
  consent constant text := 'I consent to contact about this enquiry only.';
begin
  execute $t$CREATE OR REPLACE FUNCTION public.verify_ai_accounting(_proof text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $b$ BEGIN IF _proof IS DISTINCT FROM 'rollback-fixture-only' THEN RAISE EXCEPTION 'server accounting verification required'; END IF; END $b$ $t$;
  select id into u from auth.users
    where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null order by id limit 1;
  if u is null then raise exception 'no marked QA identity available'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  o := public.create_organization('Visitor limit test','Bakery');
  select id into w from public.workspaces where org_id=o;
  perform public.configure_lead_form(jsonb_build_object(
    'key','visitor-limit-form','workspaceId',w,'businessName','Test business',
    'privacyUrl','https://example.test/privacy','active',true,'dailyLimit',100,'hourlyLimit',100,
    'copy',jsonb_build_object(
      'en',jsonb_build_object('title','Enquiry','intro','','consent',consent),
      'nl',jsonb_build_object('title','Aanvraag','intro','','consent','Ik stem in met contact over deze aanvraag.'),
      'fr',jsonb_build_object('title','Demande','intro','','consent','Je consens au contact pour cette demande.'))));
  execute 'reset role';
  perform set_config('request.jwt.claims','{"role":"anon"}',true);

  -- 1-2. signed-out callers can no longer reach the write functions directly
  execute 'set local role anon';
  begin perform public.open_lead_session('visitor-limit-form'); fail:=fail+1; failures:=failures||' direct_open';
  exception when insufficient_privilege then pass:=pass+1; end;
  begin perform public.submit_public_lead('{}'::jsonb); fail:=fail+1; failures:=failures||' direct_submit';
  exception when insufficient_privilege then pass:=pass+1; end;
  -- 3-4. without the server proof or with a malformed fingerprint nothing opens
  begin perform public.open_lead_session_verified('visitor-limit-form',A,'forged'); fail:=fail+1; failures:=failures||' forged_proof';
  exception when others then if sqlerrm='server accounting verification required' then pass:=pass+1; else fail:=fail+1; failures:=failures||' forged:'||left(sqlerrm,40); end if; end;
  begin perform public.open_lead_session_verified('visitor-limit-form','203.0.113.7',P); fail:=fail+1; failures:=failures||' raw_address_accepted';
  exception when others then if sqlerrm='lead_invalid' then pass:=pass+1; else fail:=fail+1; failures:=failures||' badvisitor:'||left(sqlerrm,40); end if; end;
  execute 'reset role';

  -- 5. visitor A sends five enquiries
  for i in 1..5 loop
    execute 'set local role anon';
    s := public.open_lead_session_verified('visitor-limit-form',A,P);
    execute 'reset role';
    update public.lead_sessions set created_at = now() - interval '10 seconds' where id = s;
    payload := jsonb_build_object('formKey','visitor-limit-form','sessionId',s,'requestId',gen_random_uuid(),
      'name','Visitor A','email','a'||i||'@test.local','phone','','message','','locale','en','consent',true,
      'consentText',consent,'privacyUrl','https://example.test/privacy','website','',
      'attribution',jsonb_build_object('source','','medium','','campaign',''));
    if i = 1 then first_payload := payload; end if;
    execute 'set local role anon';
    if not public.submit_public_lead_verified(payload,A,P) then fail:=fail+1; failures:=failures||' a_refused_'||i; end if;
    execute 'reset role';
  end loop;
  select count(*) into n from public.lead_submissions where workspace_id=w;
  if n = 5 then pass:=pass+1; else fail:=fail+1; failures:=failures||' five_accepted:'||n; end if;

  -- 6. the sixth within the hour is refused
  execute 'set local role anon';
  s := public.open_lead_session_verified('visitor-limit-form',A,P);
  execute 'reset role';
  update public.lead_sessions set created_at = now() - interval '10 seconds' where id = s;
  payload := jsonb_build_object('formKey','visitor-limit-form','sessionId',s,'requestId',gen_random_uuid(),
    'name','Visitor A','email','a6@test.local','phone','','message','','locale','en','consent',true,
    'consentText',consent,'privacyUrl','https://example.test/privacy','website','',
    'attribution',jsonb_build_object('source','','medium','','campaign',''));
  execute 'set local role anon';
  begin perform public.submit_public_lead_verified(payload,A,P); fail:=fail+1; failures:=failures||' sixth_accepted';
  exception when others then if sqlerrm='lead_limited' then pass:=pass+1; else fail:=fail+1; failures:=failures||' sixth:'||left(sqlerrm,40); end if; end;
  -- 7. a repeat of an accepted request is still answered, and not counted again
  if public.submit_public_lead_verified(first_payload,A,P) then pass:=pass+1; else fail:=fail+1; failures:=failures||' replay_refused'; end if;
  execute 'reset role';
  select count(*) into n from public.lead_submissions where workspace_id=w;
  if n = 5 then pass:=pass+1; else fail:=fail+1; failures:=failures||' still_five:'||n; end if;

  -- 9. another visitor is not affected
  execute 'set local role anon';
  s := public.open_lead_session_verified('visitor-limit-form',B,P);
  execute 'reset role';
  update public.lead_sessions set created_at = now() - interval '10 seconds' where id = s;
  execute 'set local role anon';
  if public.submit_public_lead_verified(payload || jsonb_build_object('sessionId',s,'email','b1@test.local','requestId',gen_random_uuid()),B,P)
  then pass:=pass+1; else fail:=fail+1; failures:=failures||' other_visitor_refused'; end if;
  execute 'reset role';

  -- 10. after an hour visitor A can send again
  update public.lead_sessions set used_at = used_at - interval '61 minutes', created_at = created_at - interval '61 minutes'
   where visitor_hash = A and used_at is not null;
  execute 'set local role anon';
  if public.submit_public_lead_verified(payload,A,P) then pass:=pass+1; else fail:=fail+1; failures:=failures||' not_reset_after_hour'; end if;
  execute 'reset role';

  -- 11. only the fingerprint is kept, on the session
  select count(*) into n from public.lead_sessions where visitor_hash = A and used_at is not null;
  if n = 6 then pass:=pass+1; else fail:=fail+1; failures:=failures||' fingerprint_rows:'||n; end if;

  -- 12. one visitor cannot open forms without end: 15 per hour
  execute 'set local role anon';
  for i in 1..15 loop perform public.open_lead_session_verified('visitor-limit-form',C,P); end loop;
  begin perform public.open_lead_session_verified('visitor-limit-form',C,P); fail:=fail+1; failures:=failures||' sixteenth_open';
  exception when others then if sqlerrm='lead_limited' then pass:=pass+1; else fail:=fail+1; failures:=failures||' open:'||left(sqlerrm,40); end if; end;
  execute 'reset role';

  -- 13. fingerprints older than a day are cleared at the next visit
  update public.lead_sessions set created_at = now() - interval '2 days' where visitor_hash = C;
  execute 'set local role anon';
  perform public.open_lead_session_verified('visitor-limit-form',B,P);
  execute 'reset role';
  select count(*) into n from public.lead_sessions where visitor_hash = C;
  if n = 0 then pass:=pass+1; else fail:=fail+1; failures:=failures||' old_fingerprints_kept:'||n; end if;

  -- 14. privileges
  if not has_function_privilege('anon','public.open_lead_session(text)','execute')
     and not has_function_privilege('authenticated','public.submit_public_lead(jsonb)','execute')
     and has_function_privilege('anon','public.submit_public_lead_verified(jsonb,text,text)','execute')
     and not has_table_privilege('anon','public.lead_sessions','select')
  then pass:=pass+1; else fail:=fail+1; failures:=failures||' privileges'; end if;
  raise exception 'VISITOR_LIMIT_RESULT pass=% fail=% failures=[%]', pass, fail, failures;
end $$;
