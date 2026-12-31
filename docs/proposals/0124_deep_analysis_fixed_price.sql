-- 0124 (owner request, 31 Dec 2026: AI must cost the customer less): a deep analysis has a fixed price of 15 credits
-- (three steps of 5) instead of a reservation of 150 settled on text length. Only the reserved amount changes; every
-- access check, the one-at-a-time rule and the rate limit stay as they were. Rollback: rollback/0124_rollback.sql.
CREATE OR REPLACE FUNCTION public.begin_coordinated_analysis(_org uuid, _workspace uuid, _request uuid, _input jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE a public.coordinated_analyses%ROWTYPE; keys text[]; k text; rid uuid; ids uuid[]:='{}'; recent int;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_org_role(_org,'member') OR NOT public.has_workspace_role(_workspace,'member') OR public.ws_org(_workspace) IS DISTINCT FROM _org THEN RAISE EXCEPTION 'forbidden'; END IF;
 IF jsonb_typeof(_input->'agents') IS DISTINCT FROM 'array' OR jsonb_typeof(_input->'executionContext') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'invalid coordinated input'; END IF;
 SELECT array_agg(value) INTO keys FROM jsonb_array_elements_text(_input->'agents');
 IF cardinality(keys) IS DISTINCT FROM 2 OR keys[1]=keys[2] OR NOT keys <@ ARRAY['strategy','research','seo','content']::text[] OR length(_input->>'request') NOT BETWEEN 3 AND 4000 OR jsonb_array_length(_input->'executionContext')>12 THEN RAISE EXCEPTION 'invalid coordinated input'; END IF;
 PERFORM 1 FROM public.organizations WHERE id=_org FOR UPDATE;
 SELECT * INTO a FROM public.coordinated_analyses WHERE org_id=_org AND workspace_id=_workspace AND user_id=auth.uid() AND request_key=_request;
 IF a.id IS NOT NULL THEN
  IF a.input IS DISTINCT FROM _input THEN RAISE EXCEPTION 'request key already used for different input'; END IF;
  RETURN jsonb_build_object('claimed',false,'id',a.id,'status',a.status,'conversationId',a.conversation_id,'messageId',a.message_id,'error',a.error);
 END IF;
 IF EXISTS(SELECT 1 FROM public.coordinated_analyses WHERE org_id=_org AND status='running') THEN RAISE EXCEPTION 'Another coordinated analysis is still running in this organization.'; END IF;
 SELECT count(*) INTO recent FROM public.coordinated_analyses WHERE org_id=_org AND created_at>now()-interval '1 minute';
 IF recent>=3 THEN RAISE EXCEPTION 'Please wait a minute before starting another coordinated analysis.'; END IF;
 PERFORM public.ensure_monthly_credit_grant(_org);
 FOREACH k IN ARRAY (keys||ARRAY['growth_officer']) LOOP
  INSERT INTO public.agent_runs(org_id,workspace_id,user_id,agent_key,depth) VALUES(_org,_workspace,auth.uid(),CASE k WHEN 'strategy' THEN 'marketing_strategy' WHEN 'research' THEN 'market_research' ELSE k END,CASE WHEN k='growth_officer' THEN 0 ELSE 1 END) RETURNING id INTO rid;
  PERFORM public.reserve_ai_credits(rid,5); ids:=array_append(ids,rid);
 END LOOP;
 INSERT INTO public.coordinated_analyses(org_id,workspace_id,user_id,request_key,input,run_ids) VALUES(_org,_workspace,auth.uid(),_request,_input,ids) RETURNING * INTO a;
 PERFORM public.log_audit(_org,'analysis.coordination.started','coordinated_analysis',a.id::text,jsonb_build_object('agents',keys,'max_calls',3,'reserved_credits',15));
 RETURN jsonb_build_object('claimed',true,'id',a.id,'runIds',ids,'status',a.status);
END $function$;
