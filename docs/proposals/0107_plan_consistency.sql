-- PROPOSED migration 0107: one plan rule for uploads, invitations and monthly credits.
-- Found in the A–Z test round (21 Dec 2026):
--  1. A paid organization could receive its monthly credits twice: once from the payment event
--     ('stripe:<event>') and once from the lazy monthly grant ('monthly:YYYY-MM').
--  2. Document uploads no longer checked whether the plan is active (ended trial / cancelled plan).
--  3. An invitation could be created on an ended trial although it can never be accepted.
-- No data is changed. Function grants are kept (CREATE OR REPLACE). Idempotent.

CREATE OR REPLACE FUNCTION public.ensure_monthly_credit_grant(_org uuid)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE sub public.subscriptions%ROWTYPE; credits int; granted int; period timestamptz := date_trunc('month',now()); refkey text; added int;
BEGIN
  IF NOT public.has_org_role(_org,'member') THEN RAISE EXCEPTION 'forbidden'; END IF;
  PERFORM 1 FROM public.organizations WHERE id=_org FOR UPDATE;
  SELECT * INTO sub FROM public.subscriptions WHERE org_id=_org;
  IF sub.org_id IS NULL OR sub.status <> 'active' OR sub.plan_key='trial' THEN RETURN 0; END IF;
  SELECT monthly_credits INTO credits FROM public.plans WHERE key=sub.plan_key;
  IF credits IS NULL OR credits<=0 THEN RETURN 0; END IF;
  -- Count every plan grant of this month (also the one a payment event already gave) and only top up to the plan amount.
  SELECT coalesce(sum(delta),0) INTO granted FROM public.credit_ledger
    WHERE org_id=_org AND reason='plan_grant' AND created_at >= period;
  IF granted >= credits THEN RETURN 0; END IF;
  refkey := 'monthly:' || to_char(period AT TIME ZONE 'UTC','YYYY-MM');
  INSERT INTO public.credit_ledger(org_id,delta,reason,ref,created_by) VALUES(_org,credits-granted,'plan_grant',refkey,auth.uid()) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS added=ROW_COUNT;
  IF added=1 THEN
    UPDATE public.subscriptions SET current_period_start=period WHERE org_id=_org;
    INSERT INTO public.audit_logs(org_id,actor_id,action,target_type,target_id,metadata)
      VALUES(_org,auth.uid(),'credits.monthly_granted','organization',_org::text,jsonb_build_object('period',refkey,'credits',credits-granted));
  END IF;
  RETURN CASE WHEN added=1 THEN credits-granted ELSE 0 END;
END $function$;

CREATE OR REPLACE FUNCTION public.document_upload_allowed(_path text)
 RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE o uuid; included boolean; lim int; files int;
BEGIN
  BEGIN o := split_part(_path, '/', 1)::uuid; EXCEPTION WHEN invalid_text_representation THEN RETURN false; END;
  IF NOT public.org_plan_active(o) THEN RETURN false; END IF;
  SELECT true, e.limit_value INTO included, lim FROM public.subscriptions s JOIN public.plan_entitlements e ON e.plan_key = s.plan_key
  WHERE s.org_id = o AND e.feature_key = 'documents';
  IF NOT coalesce(included, false) THEN RETURN false; END IF;
  IF lim IS NULL THEN RETURN true; END IF;
  SELECT count(*) INTO files FROM storage.objects WHERE bucket_id = 'documents' AND split_part(name, '/', 1) = o::text;
  RETURN files < lim;
END $function$;

CREATE OR REPLACE FUNCTION public.enforce_document_limit()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE included boolean; lim int; used int;
BEGIN
  PERFORM 1 FROM public.subscriptions WHERE org_id = NEW.org_id FOR UPDATE;
  IF NOT public.org_plan_active(NEW.org_id) THEN
    RAISE EXCEPTION 'plan_inactive' USING ERRCODE = '42501', HINT = 'The organization has no active plan';
  END IF;
  SELECT true, e.limit_value INTO included, lim FROM public.subscriptions s JOIN public.plan_entitlements e ON e.plan_key = s.plan_key
  WHERE s.org_id = NEW.org_id AND e.feature_key = 'documents';
  IF NOT coalesce(included, false) THEN RAISE EXCEPTION 'documents_not_included' USING ERRCODE = '42501', HINT = 'The current plan does not include documents'; END IF;
  IF lim IS NOT NULL THEN
    SELECT count(*) INTO used FROM public.documents WHERE org_id = NEW.org_id;
    IF used >= lim THEN RAISE EXCEPTION 'document_limit_reached' USING ERRCODE = '42501', HINT = format('The plan allows %s documents', lim); END IF;
  END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.create_invitation(_org uuid, _email text, _role org_role)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE normalized text := lower(trim(_email)); lim int; seats int; pending int; tok uuid; iid uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_org_role(_org,'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF _role IS NULL OR _role::text NOT IN ('admin','editor','member','viewer') THEN RAISE EXCEPTION 'invalid role'; END IF;
  IF length(normalized) > 254 OR normalized !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' THEN RAISE EXCEPTION 'invalid email'; END IF;
  PERFORM 1 FROM public.organizations WHERE id = _org FOR UPDATE;
  IF EXISTS(SELECT 1 FROM auth.users u JOIN public.organization_members m ON m.user_id=u.id AND m.org_id=_org WHERE lower(u.email)=normalized) THEN RAISE EXCEPTION 'This person is already a member'; END IF;
  IF EXISTS(SELECT 1 FROM public.invitations WHERE org_id=_org AND lower(email)=normalized AND accepted_at IS NULL AND expires_at>now()) THEN RAISE EXCEPTION 'A pending invitation already exists'; END IF;
  -- Same rule as accepting: an invitation on an ended trial or cancelled plan could never be accepted.
  IF NOT public.org_plan_active(_org) THEN RAISE EXCEPTION 'plan_inactive'; END IF;
  SELECT e.limit_value INTO lim FROM public.subscriptions s JOIN public.plan_entitlements e ON e.plan_key=s.plan_key WHERE s.org_id=_org AND e.feature_key='seats';
  IF NOT FOUND THEN RAISE EXCEPTION 'Seat entitlement not configured'; END IF;
  SELECT count(*) INTO seats FROM public.organization_members WHERE org_id=_org;
  SELECT count(*) INTO pending FROM public.invitations WHERE org_id=_org AND accepted_at IS NULL AND expires_at>now();
  IF lim IS NOT NULL AND seats+pending >= lim THEN RAISE EXCEPTION 'Your team seat limit has been reached'; END IF;
  INSERT INTO public.invitations(org_id,email,role,invited_by) VALUES(_org,normalized,_role,auth.uid()) RETURNING token,id INTO tok,iid;
  INSERT INTO public.audit_logs(org_id,actor_id,action,target_type,target_id,metadata) VALUES(_org,auth.uid(),'member.invited','invitation',iid::text,jsonb_build_object('role',_role));
  RETURN tok;
END $function$;
