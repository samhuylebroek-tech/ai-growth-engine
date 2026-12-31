-- Self-rolls back. A deliberate exception carries the result; no test rows remain.
-- Owner rule (31 Dec 2026): switching from the free trial to a paid plan adds the plan's monthly credits on top.
do $$
declare u uuid:=gen_random_uuid(); o uuid; o2 uuid; bal int; p int:=0;
begin
 insert into auth.users(id,email,aud,role,instance_id) values(u,'upgrade@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000');
 perform set_config('request.jwt.claims',json_build_object('sub',u,'role','authenticated')::text,true);
 execute 'set local role authenticated';
 o:=public.create_organization('Upgrade used up','Upgrade A'); o2:=public.create_organization('Upgrade half used','Upgrade B');
 execute 'reset role';
 -- Trial fully used in A, half used in B.
 insert into public.credit_ledger(org_id,delta,reason,ref) values(o,-200,'usage','test:all'),(o2,-100,'usage','test:half');
 perform set_config('request.jwt.claims','{"role":"service_role"}',true);
 perform public.apply_stripe_subscription('evt_up1','sandbox','customer.subscription.created',now(),o,'essential','monthly','active','cus_up1','sub_up1',now(),now()+interval '1 month',null,false);
 select coalesce(sum(delta),0) into bal from public.credit_ledger where org_id=o;
 if bal=75 then p:=p+1; else raise exception 'used-up trial then Essential gives %, expected 75',bal; end if;
 perform public.apply_stripe_subscription('evt_up2','sandbox','customer.subscription.created',now(),o2,'essential','monthly','active','cus_up2','sub_up2',now(),now()+interval '1 month',null,false);
 select coalesce(sum(delta),0) into bal from public.credit_ledger where org_id=o2;
 if bal=175 then p:=p+1; else raise exception 'half-used trial then Essential gives %, expected 175',bal; end if;
 -- The same payment event twice counts once.
 if public.apply_stripe_subscription('evt_up1','sandbox','customer.subscription.created',now(),o,'essential','monthly','active','cus_up1','sub_up1',now(),now()+interval '1 month',null,false)='duplicate'
    and (select coalesce(sum(delta),0) from public.credit_ledger where org_id=o)=75 then p:=p+1; else raise exception 'duplicate event granted again'; end if;
 -- A second event for the same plan in the same month adds nothing.
 perform public.apply_stripe_subscription('evt_up3','sandbox','customer.subscription.updated',now()+interval '1 second',o,'essential','monthly','active','cus_up1','sub_up1',now(),now()+interval '1 month',null,false);
 if (select coalesce(sum(delta),0) from public.credit_ledger where org_id=o)=75 then p:=p+1; else raise exception 'second event granted again'; end if;
 -- The lazy monthly grant adds nothing after the payment grant.
 perform set_config('request.jwt.claims',json_build_object('sub',u,'role','authenticated')::text,true);
 execute 'set local role authenticated';
 if public.ensure_monthly_credit_grant(o)=0 then p:=p+1; else raise exception 'monthly grant doubled the payment grant'; end if;
 execute 'reset role';
 -- Switching to Growth in the same month tops up to 250, not 250 on top.
 perform set_config('request.jwt.claims','{"role":"service_role"}',true);
 perform public.apply_stripe_subscription('evt_up4','sandbox','customer.subscription.updated',now()+interval '2 second',o,'growth','monthly','active','cus_up1','sub_up1',now(),now()+interval '1 month',null,false);
 if (select coalesce(sum(delta),0) from public.credit_ledger where org_id=o)=250 then p:=p+1; else raise exception 'plan switch did not top up to 250'; end if;
 -- Without a payment event, the lazy grant alone gives the full plan amount on top of the trial.
 update public.subscriptions set status='active',plan_key='essential' where org_id=o2; delete from public.credit_ledger where org_id=o2 and ref like 'stripe:%';
 perform set_config('request.jwt.claims',json_build_object('sub',u,'role','authenticated')::text,true);
 execute 'set local role authenticated';
 if public.ensure_monthly_credit_grant(o2)=75 then p:=p+1; else raise exception 'lazy grant ignored the rule'; end if;
 if public.ensure_monthly_credit_grant(o2)=0 then p:=p+1; else raise exception 'lazy grant repeated'; end if;
 execute 'reset role'; raise exception 'UPGRADE_RESULT pass=% fail=0',p;
end $$;
