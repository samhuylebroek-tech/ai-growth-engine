-- 0122. Self-rolls back. A deliberate exception carries the result; no test rows remain.
-- The named administrator address is replaced by a fixture address inside this transaction only.
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); o uuid; mid uuid; j jsonb; n int; p int:=0; t bigint:=extract(epoch from now())::bigint;
begin
 -- 0. The real advance confirmation is for the one existing account and still unused.
 if (select count(*) from public.platform_owner_preconfirmations x join auth.users u on u.id=x.user_id
      where lower(u.email)='info@upnova.be' and x.used_at is null and x.expires_at>now())=1
    and (select count(*) from public.platform_owner_preconfirmations)=1 then p:=p+1; else raise exception 'advance confirmation missing or not unique'; end if;
 execute $f$create or replace function public.platform_owner_email() returns text language sql immutable set search_path to 'public' as 'select ''owner-fixture@test.local''::text'$f$;
 insert into auth.users(id,email,aud,role,instance_id,email_confirmed_at) values
  (a,'owner-fixture@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now()),
  (b,'customer@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now()),
  (c,'owner-fixture2@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now());
 insert into auth.mfa_factors(id,user_id,factor_type,status,created_at,updated_at,secret) values(gen_random_uuid(),a,'totp','verified',now(),now(),'fixture');
 -- 1. A customer: creates a business, cannot touch communication, can only learn whether an e-mail is on.
 perform set_config('request.jwt.claims',json_build_object('sub',b,'role','authenticated','aal','aal1')::text,true);
 execute 'set local role authenticated';
 o:=public.create_organization('Comm fixture','Comm');
 if public.comm_setting_enabled('welcome_customer') and not public.comm_setting_enabled('nonexistent') then p:=p+1; else raise exception 'setting lookup'; end if;
 select count(*) into n from public.platform_comm_settings; if n=0 then p:=p+1; else raise exception 'customer reads settings'; end if;
 select count(*) into n from public.platform_messages; if n=0 then p:=p+1; else raise exception 'customer reads messages'; end if;
 begin perform public.set_platform_comm_setting('welcome_customer',false,'nope'); raise exception 'customer changed setting'; exception when insufficient_privilege then p:=p+1; end;
 begin perform public.platform_message_recipients('all',null); raise exception 'customer read recipients'; exception when insufficient_privilege then p:=p+1; end;
 begin perform public.start_platform_message('Hello there','A message body long enough','all',null); raise exception 'customer sent message'; exception when insufficient_privilege then p:=p+1; end;
 begin insert into public.platform_messages(subject,body,audience,recipient_count,created_by) values('x y z','0123456789 body','all',1,b); raise exception 'direct insert';
 exception when insufficient_privilege then p:=p+1; end;
 -- 2. Without an advance confirmation the request stays open (0119 behaviour).
 perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated','aal','aal2','amr',json_build_array(json_build_object('method','totp','timestamp',t)))::text,true);
 j:=public.request_platform_owner_initialization();
 if (j->>'completed')='false' and not exists(select 1 from public.platform_roles where user_id=a) then p:=p+1; else raise exception 'completed without confirmation: %',j; end if;
 execute 'reset role';
 -- 3. A confirmation for another account or an expired one does nothing.
 insert into public.platform_owner_preconfirmations(user_id,email,expires_at,note) values(c,'owner-fixture2@test.local',now()+interval '1 day','other'),(a,'owner-fixture@test.local',now()-interval '1 minute','expired');
 execute 'set local role authenticated';
 j:=public.request_platform_owner_initialization();
 if (j->>'completed')='false' then p:=p+1; else raise exception 'expired confirmation used'; end if;
 -- 4. With a valid confirmation but a password-only session: refused.
 execute 'reset role'; update public.platform_owner_preconfirmations set expires_at=now()+interval '1 day' where user_id=a;
 perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated','aal','aal1')::text,true); execute 'set local role authenticated';
 begin perform public.request_platform_owner_initialization(); raise exception 'no code accepted'; exception when insufficient_privilege then p:=p+1; end;
 -- 5. Valid confirmation + fresh code: the role is given at once, exactly once, and the confirmation is used up.
 perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated','aal','aal2','amr',json_build_array(json_build_object('method','totp','timestamp',t)))::text,true);
 j:=public.request_platform_owner_initialization();
 if (j->>'completed')='true' and public.has_platform_role('platform_owner') and (public.platform_owner_setup_state()->>'initialized')='true' then p:=p+1; else raise exception 'not completed: %',j; end if;
 execute 'reset role';
 if (select used_at is not null from public.platform_owner_preconfirmations where user_id=a)
    and exists(select 1 from public.audit_logs where action='platform_owner.initialized' and target_id=a::text) then p:=p+1; else raise exception 'confirmation not consumed or not logged'; end if;
 execute 'set local role authenticated';
 begin perform public.request_platform_owner_initialization(); raise exception 'second initialization'; exception when others then if sqlerrm='Platform Owner is already initialized' then p:=p+1; else raise; end if; end;
 -- 6. The main administrator manages communication; every change needs a reason and is logged.
 select count(*) into n from public.platform_comm_settings; if n=2 then p:=p+1; else raise exception 'owner cannot read settings'; end if;
 begin perform public.set_platform_comm_setting('welcome_customer',false,' '); raise exception 'no reason accepted'; exception when others then if sqlerrm='reason_required' then p:=p+1; else raise; end if; end;
 perform public.set_platform_comm_setting('welcome_customer',false,'Tijdelijk uit voor test');
 if not public.comm_setting_enabled('welcome_customer') then p:=p+1; else raise exception 'setting not changed'; end if;
 -- 7. Recipients: the customer's owner address once, never the administrator's own; unknown groups refused.
 select count(*) into n from public.platform_message_recipients('one',o) where email='customer@test.local'; if n=1 then p:=p+1; else raise exception 'recipient missing'; end if;
 select count(*) into n from public.platform_message_recipients('trial',null) where email='customer@test.local'; if n=1 then p:=p+1; else raise exception 'trial group'; end if;
 select count(*) into n from public.platform_message_recipients('paying',null) where email='customer@test.local'; if n=0 then p:=p+1; else raise exception 'paying group'; end if;
 begin perform public.platform_message_recipients('everyone',null); raise exception 'unknown group'; exception when others then if sqlerrm='unknown_audience' then p:=p+1; else raise; end if; end;
 -- 8. A message is recorded, finished once with plausible counts, and logged.
 mid:=public.start_platform_message('Welkom bij Upnova','Dit is een bericht voor de test.','one',o);
 begin perform public.finish_platform_message(mid,5,0); raise exception 'impossible counts'; exception when others then if sqlerrm='invalid_counts' then p:=p+1; else raise; end if; end;
 perform public.finish_platform_message(mid,1,0);
 if (select status from public.platform_messages where id=mid)='sent' then p:=p+1; else raise exception 'status'; end if;
 begin perform public.finish_platform_message(mid,1,0); raise exception 'finished twice'; exception when others then if sqlerrm='message_not_open' then p:=p+1; else raise; end if; end;
 execute 'reset role';
 if (select count(*) from public.audit_logs where action in ('platform.comm_setting_changed','platform.message_started','platform.message_finished') and actor_id=a)=3 then p:=p+1; else raise exception 'audit'; end if;
 -- 9. Visitors reach none of it.
 if not has_function_privilege('anon','public.comm_setting_enabled(text)','execute')
    and not has_function_privilege('anon','public.start_platform_message(text,text,text,uuid)','execute')
    and not has_table_privilege('anon','public.platform_messages','select')
    and not has_table_privilege('authenticated','public.platform_owner_preconfirmations','select')
    and not has_table_privilege('authenticated','public.platform_messages','insert') then p:=p+1; else raise exception 'grants wrong'; end if;
 raise exception 'COMM_RESULT pass=% fail=0',p;
end $$;
