-- Assertions for docs/proposals/0113 (rolled back): a suspended organization receives no webhook data, and
-- only an administrator changes a registered website. No account is created or changed.
do $$
declare
  m public.metric_definitions%rowtype; mowner uuid; r jsonb; hook uuid; s text; ts bigint; b text; n0 int; n int;
  owner uuid; editor uuid; o uuid; w uuid; pass int := 0; fail int := 0; failures text := '';
begin
  -- 1. Webhook into a suspended organization.
  select md.* into m from public.metric_definitions md where not md.archived and md.unit='count'
    and public.org_plan_active(md.org_id) limit 1;
  if m.id is null then raise exception 'no count metric with an active plan on staging'; end if;
  select created_by into mowner from public.organizations where id=m.org_id;
  perform set_config('request.jwt.claims', json_build_object('role','authenticated','sub',mowner)::text, true);
  execute 'set local role authenticated';
  r := public.create_integration_webhook(m.id, 'zapier', 'QA suspended');
  hook := (r->>'id')::uuid; s := r->>'secret';
  execute 'reset role';
  select count(*) into n0 from public.performance_measurements where metric_id=m.id and kind='imported_actual';
  update public.organizations set status='suspended' where id=m.org_id;
  ts := extract(epoch from now())::bigint;
  b := '{"event_id":"qa-s1","period":"2026-10","value":7}';
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
  r := public.receive_integration_webhook(hook, ts, encode(extensions.hmac(ts::text||'.'||b, s, 'sha256'),'hex'), b);
  execute 'reset role';
  if r->>'status' = 'not_allowed' then pass := pass+1; else fail := fail+1; failures := failures||' suspended:'||r::text; end if;
  select count(*) into n from public.performance_measurements where metric_id=m.id and kind='imported_actual';
  if n = n0 then pass := pass+1; else fail := fail+1; failures := failures||' suspended-wrote'; end if;
  update public.organizations set status='active' where id=m.org_id;
  execute 'set local role anon';
  r := public.receive_integration_webhook(hook, ts, encode(extensions.hmac(ts::text||'.'||b, s, 'sha256'),'hex'), b);
  execute 'reset role';
  if r->>'status' in ('created','corrected') then pass := pass+1; else fail := fail+1; failures := failures||' active:'||r::text; end if;

  -- 2. Registered website.
  select u.id into owner from auth.users u where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null order by u.id limit 1;
  select u.id into editor from auth.users u where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null and u.id <> owner order by u.id limit 1;
  if owner is null or editor is null then raise exception 'two marked QA identities are needed'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',owner,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  o := public.create_organization('Website guard test','Bakery');
  select w2.id into w from public.workspaces w2 where org_id=o;
  execute 'reset role';
  insert into public.organization_members(org_id,user_id,role) values (o, editor, 'editor');
  insert into public.workspace_members(workspace_id,user_id,role) values (w, editor, 'editor');
  perform set_config('request.jwt.claims', json_build_object('sub',editor,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  -- An editor sets the first website and edits within the same site.
  begin
    insert into public.business_profiles(org_id,workspace_id,website) values (o,w,null)
      on conflict (workspace_id) do update set website=null;
    update public.business_profiles set website='https://example.com' where workspace_id=w;
    update public.business_profiles set website='https://www.example.com/about', description='Bakery' where workspace_id=w;
    pass := pass+1;
  exception when others then fail := fail+1; failures := failures||' editor-first:'||sqlerrm; end;
  begin update public.business_profiles set website='https://other.example' where workspace_id=w;
    fail := fail+1; failures := failures||' editor-other';
  exception when insufficient_privilege then pass := pass+1; end;
  begin update public.business_profiles set website='https://example.com@other.example' where workspace_id=w;
    fail := fail+1; failures := failures||' editor-userinfo';
  exception when insufficient_privilege then pass := pass+1; end;
  begin update public.business_profiles set website=null where workspace_id=w;
    fail := fail+1; failures := failures||' editor-clear';
  exception when insufficient_privilege then pass := pass+1; end;
  -- An administrator changes it.
  perform set_config('request.jwt.claims', json_build_object('sub',owner,'role','authenticated')::text, true);
  begin update public.business_profiles set website='https://other.example' where workspace_id=w; pass := pass+1;
  exception when others then fail := fail+1; failures := failures||' admin-change:'||sqlerrm; end;
  execute 'reset role';
  if (select website from public.business_profiles where workspace_id=w) = 'https://other.example'
    then pass := pass+1; else fail := fail+1; failures := failures||' final-value'; end if;
  raise exception 'INTEGRITY_RESULT pass=% fail=% failures=[%]', pass, fail, failures;
end $$;
