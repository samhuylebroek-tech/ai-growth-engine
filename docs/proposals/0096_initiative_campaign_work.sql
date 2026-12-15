-- PROPOSED migration 0096: campaign-typed growth-plan steps also become a linked draft campaign (staging via apply-proposal.ts; production needs separate approval).
CREATE OR REPLACE FUNCTION public.create_growth_initiative_work(_initiative uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  initiative_row public.growth_initiatives%ROWTYPE;
  plan_row public.growth_plan_versions%ROWTYPE;
  strategy_row public.growth_strategies%ROWTYPE;
  operation_row public.growth_initiative_operations%ROWTYPE;
  project_uuid uuid;
  task_uuid uuid;
  campaign_uuid uuid;
  action_row jsonb;
  actions jsonb;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO initiative_row FROM public.growth_initiatives WHERE id = _initiative FOR UPDATE;
  IF NOT FOUND OR NOT public.has_workspace_role(initiative_row.workspace_id, 'member') THEN
    RAISE EXCEPTION 'Initiative unavailable';
  END IF;
  IF initiative_row.project_id IS NOT NULL THEN
    RETURN jsonb_build_object('initiative_id', initiative_row.id, 'project_id', initiative_row.project_id, 'status', initiative_row.status);
  END IF;
  IF initiative_row.status IN ('completed','cancelled') THEN
    RAISE EXCEPTION 'Completed or cancelled initiatives cannot create new work';
  END IF;
  SELECT * INTO plan_row FROM public.growth_plan_versions WHERE id = initiative_row.plan_version_id FOR UPDATE;
  IF NOT FOUND OR plan_row.status <> 'approved' THEN
    RAISE EXCEPTION 'Only initiatives in an approved Growth Plan can become work';
  END IF;
  SELECT * INTO strategy_row FROM public.growth_strategies WHERE id = plan_row.strategy_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Source strategy action is unavailable'; END IF;
  actions := strategy_row.body->'actions';
  IF jsonb_typeof(actions) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Source strategy actions are invalid';
  END IF;
  IF jsonb_array_length(actions) <= initiative_row.sort_order THEN
    RAISE EXCEPTION 'Source strategy action is unavailable';
  END IF;
  SELECT * INTO operation_row
  FROM public.growth_initiative_operations
  WHERE initiative_id = initiative_row.id
    AND org_id = initiative_row.org_id
    AND workspace_id = initiative_row.workspace_id;
  INSERT INTO public.projects(org_id, workspace_id, title, description, objective, category, goal_id, owner_id, created_by)
  VALUES (initiative_row.org_id, initiative_row.workspace_id, left(initiative_row.title,200),
    left(initiative_row.detail,4000), left(initiative_row.title,1000), 'growth', initiative_row.goal_id, operation_row.owner_id, auth.uid())
  RETURNING id INTO project_uuid;
  INSERT INTO public.tasks(org_id, workspace_id, project_id, title, description, due_date, priority, owner_id, labels, created_by)
  VALUES (initiative_row.org_id, initiative_row.workspace_id, project_uuid, left(initiative_row.title,200),
    left(initiative_row.detail,800), coalesce(operation_row.due_date, current_date + (greatest(1,initiative_row.target_week)*7)),
    CASE WHEN initiative_row.effort='high' THEN 'high' WHEN initiative_row.effort='low' THEN 'low' ELSE 'medium' END,
    operation_row.owner_id,
    CASE WHEN initiative_row.channel<>'' THEN ARRAY['growth-plan',left(initiative_row.channel,40)] ELSE ARRAY['growth-plan'] END,
    auth.uid()) RETURNING id INTO task_uuid;
  -- 0096: a step the strategy typed as a campaign also becomes a draft campaign linked to the
  -- same goal, strategy and initiative, so the plan, Campaigns and approvals stay one chain.
  -- Draft only: nothing is published, scheduled or spent without the existing approvals.
  action_row := actions->initiative_row.sort_order;
  IF action_row->>'kind' = 'campaign' THEN
    INSERT INTO public.campaigns(org_id, workspace_id, title, description, objective, status, priority, category,
      goal_id, strategy_id, initiative_id, hypothesis, owner_id, created_by)
    VALUES (initiative_row.org_id, initiative_row.workspace_id, left(initiative_row.title,200),
      left(initiative_row.detail,4000), left(initiative_row.title,1000), 'draft',
      CASE WHEN initiative_row.effort='high' THEN 'high' WHEN initiative_row.effort='low' THEN 'low' ELSE 'medium' END,
      CASE action_row->>'specialist'
        WHEN 'seo' THEN 'seo' WHEN 'content' THEN 'content' WHEN 'social' THEN 'social'
        WHEN 'ads' THEN 'advertising' WHEN 'paid_ads' THEN 'advertising' WHEN 'email' THEN 'email'
        WHEN 'crm' THEN 'sales' WHEN 'sales' THEN 'sales' ELSE 'marketing' END,
      initiative_row.goal_id, strategy_row.id, initiative_row.id, left(initiative_row.detail,1000),
      operation_row.owner_id, auth.uid())
    RETURNING id INTO campaign_uuid;
  END IF;
  UPDATE public.growth_initiatives SET project_id=project_uuid,status='in_progress' WHERE id=initiative_row.id;
  RETURN jsonb_build_object('initiative_id',initiative_row.id,'project_id',project_uuid,'task_id',task_uuid,'campaign_id',campaign_uuid,'status','created');
END;
$function$;

-- Backfill: campaign-typed steps already turned into work before 0096 get their draft campaign once,
-- recorded as created by whoever turned the step into work (execution guards check the author).
DO $$
DECLARE x record; prev text := current_setting('request.jwt.claims', true);
BEGIN
  FOR x IN
    SELECT i.org_id, i.workspace_id, i.title, i.detail, i.effort, i.goal_id, i.id AS initiative_id, s.id AS strategy_id,
      s.body->'actions'->i.sort_order->>'specialist' AS specialist, p.owner_id, p.created_by
    FROM public.growth_initiatives i
    JOIN public.growth_plan_versions v ON v.id=i.plan_version_id AND v.status='approved'
    JOIN public.growth_strategies s ON s.id=v.strategy_id
    JOIN public.projects p ON p.id=i.project_id
    WHERE s.body->'actions'->i.sort_order->>'kind'='campaign'
      AND i.status NOT IN ('completed','cancelled')
      AND NOT EXISTS (SELECT 1 FROM public.campaigns c WHERE c.initiative_id=i.id)
  LOOP
    PERFORM set_config('request.jwt.claims', json_build_object('role','authenticated','sub',x.created_by)::text, true);
    INSERT INTO public.campaigns(org_id, workspace_id, title, description, objective, status, priority, category,
      goal_id, strategy_id, initiative_id, hypothesis, owner_id, created_by)
    VALUES (x.org_id, x.workspace_id, left(x.title,200), left(x.detail,4000), left(x.title,1000), 'draft',
      CASE WHEN x.effort='high' THEN 'high' WHEN x.effort='low' THEN 'low' ELSE 'medium' END,
      CASE x.specialist WHEN 'seo' THEN 'seo' WHEN 'content' THEN 'content' WHEN 'social' THEN 'social'
        WHEN 'ads' THEN 'advertising' WHEN 'paid_ads' THEN 'advertising' WHEN 'email' THEN 'email'
        WHEN 'crm' THEN 'sales' WHEN 'sales' THEN 'sales' ELSE 'marketing' END,
      x.goal_id, x.strategy_id, x.initiative_id, left(x.detail,1000), x.owner_id, x.created_by);
  END LOOP;
  PERFORM set_config('request.jwt.claims', coalesce(prev,''), true);
END $$;
