-- Self-rolls back. A deliberate exception carries the result ('ORIGIN_RESULT pass=N'); no test rows remain.
do $$
declare a uuid:=gen_random_uuid(); e uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); x uuid:=gen_random_uuid();
 o uuid; w uuid; g uuid; c uuid; d uuid; r uuid; bu uuid; tok uuid; ts timestamptz; n int; p int:=0; j jsonb;
begin
 execute $f$create or replace function public.verify_ai_accounting(_proof text) returns void language plpgsql security definer set search_path=public as $b$ begin if _proof is distinct from 'rollback-fixture-only' then raise exception 'server accounting verification required'; end if; end $b$ $f$;
 insert into auth.users(id,email,aud,role,instance_id,email_confirmed_at) values
  (a,'origin-a@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now()),
  (e,'origin-e@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now()),
  (v,'origin-v@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now()),
  (x,'origin-x@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now());
 perform set_config('request.jwt.claims',json_build_object('sub',a,'role','authenticated')::text,true);
 execute 'set local role authenticated';
 o:=public.create_organization('Origin Org','Origin WS'); select id into w from public.workspaces where org_id=o;
 -- 1. Backdated rows get the database's time.
 insert into public.growth_goals(org_id,workspace_id,title,created_at) values(o,w,'Old goal','2001-01-01') returning id,created_at into g,ts;
 if ts>now()-interval '1 minute' then p:=p+1; else raise exception 'goal backdated %',ts; end if;
 insert into public.crm_contacts(org_id,workspace_id,name,created_at) values(o,w,'Old contact','2001-01-01') returning id,created_at into c,ts;
 if ts>now()-interval '1 minute' then p:=p+1; else raise exception 'contact backdated'; end if;
 insert into public.crm_deals(org_id,workspace_id,title,created_at) values(o,w,'Old deal','2001-01-01') returning created_at into ts;
 if ts>now()-interval '1 minute' then p:=p+1; else raise exception 'deal backdated'; end if;
 insert into public.growth_strategies(org_id,workspace_id,goal_id,request_key,summary,body,created_at) values(o,w,g,gen_random_uuid(),'s','{}','2099-01-01') returning created_at into ts;
 if ts<now()+interval '1 minute' then p:=p+1; else raise exception 'strategy postdated'; end if;
 -- 2. Organization creator cannot be rewritten; renaming still works.
 begin update public.organizations set created_by=e where id=o; raise exception 'creator rewritten';
 exception when insufficient_privilege then p:=p+1; end;
 update public.organizations set name='Origin Org 2' where id=o; get diagnostics n=row_count;
 if n=1 then p:=p+1; else raise exception 'rename blocked'; end if;
 -- 3. A run's finish time is the database's and cannot be moved.
 insert into public.agent_runs(org_id,workspace_id,agent_key,user_id) values(o,w,'fixture',a) returning id into r;
 update public.agent_runs set status='succeeded',finished_at='2001-01-01' where id=r returning finished_at into ts;
 if ts>now()-interval '1 minute' then p:=p+1; else raise exception 'finish backdated'; end if;
 update public.agent_runs set finished_at='2002-02-02' where id=r returning finished_at into ts;
 if ts>now()-interval '1 minute' then p:=p+1; else raise exception 'finish moved'; end if;
 -- 4. Competitor: admin may set a website; direct snapshot insert is refused; proof-checked function works.
 insert into public.competitors(org_id,workspace_id,name,website) values(o,w,'Rival','https://rival.test') returning id into d;
 begin insert into public.competitor_snapshots(org_id,workspace_id,competitor_id,site_url) values(o,w,d,'https://rival.test'); raise exception 'direct snapshot';
 exception when insufficient_privilege then p:=p+1; end;
 begin perform public.record_competitor_snapshot_verified(d,'https://rival.test','[]','wrong'); raise exception 'bad proof accepted';
 exception when others then if sqlerrm='server accounting verification required' then p:=p+1; else raise; end if; end;
 j:=public.record_competitor_snapshot_verified(d,'https://rival.test','[{"url":"https://rival.test/"}]','rollback-fixture-only');
 if (j->>'id') is not null then p:=p+1; else raise exception 'snapshot refused'; end if;
 update public.growth_goals set status='archived' where id=g;
 tok:=public.create_invitation(o,'origin-x@test.local','member');
 execute 'reset role';
 insert into public.organization_members(org_id,user_id,role) values(o,e,'editor'),(o,v,'viewer');
 insert into public.workspace_members(workspace_id,user_id,role) values(w,e,'editor'),(w,v,'viewer');
 insert into public.business_units(org_id,workspace_id,kind,name,archived) values(o,w,'unit','Old unit',true) returning id into bu;
 -- 5. Editor: cannot choose a competitor website, can add one without, cannot claim a colleague's document.
 perform set_config('request.jwt.claims',json_build_object('sub',e,'role','authenticated')::text,true);
 execute 'set local role authenticated';
 begin insert into public.competitors(org_id,workspace_id,name,website) values(o,w,'Editor pick','https://anything.test'); raise exception 'editor chose website';
 exception when insufficient_privilege then p:=p+1; end;
 begin update public.competitors set website='https://elsewhere.test' where id=d; raise exception 'editor changed website';
 exception when insufficient_privilege then p:=p+1; end;
 insert into public.competitors(org_id,workspace_id,name) values(o,w,'No site'); p:=p+1;
 select count(*) into n from public.growth_goals where id=g; if n=1 then p:=p+1; else raise exception 'editor lost archived goal'; end if;
 -- 6. Viewer: archived goal and unit are hidden.
 perform set_config('request.jwt.claims',json_build_object('sub',v,'role','authenticated')::text,true);
 select count(*) into n from public.growth_goals where id=g; if n=0 then p:=p+1; else raise exception 'viewer reads archived goal'; end if;
 select count(*) into n from public.business_units where id=bu; if n=0 then p:=p+1; else raise exception 'viewer reads archived unit'; end if;
 -- 7. Invitation dies when its sender is no longer an administrator.
 execute 'reset role';
 update public.organization_members set role='member' where org_id=o and user_id=a;
 perform set_config('request.jwt.claims',json_build_object('sub',x,'role','authenticated')::text,true);
 execute 'set local role authenticated';
 begin perform public.accept_invitation(tok); raise exception 'stale invitation accepted';
 exception when others then if sqlerrm='invitation invalid or expired' then p:=p+1; else raise; end if; end;
 execute 'reset role';
 update public.organization_members set role='admin' where org_id=o and user_id=a;
 delete from public.workspace_members where workspace_id=w and user_id in (e,v);
 delete from public.organization_members where org_id=o and user_id in (e,v);
 perform set_config('request.jwt.claims',json_build_object('sub',x,'role','authenticated')::text,true);
 execute 'set local role authenticated';
 if public.accept_invitation(tok)=o then p:=p+1; else raise exception 'valid invitation refused'; end if;
 execute 'reset role';
 raise exception 'ORIGIN_RESULT pass=%',p;
end $$;
