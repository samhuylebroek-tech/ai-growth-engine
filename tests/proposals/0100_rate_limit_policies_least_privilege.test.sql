-- Assertions for docs/proposals/0100 (rolled back): no client role can read the limit rules, while the
-- definer-owned limit functions still read them. No account is created, confirmed or changed.
do $$
declare u uuid; p int := 0; fail int := 0; msgs text := ''; n int;
begin
  select id into u from auth.users where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null order by id limit 1;
  if u is null then raise exception 'no marked QA identity available'; end if;
  if has_table_privilege('authenticated','public.rate_limit_policies','SELECT') then fail:=fail+1; msgs:=msgs||' authenticated-select'; else p:=p+1; end if;
  if has_table_privilege('anon','public.rate_limit_policies','SELECT') then fail:=fail+1; msgs:=msgs||' anon-select'; else p:=p+1; end if;
  if exists(select 1 from pg_policies where schemaname='public' and tablename='rate_limit_policies') then fail:=fail+1; msgs:=msgs||' policy-left'; else p:=p+1; end if;
  if (select relrowsecurity from pg_class where oid='public.rate_limit_policies'::regclass) then p:=p+1; else fail:=fail+1; msgs:=msgs||' rls-off'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    select count(*) into n from public.rate_limit_policies; fail:=fail+1; msgs:=msgs||' direct-read-allowed';
  exception when insufficient_privilege then p:=p+1; end;
  execute 'reset role';
  select count(*) into n from public.rate_limit_policies;
  if n=14 then p:=p+1; else fail:=fail+1; msgs:=msgs||' rules-changed:'||n; end if;
  if exists(select 1 from pg_proc where proname='consume_rate_limit' and prosecdef) and has_function_privilege('authenticated','public.consume_rate_limit(text,uuid)','EXECUTE') then p:=p+1; else fail:=fail+1; msgs:=msgs||' consume-unavailable'; end if;
  raise exception '_RESULT pass=% fail=% failures=%', p, fail, msgs;
end $$;
