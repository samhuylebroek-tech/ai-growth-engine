-- Assertions for 0102 (rolled back): request ownership, sole-owner guard, org-owner guard,
-- idempotency, cancellation, no direct lifecycle writes, and the exact 90-day review rule.
do $$
declare u1 uuid; u2 uuid; o uuid := gen_random_uuid(); k uuid := gen_random_uuid(); r public.privacy_deletion_requests;
        r2 public.privacy_deletion_requests; p int:=0; fail int:=0; msgs text:='';
begin
  select id into u1 from auth.users where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null order by id limit 1;
  select id into u2 from auth.users where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null and id<>u1 order by id limit 1;
  if u1 is null or u2 is null then raise exception 'two marked QA identities required'; end if;
  insert into public.profiles(user_id) values (u1),(u2) on conflict do nothing;
  insert into public.organizations(id,name,created_by) values (o,'Phase 7 privacy QA',u1);
  insert into public.organization_members(org_id,user_id,role) values (o,u1,'owner'),(o,u2,'member');

  perform set_config('request.jwt.claims',json_build_object('sub',u2,'role','authenticated','aal','aal1')::text,true);
  execute 'set local role authenticated';
  r:=public.request_personal_deletion(k);
  if r.user_id=u2 and r.scope='personal' and r.status='pending' and r.retain_until is null then p:=p+1; else fail:=fail+1; msgs:=msgs||' personal-create'; end if;
  r2:=public.request_personal_deletion(gen_random_uuid());
  if r2.id=r.id then p:=p+1; else fail:=fail+1; msgs:=msgs||' active-dedupe'; end if;
  begin perform public.request_customer_termination(o,gen_random_uuid()); fail:=fail+1; msgs:=msgs||' member-customer-allowed';
  exception when insufficient_privilege then p:=p+1; end;
  begin perform public.review_privacy_request(r.id,'retain'); fail:=fail+1; msgs:=msgs||' member-review-allowed';
  exception when insufficient_privilege then p:=p+1; end;
  begin insert into public.privacy_deletion_requests(user_id,scope,idempotency_key) values (u2,'personal',gen_random_uuid()); fail:=fail+1; msgs:=msgs||' direct-insert-allowed';
  exception when insufficient_privilege then p:=p+1; end;
  r2:=public.cancel_privacy_request(r.id);
  if r2.status='cancelled' and r2.cancelled_at is not null then p:=p+1; else fail:=fail+1; msgs:=msgs||' cancel'; end if;
  execute 'reset role';

  perform set_config('request.jwt.claims',json_build_object('sub',u1,'role','authenticated','aal','aal1')::text,true);
  execute 'set local role authenticated';
  begin perform public.request_personal_deletion(gen_random_uuid()); fail:=fail+1; msgs:=msgs||' sole-owner-allowed';
  exception when sqlstate 'P0001' then p:=p+1; end;
  r:=public.request_customer_termination(o,k);
  if r.org_id=o and r.scope='customer' and r.status='pending' and r.account_ended_at is null then p:=p+1; else fail:=fail+1; msgs:=msgs||' customer-create'; end if;
  r2:=public.request_customer_termination(o,gen_random_uuid());
  if r2.id=r.id then p:=p+1; else fail:=fail+1; msgs:=msgs||' customer-dedupe'; end if;
  begin perform public.review_privacy_request(r.id,'retain'); fail:=fail+1; msgs:=msgs||' aal1-review-allowed';
  exception when insufficient_privilege then p:=p+1; end;
  execute 'reset role';

  -- Owner+MFA review behavior is checked without granting or changing any real platform role:
  -- the function source must enforce both server-independent SQL gates and exactly 90 days.
  if (select prosrc from pg_proc where oid='public.review_privacy_request(uuid,text)'::regprocedure) like '%has_platform_role(''platform_owner'')%' then p:=p+1; else fail:=fail+1; msgs:=msgs||' owner-gate-missing'; end if;
  if (select prosrc from pg_proc where oid='public.review_privacy_request(uuid,text)'::regprocedure) like '%session_mfa_verified()%' then p:=p+1; else fail:=fail+1; msgs:=msgs||' mfa-gate-missing'; end if;
  if (select prosrc from pg_proc where oid='public.review_privacy_request(uuid,text)'::regprocedure) like '%interval ''90 days''%' then p:=p+1; else fail:=fail+1; msgs:=msgs||' retention-missing'; end if;
  if has_table_privilege('anon','public.privacy_deletion_requests','SELECT') then fail:=fail+1; msgs:=msgs||' anon-read'; else p:=p+1; end if;
  if (select relrowsecurity from pg_class where oid='public.privacy_deletion_requests'::regclass)
     and (select relrowsecurity from pg_class where oid='public.privacy_request_events'::regclass) then p:=p+1; else fail:=fail+1; msgs:=msgs||' rls'; end if;
  if (select count(*) from public.privacy_request_events where request_id in (select id from public.privacy_deletion_requests where user_id in (u1,u2)))=3 then p:=p+1; else fail:=fail+1; msgs:=msgs||' event-count'; end if;
  raise exception '_RESULT pass=% fail=% failures=%',p,fail,msgs;
end $$;
