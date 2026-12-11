-- PROPOSED migration 0094: paid features need an active plan (deep security scan findings).
-- Uploads, document records and accepting an invitation are refused when the subscription is canceled,
-- past due, or a trial whose end date has passed. Idempotent; staging first, live only after approval.
CREATE OR REPLACE FUNCTION public.org_plan_active(_org uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.subscriptions s WHERE s.org_id = _org
    AND (s.status = 'active' OR (s.status = 'trialing' AND s.trial_ends_at > now())))
$$;
REVOKE ALL ON FUNCTION public.org_plan_active(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.org_plan_active(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.document_upload_allowed(_path text) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE o uuid; included boolean; lim int; files int;
BEGIN
  BEGIN o := split_part(_path, '/', 1)::uuid; EXCEPTION WHEN invalid_text_representation THEN RETURN false; END;
  SELECT true, e.limit_value INTO included, lim FROM public.subscriptions s JOIN public.plan_entitlements e ON e.plan_key = s.plan_key
  WHERE s.org_id = o AND public.org_plan_active(s.org_id) AND e.feature_key = 'documents';
  IF NOT coalesce(included, false) THEN RETURN false; END IF;
  IF lim IS NULL THEN RETURN true; END IF;
  -- Stored files (not only registered documents) count, so files without a document record cannot exceed the plan.
  SELECT count(*) INTO files FROM storage.objects WHERE bucket_id = 'documents' AND split_part(name, '/', 1) = o::text;
  RETURN files < lim;
END $$;

CREATE OR REPLACE FUNCTION public.enforce_document_limit() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE included boolean; lim int; used int;
BEGIN
  -- Lock the organization's subscription so concurrent uploads are counted one after another.
  PERFORM 1 FROM public.subscriptions WHERE org_id = NEW.org_id FOR UPDATE;
  SELECT true, e.limit_value INTO included, lim FROM public.subscriptions s JOIN public.plan_entitlements e ON e.plan_key = s.plan_key
  WHERE s.org_id = NEW.org_id AND public.org_plan_active(s.org_id) AND e.feature_key = 'documents';
  IF NOT coalesce(included, false) THEN RAISE EXCEPTION 'documents_not_included' USING ERRCODE = '42501', HINT = 'The current plan does not include documents'; END IF;
  IF lim IS NOT NULL THEN
    SELECT count(*) INTO used FROM public.documents WHERE org_id = NEW.org_id;
    IF used >= lim THEN RAISE EXCEPTION 'document_limit_reached' USING ERRCODE = '42501', HINT = format('The plan allows %s documents', lim); END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.accept_invitation(_token uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inv public.invitations; em text; confirmed timestamptz; lim int; seats int; already boolean;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT email,email_confirmed_at INTO em,confirmed FROM auth.users WHERE id=auth.uid();
  IF confirmed IS NULL THEN RAISE EXCEPTION 'Confirm your email before accepting this invitation'; END IF;
  SELECT * INTO inv FROM public.invitations WHERE token=_token FOR UPDATE;
  IF inv.id IS NULL OR inv.accepted_at IS NOT NULL OR inv.expires_at<=now() THEN RAISE EXCEPTION 'invitation invalid or expired'; END IF;
  IF lower(inv.email)<>lower(em) THEN RAISE EXCEPTION 'invitation is for a different email'; END IF;
  PERFORM 1 FROM public.organizations WHERE id=inv.org_id FOR UPDATE;
  SELECT EXISTS(SELECT 1 FROM public.organization_members WHERE org_id=inv.org_id AND user_id=auth.uid()) INTO already;
  IF NOT already THEN
    SELECT e.limit_value INTO lim FROM public.subscriptions s JOIN public.plan_entitlements e ON e.plan_key=s.plan_key WHERE s.org_id=inv.org_id AND public.org_plan_active(s.org_id) AND e.feature_key='seats';
    IF NOT FOUND THEN RAISE EXCEPTION 'Seat entitlement not configured'; END IF;
    SELECT count(*) INTO seats FROM public.organization_members WHERE org_id=inv.org_id;
    IF lim IS NOT NULL AND seats>=lim THEN RAISE EXCEPTION 'Your team seat limit has been reached'; END IF;
    INSERT INTO public.organization_members(org_id,user_id,role) VALUES(inv.org_id,auth.uid(),inv.role);
  END IF;
  UPDATE public.invitations SET accepted_at=now() WHERE id=inv.id;
  INSERT INTO public.audit_logs(org_id,actor_id,action,target_type,target_id,metadata) VALUES(inv.org_id,auth.uid(),'member.joined','invitation',inv.id::text,jsonb_build_object('role',inv.role,'existing_member',already));
  RETURN inv.org_id;
END $$;
