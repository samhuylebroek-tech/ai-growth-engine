-- Assertions for docs/proposals/0114 (rolled back): a suspended organization's public enquiry form cannot
-- be read, open a session or accept a submission, including through a session opened before suspension.
-- Uses an existing marked QA identity; creates no account and sends nothing.
do $$
declare
  u uuid; o uuid; w uuid; s uuid; payload jsonb; visible jsonb; n int;
  A constant text := repeat('d',64);
  P constant text := 'rollback-fixture-only';
  consent constant text := 'I consent to contact about this enquiry only.';
  pass int := 0; fail int := 0; failures text := ''; stage text := 'start';
begin
  execute $t$CREATE OR REPLACE FUNCTION public.verify_ai_accounting(_proof text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $b$ BEGIN IF _proof IS DISTINCT FROM 'rollback-fixture-only' THEN RAISE EXCEPTION 'server accounting verification required'; END IF; END $b$ $t$;
  select id into u from auth.users
    where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null order by id limit 1;
  if u is null then raise exception 'no marked QA identity available'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  o := public.create_organization('Suspended lead test','Bakery');
  select id into w from public.workspaces where org_id=o;
  perform public.configure_lead_form(jsonb_build_object(
    'key','suspended-lead-form','workspaceId',w,'businessName','Test business',
    'privacyUrl','https://example.test/privacy','active',true,'dailyLimit',100,'hourlyLimit',100,
    'copy',jsonb_build_object(
      'en',jsonb_build_object('title','Enquiry','intro','','consent',consent),
      'nl',jsonb_build_object('title','Aanvraag','intro','','consent','Ik stem in met contact over deze aanvraag.'),
      'fr',jsonb_build_object('title','Demande','intro','','consent','Je consens au contact pour cette demande.'))));
  execute 'reset role';
  perform set_config('request.jwt.claims','{"role":"anon"}',true);

  -- 1-2. The active form is visible and opens a session.
  execute 'set local role anon';
  visible := public.public_lead_form('suspended-lead-form');
  if visible->>'businessName' = 'Test business' then pass:=pass+1; else fail:=fail+1; failures:=failures||' active_invisible'; end if;
  stage := 'active open';
  s := public.open_lead_session_verified('suspended-lead-form',A,P);
  if s is not null then pass:=pass+1; else fail:=fail+1; failures:=failures||' active_no_session'; end if;
  execute 'reset role';
  update public.lead_sessions set created_at=now()-interval '10 seconds' where id=s;
  payload := jsonb_build_object('formKey','suspended-lead-form','sessionId',s,'requestId',gen_random_uuid(),
    'name','Visitor','email','visitor@test.local','phone','','message','','locale','en','consent',true,
    'consentText',consent,'privacyUrl','https://example.test/privacy','website','',
    'attribution',jsonb_build_object('source','','medium','','campaign',''));
  stage := 'suspend organization';
  update public.organizations set status='suspended' where id=o;

  -- 3-5. Suspension hides the form and refuses both a new session and the pre-suspension session.
  execute 'set local role anon';
  visible := public.public_lead_form('suspended-lead-form');
  if visible is null then pass:=pass+1; else fail:=fail+1; failures:=failures||' suspended_visible'; end if;
  begin perform public.open_lead_session_verified('suspended-lead-form',A,P); fail:=fail+1; failures:=failures||' suspended_open';
  exception when others then if sqlerrm='lead_unavailable' then pass:=pass+1; else fail:=fail+1; failures:=failures||' open:'||left(sqlerrm,50); end if; end;
  begin perform public.submit_public_lead_verified(payload,A,P); fail:=fail+1; failures:=failures||' suspended_submit';
  exception when others then if sqlerrm='lead_unavailable' then pass:=pass+1; else fail:=fail+1; failures:=failures||' submit:'||left(sqlerrm,50); end if; end;
  execute 'reset role';

  -- 6-7. The refused request created neither an enquiry nor a CRM contact.
  select count(*) into n from public.lead_submissions where workspace_id=w;
  if n=0 then pass:=pass+1; else fail:=fail+1; failures:=failures||' submission_written:'||n; end if;
  select count(*) into n from public.crm_contacts where workspace_id=w;
  if n=0 then pass:=pass+1; else fail:=fail+1; failures:=failures||' contact_written:'||n; end if;

  -- 8-9. Reactivation restores the form and the still-valid earlier session can submit once.
  stage := 'reactivate organization';
  update public.organizations set status='active' where id=o;
  execute 'set local role anon';
  visible := public.public_lead_form('suspended-lead-form');
  if visible->>'businessName' = 'Test business' then pass:=pass+1; else fail:=fail+1; failures:=failures||' reactivated_invisible'; end if;
  stage := 'reactivated submit';
  if public.submit_public_lead_verified(payload,A,P) then pass:=pass+1; else fail:=fail+1; failures:=failures||' reactivated_submit'; end if;
  execute 'reset role';
  raise exception 'SUSPENDED_LEAD_RESULT pass=% fail=% failures=[%]', pass, fail, failures;
exception when others then
  if sqlerrm like 'SUSPENDED_LEAD_RESULT%' then raise; end if;
  raise exception 'DEBUG stage=% error=%', stage, sqlerrm;
end $$;
