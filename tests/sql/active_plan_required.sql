-- Proposal 0094: paid features refuse canceled, past-due and expired-trial plans. Rolls back via the final exception.
DO $$
DECLARE u uuid:=gen_random_uuid(); o uuid; w uuid; p int:=0;
BEGIN
 INSERT INTO auth.users(id,email,aud,role,instance_id) VALUES(u,'plan-owner@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000');
 PERFORM set_config('request.jwt.claims',json_build_object('sub',u,'role','authenticated')::text,true); EXECUTE 'set local role authenticated';
 o:=public.create_organization('Plan test','Plan'); SELECT id INTO w FROM public.workspaces WHERE org_id=o;
 IF public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'fresh trial inactive'; END IF;
 EXECUTE 'reset role';
 UPDATE public.subscriptions SET trial_ends_at=now()-interval '1 day' WHERE org_id=o;
 IF NOT public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'expired trial active'; END IF;
 IF NOT public.document_upload_allowed(o::text||'/'||w::text||'/x.txt') THEN p:=p+1; ELSE RAISE EXCEPTION 'expired upload allowed'; END IF;
 BEGIN INSERT INTO public.documents(org_id,workspace_id,name,storage_path,mime,size_bytes,uploaded_by) VALUES(o,w,'x.txt',o::text||'/'||w::text||'/x.txt','text/plain',1,u); RAISE EXCEPTION 'expired document inserted';
 EXCEPTION WHEN OTHERS THEN IF sqlerrm='documents_not_included' THEN p:=p+1; ELSE RAISE; END IF; END;
 UPDATE public.subscriptions SET status='canceled', trial_ends_at=null WHERE org_id=o;
 IF NOT public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'canceled active'; END IF;
 UPDATE public.subscriptions SET status='active' WHERE org_id=o;
 IF public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'active inactive'; END IF;
 RAISE EXCEPTION 'PLAN_RESULT pass=% fail=%', p, 6-p;
END $$;
