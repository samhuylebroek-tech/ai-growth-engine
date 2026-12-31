-- Self-rolls back. A deliberate exception carries the result; no test rows remain.
-- The named administrator address is replaced by a fixture address inside this transaction only.
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); rq uuid; fake uuid; j jsonb; p int:=0; t bigint:=extract(epoch from now())::bigint;
begin
 execute $f$create or replace function public.platform_owner_email() returns text language sql immutable set search_path to 'public' as 'select ''owner-fixture@test.local''::text'$f$;
 insert into auth.users(id,email,aud,role,instance_id,email_confirmed_at) values
  (a,'owner-fixture@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now()),
  (b,'someone-else@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now());
 -- 1. No authenticator: nothing is asked.
 perform set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated','aal','aal1')::text,true);
 execute 'set local role authenticated';
 if public.mfa_satisfied() and not public.session_mfa_verified() then p:=p+1; else raise exception 'no-factor rule'; end if;
 -- 2. Another confirmed account cannot ask to become main administrator, even with a fresh code.
 perform set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated','aal','aal2','amr',json_build_array(json_build_object('method','totp','timestamp',t)))::text,true);
 begin perform public.request_platform_owner_initialization(); raise exception 'other account accepted';
 exception when insufficient_privilege then p:=p+1; end;
 if (public.platform_owner_setup_state()->>'eligible')='false' then p:=p+1; else raise exception 'other account eligible'; end if;
 execute 'reset role';
 insert into auth.mfa_factors(id,user_id,factor_type,status,created_at,updated_at,secret) values(gen_random_uuid(),a,'totp','verified',now(),now(),'fixture');
 -- 3. With an authenticator, a password-only session is refused.
 perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated','aal','aal1')::text,true);
 execute 'set local role authenticated';
 if not public.mfa_satisfied() and not public.session_mfa_verified() then p:=p+1; else raise exception 'password-only accepted'; end if;
 begin perform public.request_platform_owner_initialization(); raise exception 'request without code accepted';
 exception when insufficient_privilege then p:=p+1; end;
 -- 4. A code of 31 days ago is too old; 29 days ago is still fine.
 perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated','aal','aal2','amr',json_build_array(json_build_object('method','totp','timestamp',t-31*86400)))::text,true);
 if not public.mfa_satisfied() and not public.session_mfa_verified() then p:=p+1; else raise exception '31 days accepted'; end if;
 perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated','aal','aal2','amr',json_build_array(json_build_object('method','totp','timestamp',t-29*86400)))::text,true);
 if public.mfa_satisfied() and public.session_mfa_verified() then p:=p+1; else raise exception '29 days refused'; end if;
 -- 5. The named account with its code can ask.
 j:=public.platform_owner_setup_state();
 if (j->>'eligible')='true' and (j->>'two_step')='true' and (j->>'initialized')='false' then p:=p+1; else raise exception 'state %',j; end if;
 rq:=(public.request_platform_owner_initialization()->>'request_id')::uuid;
 if rq is not null then p:=p+1; else raise exception 'request refused'; end if;
 -- 6. Completing it from an app session is refused.
 begin perform public.complete_platform_owner_initialization(rq,a,'owner-fixture@test.local'); raise exception 'completed from app session';
 exception when others then if sqlerrm like 'Initialization is completed by controlled administration%' or sqlstate='42501' then p:=p+1; else raise; end if; end;
 execute 'reset role';
 perform set_config('request.jwt.claims','',true);
 -- 7. A request row for another account can never be completed, even by administration.
 insert into public.platform_owner_requests(user_id,email) values(b,'someone-else@test.local') returning id into fake;
 begin perform public.complete_platform_owner_initialization(fake,b,'someone-else@test.local'); raise exception 'other account completed';
 exception when others then if sqlerrm='This account cannot become the main administrator' then p:=p+1; else raise; end if; end;
 -- 8. Without an authenticator the role is not given.
 update auth.mfa_factors set status='unverified' where user_id=a;
 begin perform public.complete_platform_owner_initialization(rq,a,'owner-fixture@test.local'); raise exception 'completed without authenticator';
 exception when others then if sqlerrm='Two-step verification is required first' then p:=p+1; else raise; end if; end;
 update auth.mfa_factors set status='verified' where user_id=a;
 -- 9. The real request completes once, and only once.
 perform public.complete_platform_owner_initialization(rq,a,'owner-fixture@test.local');
 if exists(select 1 from public.platform_roles where user_id=a and role='platform_owner') then p:=p+1; else raise exception 'role missing'; end if;
 begin perform public.complete_platform_owner_initialization(rq,a,'owner-fixture@test.local'); raise exception 'completed twice';
 exception when others then if sqlerrm='Platform Owner is already initialized' then p:=p+1; else raise; end if; end;
 -- 10. Visitors cannot ask or read the state; customers cannot read the address rule.
 if not has_function_privilege('anon','public.request_platform_owner_initialization()','execute')
    and not has_function_privilege('anon','public.platform_owner_setup_state()','execute')
    and not has_function_privilege('authenticated','public.platform_owner_email()','execute')
    and not has_function_privilege('authenticated','public.complete_platform_owner_initialization(uuid,uuid,text)','execute') then p:=p+1; else raise exception 'grants wrong'; end if;
 raise exception 'OWNER_LOCK_RESULT pass=% fail=0',p;
end $$;
