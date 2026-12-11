-- Uses an approved staging growth plan whose strategy has a campaign-typed and a task-typed step.
DO $$
DECLARE camp_i public.growth_initiatives%ROWTYPE; task_i public.growth_initiatives%ROWTYPE; owner uuid; r jsonb; c public.campaigns%ROWTYPE; n int; strat uuid;
BEGIN
  SELECT i.* INTO camp_i FROM public.growth_initiatives i
    JOIN public.growth_plan_versions v ON v.id=i.plan_version_id AND v.status='approved'
    JOIN public.growth_strategies s ON s.id=v.strategy_id
    WHERE s.body->'actions'->i.sort_order->>'kind'='campaign' LIMIT 1;
  IF camp_i.id IS NULL THEN RAISE EXCEPTION 'FAIL no campaign-typed initiative on staging'; END IF;
  SELECT i.* INTO task_i FROM public.growth_initiatives i
    JOIN public.growth_plan_versions v ON v.id=i.plan_version_id AND v.status='approved'
    JOIN public.growth_strategies s ON s.id=v.strategy_id
    WHERE i.workspace_id=camp_i.workspace_id AND s.body->'actions'->i.sort_order->>'kind'='task' LIMIT 1;
  SELECT v.strategy_id INTO strat FROM public.growth_plan_versions v WHERE v.id=camp_i.plan_version_id;
  SELECT o.created_by INTO owner FROM public.organizations o WHERE o.id=camp_i.org_id;
  DELETE FROM public.campaigns WHERE initiative_id IN (camp_i.id, task_i.id);
  UPDATE public.growth_initiatives SET project_id=NULL, status='planned' WHERE id IN (camp_i.id, task_i.id);
  PERFORM set_config('request.jwt.claims', json_build_object('role','authenticated','sub',owner)::text, true);
  SET LOCAL ROLE authenticated;
  r := public.create_growth_initiative_work(camp_i.id);
  IF r->>'campaign_id' IS NULL THEN RAISE EXCEPTION 'FAIL campaign step made no campaign %', r; END IF;
  SELECT * INTO c FROM public.campaigns WHERE id=(r->>'campaign_id')::uuid;
  IF c.status<>'draft' OR c.initiative_id<>camp_i.id OR c.goal_id IS DISTINCT FROM camp_i.goal_id OR c.strategy_id<>strat OR c.workspace_id<>camp_i.workspace_id THEN
    RAISE EXCEPTION 'FAIL campaign links % % %', c.status, c.initiative_id, c.strategy_id; END IF;
  -- idempotent: a second call adds nothing
  r := public.create_growth_initiative_work(camp_i.id);
  SELECT count(*) INTO n FROM public.campaigns WHERE initiative_id=camp_i.id;
  IF n<>1 THEN RAISE EXCEPTION 'FAIL duplicate campaigns %', n; END IF;
  IF task_i.id IS NOT NULL THEN
    r := public.create_growth_initiative_work(task_i.id);
    IF r->>'campaign_id' IS NOT NULL THEN RAISE EXCEPTION 'FAIL task step made a campaign'; END IF;
  END IF;
  RESET ROLE;
  RAISE EXCEPTION '_RESULT pass=4 fail=0';
END $$;
