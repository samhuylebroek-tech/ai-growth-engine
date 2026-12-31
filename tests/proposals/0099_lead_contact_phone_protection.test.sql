-- Assertions for docs/proposals/0099 (rolled back): a public enquiry keeps its own phone snapshot, but can
-- never write into the details of a contact that already exists. No account is created, confirmed or changed.
do $$
declare
  u uuid; o uuid; w uuid; f uuid; s uuid; r uuid := gen_random_uuid(); r2 uuid := gen_random_uuid();
  n int; p int := 0; fail int := 0; msgs text := ''; phone_now text; payload jsonb; i int;
begin
 -- Since proposal 0109 visitors reach these functions only through the app server; this suite checks the
 -- inner rules, so it re-grants direct access inside its own rolled-back transaction.
 EXECUTE 'GRANT EXECUTE ON FUNCTION public.open_lead_session(text), public.submit_public_lead(jsonb) TO anon';
  select id into u from auth.users
    where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null
    order by id limit 1;
  if u is null then raise exception 'no marked QA identity available'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  o := public.create_organization('Phone protection test','Bakery');
  select id into w from public.workspaces where org_id=o;
  f := public.configure_lead_form(jsonb_build_object(
    'key','phone-guard-form','workspaceId',w,'businessName','Test business',
    'privacyUrl','https://example.test/privacy','active',true,'dailyLimit',10,'hourlyLimit',30,
    'copy',jsonb_build_object(
      'en',jsonb_build_object('title','Enquiry','intro','','consent','I consent to contact about this enquiry only.'),
      'nl',jsonb_build_object('title','Aanvraag','intro','','consent','Ik stem in met contact over deze aanvraag.'),
      'fr',jsonb_build_object('title','Demande','intro','','consent','Je consens au contact pour cette demande.'))));
  execute 'reset role';

  insert into public.crm_contacts(org_id,workspace_id,name,email,phone,source,created_by)
  values(o,w,'Existing person','already-here@test.local','','manual',u);

  -- 1. an anonymous visitor sends an enquiry from that address with a different phone number
  execute 'set local role anon';
  s := public.open_lead_session('phone-guard-form');
  execute 'reset role';
  update public.lead_sessions set created_at = now() - interval '10 seconds' where id = s;
  execute 'set local role anon';
  payload := jsonb_build_object('formKey','phone-guard-form','sessionId',s,'requestId',r,
    'name','Existing person','email','already-here@test.local','phone','+32 400 00 00 00',
    'message','Please call me','locale','en','consent',true,
    'consentText','I consent to contact about this enquiry only.',
    'privacyUrl','https://example.test/privacy','website','',
    'attribution',jsonb_build_object('source','test','medium','test','campaign','test'));
  if public.submit_public_lead(payload) then p := p+1; else fail := fail+1; msgs := msgs||' submission_refused'; end if;
  execute 'reset role';

  -- 2. the existing contact keeps the phone the business already had
  select phone into phone_now from public.crm_contacts where workspace_id=w and email='already-here@test.local';
  if phone_now = '' then p := p+1; else fail := fail+1; msgs := msgs||' contact_phone_overwritten:'||coalesce(phone_now,'<null>'); end if;

  -- 3. the enquiry still keeps its own immutable snapshot of the number the visitor gave
  select count(*) into n from public.lead_submissions
    where form_id=f and email='already-here@test.local' and phone='+32 400 00 00 00';
  if n = 1 then p := p+1; else fail := fail+1; msgs := msgs||' enquiry_snapshot_missing:'||n; end if;

  -- 4. nobody new is invented: still exactly one contact for that address
  select count(*) into n from public.crm_contacts where workspace_id=w and email='already-here@test.local';
  if n = 1 then p := p+1; else fail := fail+1; msgs := msgs||' contact_duplicated:'||n; end if;

  -- 5. a genuinely new address is still welcomed, with its own number
  execute 'set local role anon';
  s := public.open_lead_session('phone-guard-form');
  execute 'reset role';
  update public.lead_sessions set created_at = now() - interval '10 seconds' where id = s;
  execute 'set local role anon';
  payload := jsonb_build_object('formKey','phone-guard-form','sessionId',s,'requestId',r2,
    'name','New person','email','brand-new@test.local','phone','+32 400 11 11 11',
    'message','First enquiry','locale','en','consent',true,
    'consentText','I consent to contact about this enquiry only.',
    'privacyUrl','https://example.test/privacy','website','',
    'attribution',jsonb_build_object('source','test','medium','test','campaign','test'));
  if public.submit_public_lead(payload) then p := p+1; else fail := fail+1; msgs := msgs||' new_lead_refused'; end if;
  execute 'reset role';
  select count(*) into n from public.crm_contacts
    where workspace_id=w and email='brand-new@test.local' and phone='+32 400 11 11 11';
  if n = 1 then p := p+1; else fail := fail+1; msgs := msgs||' new_contact_missing:'||n; end if;

  -- 6. an existing contact WITH a phone keeps it when a visitor gives another number
  insert into public.crm_contacts(org_id,workspace_id,name,email,phone,source,created_by)
  values(o,w,'Filled person','filled@test.local','+32 499 99 99 99','manual',u);
  -- 7. a burst of enquiries for the same addresses (rapid repeats) never rewrites either contact
  for i in 1..3 loop
    execute 'set local role anon';
    s := public.open_lead_session('phone-guard-form');
    execute 'reset role';
    update public.lead_sessions set created_at = now() - interval '10 seconds' where id = s;
    execute 'set local role anon';
    payload := jsonb_build_object('formKey','phone-guard-form','sessionId',s,'requestId',gen_random_uuid(),
      'name','Someone','email',case when i=2 then 'already-here@test.local' else 'filled@test.local' end,
      'phone','+32 470 00 00 0'||i,'message','Repeat '||i,'locale','en','consent',true,
      'consentText','I consent to contact about this enquiry only.',
      'privacyUrl','https://example.test/privacy','website','',
      'attribution',jsonb_build_object('source','test','medium','test','campaign','test'));
    if public.submit_public_lead(payload) then p := p+1; else fail := fail+1; msgs := msgs||' burst_refused:'||i; end if;
    execute 'reset role';
  end loop;
  select phone into phone_now from public.crm_contacts where workspace_id=w and email='filled@test.local';
  if phone_now = '+32 499 99 99 99' then p := p+1; else fail := fail+1; msgs := msgs||' filled_phone_changed:'||coalesce(phone_now,'<null>'); end if;
  select phone into phone_now from public.crm_contacts where workspace_id=w and email='already-here@test.local';
  if phone_now = '' then p := p+1; else fail := fail+1; msgs := msgs||' empty_phone_changed_in_burst:'||phone_now; end if;
  select count(*) into n from public.crm_contacts where workspace_id=w and email in ('filled@test.local','already-here@test.local');
  if n = 2 then p := p+1; else fail := fail+1; msgs := msgs||' burst_duplicated_contacts:'||n; end if;
  select count(*) into n from public.lead_submissions where form_id=f and phone like '+32 470 00 00 0%';
  -- by design one accepted enquiry per address per day: only the first filled@ enquiry is stored
  if n = 1 then p := p+1; else fail := fail+1; msgs := msgs||' burst_snapshots:'||n; end if;

  raise exception '_RESULT pass=% fail=% failures=%', p, fail, msgs;
end $$;
