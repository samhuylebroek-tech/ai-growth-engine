-- Proposal 0094: paid features refuse canceled, past-due and expired-trial plans. Rolls back via the final exception.
DO $$
DECLARE u uuid:=gen_random_uuid(); invited uuid:=gen_random_uuid(); o uuid; w uuid; token uuid; p int:=0;
BEGIN
 INSERT INTO auth.users(id,email,aud,role,instance_id) VALUES(u,'plan-owner@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000');
 INSERT INTO auth.users(id,email,aud,role,instance_id,email_confirmed_at) VALUES(invited,'plan-invited@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000',now());
 PERFORM set_config('request.jwt.claims',json_build_object('sub',u,'role','authenticated')::text,true); EXECUTE 'set local role authenticated';
 o:=public.create_organization('Plan test','Plan'); SELECT id INTO w FROM public.workspaces WHERE org_id=o;
 token:=public.create_invitation(o,'plan-invited@test.local','member');
 IF public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'fresh trial inactive'; END IF;
 EXECUTE 'reset role';
 UPDATE public.subscriptions SET trial_ends_at=now()-interval '1 day' WHERE org_id=o;
 IF NOT public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'expired trial active'; END IF;
 IF NOT public.document_upload_allowed(o::text||'/'||w::text||'/x.txt') THEN p:=p+1; ELSE RAISE EXCEPTION 'expired upload allowed'; END IF;
 BEGIN INSERT INTO public.documents(org_id,workspace_id,name,storage_path,mime,size_bytes,uploaded_by) VALUES(o,w,'x.txt',o::text||'/'||w::text||'/x.txt','text/plain',1,u); RAISE EXCEPTION 'expired document inserted';
 EXCEPTION WHEN OTHERS THEN IF sqlerrm IN ('documents_not_included','plan_inactive') THEN p:=p+1; ELSE RAISE; END IF; END;
 PERFORM set_config('request.jwt.claims',json_build_object('sub',u,'role','authenticated')::text,true); EXECUTE 'set local role authenticated';
 BEGIN INSERT INTO storage.objects(bucket_id,name,owner) VALUES('documents',o::text||'/'||w::text||'/expired.txt',u); RAISE EXCEPTION 'expired storage upload allowed';
 EXCEPTION WHEN insufficient_privilege THEN p:=p+1; END;
 EXECUTE 'reset role';
 PERFORM set_config('request.jwt.claims',json_build_object('sub',invited,'role','authenticated')::text,true); EXECUTE 'set local role authenticated';
 BEGIN PERFORM public.accept_invitation(token); RAISE EXCEPTION 'expired invitation accepted';
 EXCEPTION WHEN OTHERS THEN IF sqlerrm='Seat entitlement not configured' THEN p:=p+1; ELSE RAISE; END IF; END;
 EXECUTE 'reset role';
 UPDATE public.subscriptions SET status='canceled', trial_ends_at=null WHERE org_id=o;
 IF NOT public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'canceled active'; END IF;
 -- Even an unlimited document allowance cannot bypass subscription state. Fixture changes roll back.
 UPDATE public.plan_entitlements SET limit_value=null WHERE feature_key='documents' AND plan_key=(SELECT plan_key FROM public.subscriptions WHERE org_id=o);
 IF NOT public.document_upload_allowed(o::text||'/'||w::text||'/unlimited.txt') THEN p:=p+1; ELSE RAISE EXCEPTION 'canceled unlimited upload allowed'; END IF;
 UPDATE public.subscriptions SET status='past_due' WHERE org_id=o;
 IF NOT public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'past due active'; END IF;
 IF NOT public.document_upload_allowed(o::text||'/'||w::text||'/past-due.txt') THEN p:=p+1; ELSE RAISE EXCEPTION 'past due upload allowed'; END IF;
 UPDATE public.subscriptions SET status='trialing',trial_ends_at=null WHERE org_id=o;
 IF NOT public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'undated trial active'; END IF;
 UPDATE public.subscriptions SET status='active' WHERE org_id=o;
 IF public.org_plan_active(o) THEN p:=p+1; ELSE RAISE EXCEPTION 'active inactive'; END IF;
 IF public.document_upload_allowed(o::text||'/'||w::text||'/active.txt') THEN p:=p+1; ELSE RAISE EXCEPTION 'active unlimited upload refused'; END IF;
 PERFORM set_config('request.jwt.claims',json_build_object('sub',invited,'role','authenticated')::text,true); EXECUTE 'set local role authenticated';
 IF public.accept_invitation(token)=o THEN p:=p+1; ELSE RAISE EXCEPTION 'active invitation not accepted'; END IF;
 RAISE EXCEPTION 'PLAN_RESULT pass=% fail=%', p, 14-p;
END $$;
