-- Existing confirmed QA identities only. No account writes or email delivery; all effects roll back.
DO $$
DECLARE owner_id uuid; invited_id uuid; wrong_id uuid; extra_id uuid;
 invited_email text; extra_email text; o uuid; tok uuid; tok2 uuid; n int; p int:=0;
BEGIN
 SELECT id INTO owner_id FROM auth.users WHERE raw_app_meta_data->>'staging_test_user'='true' AND email_confirmed_at IS NOT NULL ORDER BY id LIMIT 1;
 SELECT id,email INTO invited_id,invited_email FROM auth.users WHERE raw_app_meta_data->>'staging_test_user'='true' AND email_confirmed_at IS NOT NULL AND id<>owner_id ORDER BY id LIMIT 1;
 SELECT id INTO wrong_id FROM auth.users WHERE raw_app_meta_data->>'staging_test_user'='true' AND email_confirmed_at IS NOT NULL AND id NOT IN(owner_id,invited_id) ORDER BY id LIMIT 1;
 SELECT id,email INTO extra_id,extra_email FROM auth.users WHERE raw_app_meta_data->>'staging_test_user'='true' AND email_confirmed_at IS NOT NULL AND id NOT IN(owner_id,invited_id,wrong_id) ORDER BY id LIMIT 1;
 IF extra_id IS NULL THEN RAISE EXCEPTION 'Four confirmed QA identities required'; END IF;
 PERFORM set_config('request.jwt.claims',json_build_object('sub',owner_id,'role','authenticated')::text,true); EXECUTE 'set local role authenticated';
 o:=public.create_organization('Phase 6 QA invitation rollback','Invitation test');
 tok:=public.create_invitation(o,' '||upper(invited_email)||' ','member'); p:=p+1;
 BEGIN PERFORM public.create_invitation(o,invited_email,'viewer'); RAISE EXCEPTION 'duplicate invite accepted'; EXCEPTION WHEN OTHERS THEN IF sqlerrm='A pending invitation already exists' THEN p:=p+1; ELSE RAISE; END IF; END;
 BEGIN PERFORM public.create_invitation(o,extra_email,'owner'); RAISE EXCEPTION 'owner invite accepted'; EXCEPTION WHEN OTHERS THEN IF sqlerrm='invalid role' THEN p:=p+1; ELSE RAISE; END IF; END;
 PERFORM set_config('request.jwt.claims',json_build_object('sub',wrong_id,'role','authenticated')::text,true);
 BEGIN PERFORM public.accept_invitation(tok); RAISE EXCEPTION 'wrong identity accepted'; EXCEPTION WHEN OTHERS THEN IF sqlerrm='invitation is for a different email' THEN p:=p+1; ELSE RAISE; END IF; END;
 PERFORM set_config('request.jwt.claims',json_build_object('sub',invited_id,'role','authenticated')::text,true);
 IF public.accept_invitation(tok)=o THEN p:=p+1; ELSE RAISE EXCEPTION 'acceptance failed'; END IF;
 SELECT count(*) INTO n FROM public.organization_members WHERE org_id=o AND user_id=invited_id AND role='member'; IF n=1 THEN p:=p+1; ELSE RAISE EXCEPTION 'membership mismatch'; END IF;
 SELECT count(*) INTO n FROM public.workspace_members wm JOIN public.workspaces w ON w.id=wm.workspace_id WHERE w.org_id=o AND wm.user_id=invited_id; IF n=0 THEN p:=p+1; ELSE RAISE EXCEPTION 'implicit workspace access'; END IF;
 BEGIN PERFORM public.accept_invitation(tok); RAISE EXCEPTION 'reused invite accepted'; EXCEPTION WHEN OTHERS THEN IF sqlerrm='invitation invalid or expired' THEN p:=p+1; ELSE RAISE; END IF; END;
 EXECUTE 'reset role'; PERFORM set_config('request.jwt.claims',json_build_object('sub',owner_id,'role','authenticated')::text,true); EXECUTE 'set local role authenticated';
 BEGIN PERFORM public.create_invitation(o,extra_email,'member'); RAISE EXCEPTION 'seat limit bypassed'; EXCEPTION WHEN OTHERS THEN IF sqlerrm='Your team seat limit has been reached' THEN p:=p+1; ELSE RAISE; END IF; END;
 EXECUTE 'reset role'; DELETE FROM public.organization_members WHERE org_id=o AND user_id=invited_id;
 EXECUTE 'set local role authenticated'; tok2:=public.create_invitation(o,extra_email,'viewer');
 EXECUTE 'reset role'; INSERT INTO public.organization_members(org_id,user_id,role) VALUES(o,invited_id,'member');
 PERFORM set_config('request.jwt.claims',json_build_object('sub',extra_id,'role','authenticated')::text,true); EXECUTE 'set local role authenticated';
 BEGIN PERFORM public.accept_invitation(tok2); RAISE EXCEPTION 'acceptance seat limit bypassed'; EXCEPTION WHEN OTHERS THEN IF sqlerrm='Your team seat limit has been reached' THEN p:=p+1; ELSE RAISE; END IF; END;
 EXECUTE 'reset role'; RAISE EXCEPTION 'PHASE6_INVITATION_RESULT pass=% fail=0 (confirmed accounts only; no auth or mail changes)',p;
END $$;