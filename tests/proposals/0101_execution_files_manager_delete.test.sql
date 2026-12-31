-- Assertions for docs/proposals/0101 (rolled back). No account is created, confirmed or changed.
do $$
declare p int := 0; fail int := 0; msgs text := ''; q text;
begin
  select qual into q from pg_policies where schemaname='storage' and tablename='objects' and policyname='execution_files_delete';
  if q is null then fail:=fail+1; msgs:=msgs||' policy-missing'; else p:=p+1; end if;
  if q like '%execution-files%' then p:=p+1; else fail:=fail+1; msgs:=msgs||' bucket-unscoped'; end if;
  if q like '%owner_id%' and q like '%''admin''%' then p:=p+1; else fail:=fail+1; msgs:=msgs||' owner-or-admin-missing'; end if;
  if q like '%''member''%' then p:=p+1; else fail:=fail+1; msgs:=msgs||' member-scope-missing'; end if;
  if (select count(*) from pg_policies where schemaname='storage' and tablename='objects' and policyname='workspace storage delete' and permissive='RESTRICTIVE')=1 then p:=p+1; else fail:=fail+1; msgs:=msgs||' restrictive-guard-missing'; end if;
  if (select count(*) from pg_policies where schemaname='storage' and tablename='objects' and cmd='SELECT' and policyname='execution_files_read')=1 then p:=p+1; else fail:=fail+1; msgs:=msgs||' read-policy-changed'; end if;
  raise exception '_RESULT pass=% fail=% failures=%', p, fail, msgs;
end $$;
