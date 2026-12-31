-- Assertions for docs/proposals/0116 + 0117 (rolled back). Uses an existing marked QA identity; creates no account.
do $$
declare
  c uuid; o uuid; b boolean; j jsonb; nowts bigint := extract(epoch from now())::bigint;
  pass int := 0; fail int := 0; failures text := '';
begin
  select id into c from auth.users u where (raw_app_meta_data->>'staging_test_user'='true' or email like 'qa-%@aigrowthos.test') and email_confirmed_at is not null
    and not exists(select 1 from auth.mfa_factors f where f.user_id=u.id) order by id limit 1;
  if c is null then raise exception 'a marked QA identity without a factor is required'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated','aal','aal1')::text, true);
  execute 'set local role authenticated';
  o := public.create_organization('Two-step test','Bakery');
  -- 1. No authenticator: a password-only session keeps access.
  if public.has_org_role(o,'owner') then pass:=pass+1; else fail:=fail+1; failures:=failures||' no_factor_blocked'; end if;
  execute 'reset role';

  insert into auth.mfa_factors(id,user_id,friendly_name,factor_type,status,created_at,updated_at,secret)
  values(gen_random_uuid(),c,'fixture','totp','verified',now(),now(),'fixture');

  -- 2. Authenticator on, password-only session: no organization access.
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated','aal','aal1')::text, true);
  execute 'set local role authenticated';
  if not public.has_org_role(o,'viewer') then pass:=pass+1; else fail:=fail+1; failures:=failures||' aal1_allowed'; end if;
  -- 3. ... and the organization's rows are invisible.
  if not exists(select 1 from public.organizations where id=o) then pass:=pass+1; else fail:=fail+1; failures:=failures||' aal1_reads_org'; end if;
  execute 'reset role';

  -- 4. Confirmed just now: access.
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated','aal','aal2','amr',
    json_build_array(json_build_object('method','totp','timestamp',nowts), json_build_object('method','password','timestamp',nowts-90000)))::text, true);
  execute 'set local role authenticated';
  if public.has_org_role(o,'owner') and exists(select 1 from public.organizations where id=o) then pass:=pass+1; else fail:=fail+1; failures:=failures||' fresh_blocked'; end if;
  -- 5. ... and it counts for the owner area too.
  if public.session_mfa_verified() then pass:=pass+1; else fail:=fail+1; failures:=failures||' fresh_not_verified'; end if;
  execute 'reset role';

  -- 6-7. Confirmed 16 minutes ago: fine for the organization, too old for the owner area.
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated','aal','aal2','amr',
    json_build_array(json_build_object('method','totp','timestamp',nowts-960)))::text, true);
  execute 'set local role authenticated';
  if public.has_org_role(o,'owner') then pass:=pass+1; else fail:=fail+1; failures:=failures||' 16min_org_blocked'; end if;
  if not public.session_mfa_verified() then pass:=pass+1; else fail:=fail+1; failures:=failures||' 16min_owner_ok'; end if;
  execute 'reset role';

  -- 8. Confirmed 13 hours ago in the same sign-in: still fine for the organization (0117), not for the owner area.
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated','aal','aal2','amr',
    json_build_array(json_build_object('method','totp','timestamp',nowts-46800)))::text, true);
  execute 'set local role authenticated';
  if public.has_org_role(o,'viewer') and not public.session_mfa_verified() then pass:=pass+1; else fail:=fail+1; failures:=failures||' 13h_wrong'; end if;
  execute 'reset role';

  -- 9-10. A second-step level without a readable confirmation time, or a recent password alone, never counts.
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated','aal','aal2')::text, true);
  execute 'set local role authenticated';
  if not public.session_mfa_verified() then pass:=pass+1; else fail:=fail+1; failures:=failures||' no_amr_ok'; end if;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub',c,'role','authenticated','aal','aal2','amr',
    json_build_array(json_build_object('method','password','timestamp',nowts)))::text, true);
  execute 'set local role authenticated';
  if not public.session_mfa_verified() then pass:=pass+1; else fail:=fail+1; failures:=failures||' password_counts'; end if;

  -- 11. The set-up helper answers without revealing anything else.
  j := public.platform_owner_setup_state();
  if j ? 'initialized' and j ? 'requested' and (select count(*) from jsonb_object_keys(j))=2 then pass:=pass+1; else fail:=fail+1; failures:=failures||' setup_state'; end if;
  execute 'reset role';

  -- 12. Signed-out callers cannot run the helpers.
  if not has_function_privilege('anon','public.mfa_satisfied()','execute')
     and not has_function_privilege('anon','public.platform_owner_setup_state()','execute') then pass:=pass+1; else fail:=fail+1; failures:=failures||' anon_exec'; end if;

  raise exception '0116_RESULT pass=% fail=% %', pass, fail, failures;
end $$;
