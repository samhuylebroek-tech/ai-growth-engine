-- Assertions for docs/proposals/0111 (rolled back): members cannot record or finalize experiment results,
-- cannot make a goal primary, and cannot forge change-log lines. No account is created or changed.
do $$
declare
  owner uuid; member uuid; o uuid; w uuid; n int; pass int := 0; fail int := 0; failures text := '';
begin
  select id into owner from auth.users where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null order by id limit 1;
  select id into member from auth.users where raw_app_meta_data->>'staging_test_user'='true' and email_confirmed_at is not null and id <> owner order by id limit 1;
  if owner is null or member is null then raise exception 'two marked QA identities are needed'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',owner,'role','authenticated')::text, true);
  execute 'set local role authenticated';
  o := public.create_organization('Integrity test','Bakery');
  select id into w from public.workspaces where org_id=o;
  execute 'reset role';
  insert into public.organization_members(org_id,user_id,role) values (o, member, 'member');
  insert into public.workspace_members(workspace_id,user_id,role) values (w, member, 'member');

  -- Owner (editor or higher) passes the evidence check and may set a primary goal.
  perform set_config('request.jwt.claims', json_build_object('sub',owner,'role','authenticated')::text, true);
  begin perform public.require_evidence_editor(w); pass := pass+1;
  exception when others then fail := fail+1; failures := failures||' owner-evidence:'||sqlerrm; end;
  begin insert into public.growth_goals(org_id,workspace_id,title,priority) values (o,w,'Owner goal','primary'); pass := pass+1;
  exception when others then fail := fail+1; failures := failures||' owner-goal:'||sqlerrm; end;
  begin perform public.log_audit(o,'policy.changed','policy','x','{"a":1}'::jsonb); pass := pass+1;
  exception when others then fail := fail+1; failures := failures||' owner-log:'||sqlerrm; end;
  select count(*) into n from public.audit_logs where org_id=o and action='policy.changed' and metadata->>'reported_by_app'='true';
  if n = 1 then pass := pass+1; else fail := fail+1; failures := failures||' log-mark'; end if;
  -- Even an owner cannot write a credit or billing line through the app.
  begin perform public.log_audit(o,'credits.adjusted','organization',o::text,'{"amount":100000}'::jsonb);
    fail := fail+1; failures := failures||' owner-forged-credits';
  exception when insufficient_privilege then pass := pass+1; end;
  begin perform public.log_audit(null,'policy.changed','x','x','{}'::jsonb);
    fail := fail+1; failures := failures||' null-org';
  exception when insufficient_privilege then pass := pass+1; end;

  -- A plain member is refused everywhere.
  update public.growth_goals set priority='secondary' where workspace_id=w;
  perform set_config('request.jwt.claims', json_build_object('sub',member,'role','authenticated')::text, true);
  begin perform public.require_evidence_editor(w); fail := fail+1; failures := failures||' member-evidence';
  exception when insufficient_privilege then pass := pass+1; end;
  begin insert into public.growth_goals(org_id,workspace_id,title,priority) values (o,w,'Member goal','primary');
    fail := fail+1; failures := failures||' member-first-primary';
  exception when insufficient_privilege then pass := pass+1; end;
  begin perform public.log_audit(o,'policy.changed','policy','x','{}'::jsonb); fail := fail+1; failures := failures||' member-log';
  exception when insufficient_privilege then pass := pass+1; end;

  if (select count(*) from pg_trigger where tgname in ('experiment_observations_editor','growth_experiments_result_editor') and not tgisinternal) = 2
    then pass := pass+1; else fail := fail+1; failures := failures||' triggers'; end if;
  if not has_function_privilege('anon','public.log_audit(uuid,text,text,text,jsonb)','execute')
    then pass := pass+1; else fail := fail+1; failures := failures||' anon-log'; end if;
  raise exception 'INTEGRITY_RESULT pass=% fail=% failures=[%]', pass, fail, failures;
end $$;
