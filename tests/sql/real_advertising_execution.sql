-- Assertions for docs/proposals/0125 (self-rolling back; a deliberate exception carries the result).
-- Real advertising actions run only with a manual administrator approval, a customer-set maximum daily budget
-- and a daily budget within it; other real providers stay refused.
do $$
declare uo uuid:=gen_random_uuid(); um uuid:=gen_random_uuid(); o uuid; w uuid; t uuid; conn uuid; a1 uuid; a2 uuid; a3 uuid; a4 uuid;
  r jsonb; p int:=0; pf text:='rollback-fixture-only'; k uuid:=gen_random_uuid();
begin
  execute $t$CREATE OR REPLACE FUNCTION public.verify_ai_accounting(_proof text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $b$ BEGIN IF _proof IS DISTINCT FROM 'rollback-fixture-only' THEN RAISE EXCEPTION 'server accounting verification required'; END IF; END $b$ $t$;
  insert into auth.users(id,email,aud,role,instance_id) values
    (uo,'ads-owner@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000'),
    (um,'ads-member@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000');
  perform set_config('request.jwt.claims', json_build_object('sub',uo,'role','authenticated')::text, true); execute 'set local role authenticated';
  o := public.create_organization('Ads fixture','Ads'); select id into w from public.workspaces where org_id = o;
  execute 'reset role';
  insert into public.organization_members(org_id,user_id,role) values(o,um,'member');
  insert into public.workspace_members(workspace_id,user_id,role) values(w,um,'member');
  insert into public.tasks(org_id,workspace_id,title) values(o,w,'Ads task') returning id into t;
  perform set_config('request.jwt.claims', json_build_object('sub',uo,'role','authenticated')::text, true); execute 'set local role authenticated';
  -- 1. The three advertising providers can be connected; an unknown one cannot.
  r := public.store_connector_credential_verified(w,'openai_ads','test-key-1234567890',array['ads_api_key'],null,'Test account','{}',pf);
  if r->>'status'='connected' then p:=p+1; else raise exception 'openai_ads not connected: %',r; end if;
  select id into conn from public.connector_connections where workspace_id=w and connector_key='openai_ads';
  begin perform public.store_connector_credential_verified(w,'tiktok_ads','test-key-1234567890',array['x'],null,'x','{}',pf); raise exception 'unknown provider accepted';
  exception when others then if sqlerrm='Unknown read-only connector' then p:=p+1; else raise; end if; end;
  -- 2. Levels: read, draft, publish and budget can be granted.
  perform public.set_integration_levels(conn, array['read','draft','publish','budget']); p:=p+1;
  -- 3. Actions are prepared, submitted and approved by hand.
  a1 := (public.create_external_action(w,gen_random_uuid(),t,conn,'advertising','ads.create_campaign_draft','Campaign','', '{"name":"Test","daily_budget":"10"}',null,null)->>'action_id')::uuid;
  a2 := (public.create_external_action(w,gen_random_uuid(),t,conn,'advertising','ads.create_campaign_draft','No budget','', '{"name":"Test 2"}',null,null)->>'action_id')::uuid;
  a3 := (public.create_external_action(w,gen_random_uuid(),t,conn,'advertising','ads.pause_campaign','Pause','', '{"name":"Test"}',null,null)->>'action_id')::uuid;
  a4 := (public.create_external_action(w,gen_random_uuid(),t,conn,'advertising','ads.launch_campaign','Launch','', '{"name":"Test"}',null,null)->>'action_id')::uuid;
  p:=p+1;
  begin perform public.begin_external_action_verified(a1,k,pf); raise exception 'unapproved action started';
  exception when others then if sqlerrm='gate:not_approved' then p:=p+1; else raise; end if; end;
  perform public.submit_external_action(a1); perform public.decide_external_action(a1,true,'ok');
  perform public.submit_external_action(a2); perform public.decide_external_action(a2,true,'ok');
  perform public.submit_external_action(a3); perform public.decide_external_action(a3,true,'ok');
  -- 4. Without a maximum daily budget nothing runs.
  begin perform public.begin_external_action_verified(a1,k,pf); raise exception 'ran without a limit';
  exception when others then if sqlerrm='gate:budget_cap_missing' then p:=p+1; else raise; end if; end;
  -- 5. A member cannot set the limit; invalid limits are refused.
  execute 'reset role'; perform set_config('request.jwt.claims', json_build_object('sub',um,'role','authenticated')::text, true); execute 'set local role authenticated';
  begin perform public.set_ad_budget_cap(conn,50); raise exception 'member set the limit';
  exception when others then if sqlerrm='Only workspace administrators can manage integrations' then p:=p+1; else raise; end if; end;
  execute 'reset role'; perform set_config('request.jwt.claims', json_build_object('sub',uo,'role','authenticated')::text, true); execute 'set local role authenticated';
  begin perform public.set_ad_budget_cap(conn,0); raise exception 'zero limit accepted';
  exception when others then if sqlerrm='Daily budget limit is not valid' then p:=p+1; else raise; end if; end;
  begin perform public.set_ad_budget_cap(conn,100001); raise exception 'huge limit accepted';
  exception when others then if sqlerrm='Daily budget limit is not valid' then p:=p+1; else raise; end if; end;
  -- 6. Above the limit is refused; within the limit runs.
  perform public.set_ad_budget_cap(conn,5);
  begin perform public.begin_external_action_verified(a1,k,pf); raise exception 'ran above the limit';
  exception when others then if sqlerrm='gate:over_budget_cap' then p:=p+1; else raise; end if; end;
  perform public.set_ad_budget_cap(conn,20);
  begin perform public.begin_external_action_verified(a2,gen_random_uuid(),pf); raise exception 'ran without a daily budget';
  exception when others then if sqlerrm='gate:daily_budget_missing' then p:=p+1; else raise; end if; end;
  r := public.begin_external_action_verified(a1,k,pf);
  if r->>'stage'='executing' and r->>'provider'='openai_ads' then p:=p+1; else raise exception 'approved action within the limit did not start: %',r; end if;
  -- 7. Pausing needs no budget, only the approval and the limit.
  r := public.begin_external_action_verified(a3,gen_random_uuid(),pf);
  if r->>'stage'='executing' then p:=p+1; else raise exception 'pause did not start'; end if;
  -- 8. An approval by the autonomy policy never counts for a real advertising account.
  execute 'reset role';
  update public.external_actions set stage='approved', approval_mode='policy' where id=a4;
  perform set_config('request.jwt.claims', json_build_object('sub',uo,'role','authenticated')::text, true); execute 'set local role authenticated';
  begin perform public.begin_external_action_verified(a4,gen_random_uuid(),pf); raise exception 'policy approval ran a real action';
  exception when others then if sqlerrm='gate:manual_approval_required' then p:=p+1; else raise; end if; end;
  -- 9. The change of the limit is in the log.
  execute 'reset role';
  if (select count(*) from public.audit_logs where org_id=o and action='integration.budget_cap_changed')=2 then p:=p+1; else raise exception 'limit changes not logged'; end if;
  -- 10. Other real providers stay refused; visitors cannot call the limit function.
  if public.integration_provider('hubspot')->'levels' = '["read"]'::jsonb and public.integration_provider('linkedin_ads') is null then p:=p+1; else raise exception 'other real providers changed'; end if;
  if not has_function_privilege('anon','public.set_ad_budget_cap(uuid,numeric)','execute') and has_function_privilege('authenticated','public.set_ad_budget_cap(uuid,numeric)','execute') then p:=p+1; else raise exception 'grants wrong'; end if;
  raise exception 'ADS_RESULT pass=% fail=0',p;
end $$;
