-- Self-rolls back. A deliberate exception carries the result; no test rows remain.
do $$
declare u uuid:=gen_random_uuid(); o uuid; credits int; b0 int; r text; n int; p int:=0;
begin
 insert into auth.users(id,email,aud,role,instance_id) values(u,'reversal@test.local','authenticated','authenticated','00000000-0000-0000-0000-000000000000');
 perform set_config('request.jwt.claims',json_build_object('sub',u,'role','authenticated')::text,true);
 execute 'set local role authenticated'; o:=public.create_organization('Reversal verification','Reversal');
 -- 1. A signed-in customer cannot call it.
 begin perform public.apply_stripe_payment_reversal('evt_r0','sandbox','charge.refunded','cus_rev','ch_1',1900,1900); raise exception 'customer accepted';
 exception when insufficient_privilege then p:=p+1; end;
 execute 'reset role';
 perform set_config('request.jwt.claims','{"role":"service_role"}',true);
 select monthly_credits into credits from public.plans where key='essential';
 -- 2. Unknown customer: nothing happens.
 if public.apply_stripe_payment_reversal('evt_r1','sandbox','charge.refunded','cus_rev','ch_1',1900,1900)='unknown_customer' then p:=p+1; else raise exception 'unknown customer handled'; end if;
 perform public.apply_stripe_subscription('evt_s1','sandbox','customer.subscription.created',now(),o,'essential','monthly','active','cus_rev','sub_rev',now(),now()+interval '1 month',null,false);
 b0:=(select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o);
 -- 2b. A plan whose payment added no credits (trial credits were higher) loses nothing.
 if public.apply_stripe_payment_reversal('evt_r1b','sandbox','charge.refunded','cus_rev','ch_0',1900,1900)='nothing_to_remove' and (select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o)=b0 then p:=p+1; else raise exception 'trial credits removed'; end if;
 perform public.apply_stripe_subscription('evt_s1b','sandbox','customer.subscription.updated',now()+interval '1 millisecond',o,'growth','monthly','active','cus_rev','sub_rev',now(),now()+interval '1 month',null,false);
 select coalesce(sum(delta),0)::int into credits from public.credit_ledger where org_id=o and reason='plan_grant' and ref like 'stripe:%';
 if credits>0 then p:=p+1; else raise exception 'fixture: payment added no credits'; end if;
 b0:=(select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o);
 -- 3. Other environment does not match.
 if public.apply_stripe_payment_reversal('evt_r2','live','charge.refunded','cus_rev','ch_1',1900,1900)='unknown_customer' then p:=p+1; else raise exception 'environment crossed'; end if;
 -- 4. Partial refund (about a third) removes that share.
 r:=public.apply_stripe_payment_reversal('evt_r3','sandbox','charge.refunded','cus_rev','ch_1',1900,633);
 if r='applied' and (select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o)=b0-ceil(credits*633.0/1900)::int then p:=p+1; else raise exception 'partial wrong % %',r,(select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o); end if;
 -- 5. The same event again changes nothing.
 if public.apply_stripe_payment_reversal('evt_r3','sandbox','charge.refunded','cus_rev','ch_1',1900,633)='duplicate' and (select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o)=b0-ceil(credits*633.0/1900)::int then p:=p+1; else raise exception 'duplicate applied'; end if;
 -- 6. Full refund of the same charge removes only the rest.
 perform public.apply_stripe_payment_reversal('evt_r4','sandbox','charge.refunded','cus_rev','ch_1',1900,1900);
 if (select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o)=b0-credits then p:=p+1; else raise exception 'full wrong %',(select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o); end if;
 -- 7. A dispute on the already refunded charge removes nothing more.
 if public.apply_stripe_payment_reversal('evt_r5','sandbox','charge.dispute.created','cus_rev','ch_1',1900,3800)='nothing_to_remove' and (select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o)=b0-credits then p:=p+1; else raise exception 'double removal'; end if;
 -- 8. A later subscription event does not hand the credits back this month.
 perform public.apply_stripe_subscription('evt_s2','sandbox','customer.subscription.updated',now()+interval '1 second',o,'growth','monthly','active','cus_rev','sub_rev',now(),now()+interval '1 month',null,false);
 if (select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o)=b0-credits then p:=p+1; else raise exception 'credits re-granted'; end if;
 -- 9. The balance never goes below zero.
 insert into public.credit_ledger(org_id,delta,reason,ref) values(o,-((select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o)-10),'usage','test:spend');
 perform public.apply_stripe_payment_reversal('evt_r6','sandbox','charge.refunded','cus_rev','ch_2',1900,1900);
 if (select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o)=0 then p:=p+1; else raise exception 'below zero or not removed %',(select coalesce(sum(delta),0)::int from public.credit_ledger where org_id=o); end if;
 -- 10. Each reversal is in the change log.
 select count(*) into n from public.audit_logs where org_id=o and action='billing.payment_reversed';
 if n=5 then p:=p+1; else raise exception 'log count %',n; end if;
 -- 11. Invalid amounts are refused.
 begin perform public.apply_stripe_payment_reversal('evt_r7','sandbox','charge.refunded','cus_rev','ch_3',0,10); raise exception 'zero amount accepted';
 exception when others then if sqlerrm='invalid billing input' then p:=p+1; else raise; end if; end;
 -- 12. Only the payment callback's role may run it.
 if not has_function_privilege('authenticated','public.apply_stripe_payment_reversal(text,text,text,text,text,bigint,bigint)','execute')
    and not has_function_privilege('anon','public.apply_stripe_payment_reversal(text,text,text,text,text,bigint,bigint)','execute')
    and has_function_privilege('service_role','public.apply_stripe_payment_reversal(text,text,text,text,text,bigint,bigint)','execute') then p:=p+1; else raise exception 'grants wrong'; end if;
 raise exception 'REVERSAL_RESULT pass=% fail=0',p;
end $$;
