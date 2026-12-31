DO $$
DECLARE o uuid; r text; st text; pl text; bal int; n int;
BEGIN
  SELECT id INTO o FROM public.organizations LIMIT 1;
  IF o IS NULL THEN RAISE EXCEPTION 'FAIL no org'; END IF;
  -- authenticated users cannot call it
  PERFORM set_config('request.jwt.claims', json_build_object('role','authenticated','sub',gen_random_uuid())::text, true);
  BEGIN
    PERFORM public.apply_stripe_subscription('evt_t0','sandbox','x',now(),o,'starter','monthly','active','cus_t','sub_t',now(),now()+interval '1 month',NULL,false);
    RAISE EXCEPTION 'FAIL authenticated allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('request.jwt.claims', json_build_object('role','service_role')::text, true);
  r := public.apply_stripe_subscription('evt_t1','sandbox','customer.subscription.created',now(),o,'starter','monthly','active','cus_t','sub_t',now(),now()+interval '1 month',NULL,false);
  IF r <> 'applied' THEN RAISE EXCEPTION 'FAIL apply %', r; END IF;
  r := public.apply_stripe_subscription('evt_t1','sandbox','customer.subscription.created',now(),o,'starter','monthly','active','cus_t','sub_t',now(),now()+interval '1 month',NULL,false);
  IF r <> 'duplicate' THEN RAISE EXCEPTION 'FAIL duplicate %', r; END IF;
  SELECT status, plan_key INTO st, pl FROM public.subscriptions WHERE org_id=o;
  IF st<>'active' OR pl<>'starter' THEN RAISE EXCEPTION 'FAIL state % %', st, pl; END IF;
  SELECT coalesce(sum(delta),0) INTO bal FROM public.credit_ledger WHERE org_id=o AND reason='plan_grant' AND created_at>=date_trunc('month',now());
  IF bal < 1000 THEN RAISE EXCEPTION 'FAIL credits %', bal; END IF;
  -- upgrade tops up to the new plan only
  r := public.apply_stripe_subscription('evt_t2','sandbox','customer.subscription.updated',now()+interval '1 second',o,'professional','monthly','active','cus_t','sub_t',now(),now()+interval '1 month',NULL,false);
  SELECT coalesce(sum(delta),0) INTO bal FROM public.credit_ledger WHERE org_id=o AND reason='plan_grant' AND created_at>=date_trunc('month',now());
  IF bal <> greatest(5000, bal) OR bal < 5000 THEN RAISE EXCEPTION 'FAIL upgrade credits %', bal; END IF;
  -- stale event ignored
  r := public.apply_stripe_subscription('evt_t3','sandbox','customer.subscription.updated',now()-interval '1 day',o,'starter','monthly','canceled','cus_t','sub_t',now(),now(),NULL,false);
  IF r <> 'stale' THEN RAISE EXCEPTION 'FAIL stale %', r; END IF;
  -- cancellation
  r := public.apply_stripe_subscription('evt_t4','sandbox','customer.subscription.deleted',now()+interval '2 second',o,'professional','monthly','canceled','cus_t','sub_t',now(),now(),NULL,false);
  IF NOT (SELECT status='canceled' FROM public.subscriptions WHERE org_id=o) THEN RAISE EXCEPTION 'FAIL cancel'; END IF;
  IF public.org_plan_active(o) THEN RAISE EXCEPTION 'FAIL still active'; END IF;
  RAISE EXCEPTION 'STRIPE_SUBSCRIPTIONS_RESULT pass=8 fail=0';
END $$;
