-- Assertions for docs/proposals/0115 (rolled back): support/finance staff and an owner without two-step
-- verification cannot read another customer's records; the verified Platform Owner and the customer's own
-- members still can. Uses existing marked QA identities; creates no account.
do $$
declare
  c uuid; s uuid; o uuid; n int; t text;
  tabs constant text[] := array['organizations','organization_members','subscriptions','credit_ledger','ai_usage_events','audit_logs'];
  pass int := 0; fail int := 0; failures text := '';
begin
  select id into c from auth.users where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null order by id limit 1;
  select id into s from auth.users where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null and id<>c
    and not exists(select 1 from public.platform_roles r where r.user_id=auth.users.id) order by id desc limit 1;
  if c is null or s is null then raise exception 'two marked QA identities required'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  o := public.create_organization('Owner-only read test','Bakery');
  execute 'reset role';
  insert into public.ai_usage_events(org_id,user_id,provider,model) values(o,c,'test','test');
  insert into public.audit_logs(org_id,actor_id,action,target_type) values(o,c,'test.event','test');
  delete from public.organization_members where user_id=s and org_id=o;

  -- 1-6. Support staff with two-step verification sees none of the customer's records.
  insert into public.platform_roles(user_id,role) values(s,'support');
  perform set_config('request.jwt.claims', json_build_object('sub',s,'role','authenticated','aal','aal2','amr',json_build_array(json_build_object('method','totp','timestamp',extract(epoch from now())::bigint)))::text, true);
  execute 'set local role authenticated';
  foreach t in array tabs loop
    execute format('select count(*) from public.%I where %I=$1', t, case when t='organizations' then 'id' else 'org_id' end) into n using o;
    if n=0 then pass:=pass+1; else fail:=fail+1; failures:=failures||' support_reads_'||t; end if;
  end loop;
  execute 'reset role';

  -- 7-12. A Platform Owner without two-step verification sees none either.
  -- Fixture only: the one-time initialization guard is bypassed inside this rolled-back transaction.
  perform set_config('app.platform_owner_initialization','rollback-fixture',true);
  update public.platform_roles set role='platform_owner' where user_id=s;
  perform set_config('app.platform_owner_initialization','',true);
  perform set_config('request.jwt.claims', json_build_object('sub',s,'role','authenticated','aal','aal1')::text, true);
  execute 'set local role authenticated';
  foreach t in array tabs loop
    execute format('select count(*) from public.%I where %I=$1', t, case when t='organizations' then 'id' else 'org_id' end) into n using o;
    if n=0 then pass:=pass+1; else fail:=fail+1; failures:=failures||' unverified_owner_reads_'||t; end if;
  end loop;
  execute 'reset role';

  -- 13-18. The verified Platform Owner still sees them (the owner screens keep working).
  perform set_config('request.jwt.claims', json_build_object('sub',s,'role','authenticated','aal','aal2','amr',json_build_array(json_build_object('method','totp','timestamp',extract(epoch from now())::bigint)))::text, true);
  execute 'set local role authenticated';
  foreach t in array tabs loop
    execute format('select count(*) from public.%I where %I=$1', t, case when t='organizations' then 'id' else 'org_id' end) into n using o;
    if n>0 then pass:=pass+1; else fail:=fail+1; failures:=failures||' owner_blind_'||t; end if;
  end loop;
  execute 'reset role';

  -- 19-24. The customer's own owner keeps reading their records without any platform role.
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated','aal','aal1')::text, true);
  execute 'set local role authenticated';
  foreach t in array tabs loop
    execute format('select count(*) from public.%I where %I=$1', t, case when t='organizations' then 'id' else 'org_id' end) into n using o;
    if n>0 then pass:=pass+1; else fail:=fail+1; failures:=failures||' customer_blind_'||t; end if;
  end loop;
  execute 'reset role';

  -- 25. No read policy on customer tables still admits every platform role.
  select count(*) into n from pg_policies where schemaname='public' and qual ilike '%is_platform_staff%' and tablename not in ('plans','plan_entitlements');
  if n=0 then pass:=pass+1; else fail:=fail+1; failures:=failures||' staff_policy_left'; end if;

  raise exception '0115_RESULT pass=% fail=% %', pass, fail, failures;
end $$;
