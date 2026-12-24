-- PROPOSED migration 0114: public enquiry forms are available only while their organization is active.
-- The form read, session opening and submission all check the same organization status. A session opened
-- before suspension therefore cannot submit during suspension. Existing grants and all other rules stay unchanged.
CREATE OR REPLACE FUNCTION public.public_lead_form(_key text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT jsonb_build_object('key',f.form_key,'businessName',f.business_name,'privacyUrl',f.privacy_url,'copy',f.copy)
 FROM public.lead_forms f
 JOIN public.organizations o ON o.id=f.org_id AND o.status='active'
 WHERE f.form_key=_key AND f.active AND length(_key) BETWEEN 8 AND 64;
$$;

CREATE OR REPLACE FUNCTION public.open_lead_session(_key text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE f public.lead_forms; sid uuid;
BEGIN
 SELECT lf.* INTO f FROM public.lead_forms lf
 JOIN public.organizations o ON o.id=lf.org_id AND o.status='active'
 WHERE lf.form_key=_key AND lf.active FOR UPDATE;
 IF f.id IS NULL THEN RAISE EXCEPTION 'lead_unavailable'; END IF;
 IF (SELECT count(*) FROM public.lead_sessions WHERE form_id=f.id AND created_at>clock_timestamp()-interval '1 hour')>=f.hourly_limit THEN RAISE EXCEPTION 'lead_limited'; END IF;
 INSERT INTO public.lead_sessions(form_id) VALUES(f.id) RETURNING id INTO sid;
 RETURN sid;
END $$;

CREATE OR REPLACE FUNCTION public.submit_public_lead(_input jsonb) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE f public.lead_forms; s public.lead_sessions; c public.crm_contacts; existing public.lead_submissions;
 email_normal text; cid uuid; sid uuid; rid uuid; n timestamptz:=clock_timestamp(); day date; l text; fingerprint text;
BEGIN
 FOREACH l IN ARRAY ARRAY['formKey','name','email','locale','consentText','privacyUrl','sessionId','requestId'] LOOP
  IF jsonb_typeof(_input->l) IS DISTINCT FROM 'string' THEN RAISE EXCEPTION 'lead_invalid'; END IF;
 END LOOP;
 IF jsonb_typeof(_input) IS DISTINCT FROM 'object' OR octet_length(_input::text)>16000
 OR _input->'consent' IS DISTINCT FROM 'true'::jsonb OR coalesce(_input->>'website','')<>''
 OR length(trim(coalesce(_input->>'name',''))) NOT BETWEEN 1 AND 120
 OR length(coalesce(_input->>'phone',''))>40 OR length(coalesce(_input->>'message',''))>2000
 OR coalesce(_input->>'locale','') NOT IN ('en','nl','fr')
 OR jsonb_typeof(_input->'attribution') IS DISTINCT FROM 'object'
 THEN RAISE EXCEPTION 'lead_invalid'; END IF;
 FOREACH l IN ARRAY ARRAY['source','medium','campaign'] LOOP
  IF jsonb_typeof(_input->'attribution'->l) IS DISTINCT FROM 'string' OR length(_input->'attribution'->>l)>120 THEN RAISE EXCEPTION 'lead_invalid'; END IF;
 END LOOP;
 email_normal:=lower(trim(coalesce(_input->>'email','')));
 IF length(email_normal)>255 OR email_normal !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN RAISE EXCEPTION 'lead_invalid'; END IF;
 rid:=(_input->>'requestId')::uuid;
 IF rid IS NULL THEN RAISE EXCEPTION 'lead_invalid'; END IF;
 SELECT lf.* INTO f FROM public.lead_forms lf
 JOIN public.organizations o ON o.id=lf.org_id AND o.status='active'
 WHERE lf.form_key=_input->>'formKey' AND lf.active FOR UPDATE;
 IF f.id IS NULL THEN RAISE EXCEPTION 'lead_unavailable'; END IF;
 day:=(n AT TIME ZONE 'UTC')::date;
 fingerprint:=encode(sha256(convert_to((_input - 'sessionId' - 'requestId')::text,'UTF8')),'hex');
 SELECT * INTO existing FROM public.lead_submissions WHERE form_id=f.id AND request_id=rid;
 IF existing.id IS NOT NULL THEN
  IF existing.payload_hash<>fingerprint THEN RAISE EXCEPTION 'lead_invalid'; END IF;
  RETURN true;
 END IF;
 IF _input->>'consentText' IS DISTINCT FROM f.copy->(_input->>'locale')->>'consent'
 OR _input->>'privacyUrl' IS DISTINCT FROM f.privacy_url THEN RAISE EXCEPTION 'lead_expired'; END IF;
 SELECT * INTO s FROM public.lead_sessions WHERE id=(_input->>'sessionId')::uuid AND form_id=f.id FOR UPDATE;
 IF s.id IS NULL OR s.used_at IS NOT NULL OR n<s.created_at+interval '3 seconds' OR n>s.created_at+interval '2 hours' THEN RAISE EXCEPTION 'lead_expired'; END IF;
 -- One accepted request per normalized email/form/UTC day. No existence disclosure in the result.
 IF EXISTS(SELECT 1 FROM public.lead_submissions WHERE form_id=f.id AND email=email_normal AND submission_day=day) THEN
  UPDATE public.lead_sessions SET used_at=n WHERE id=s.id; RETURN true;
 END IF;
 IF (SELECT count(*) FROM public.lead_submissions WHERE form_id=f.id AND submission_day=day)>=f.daily_limit THEN RAISE EXCEPTION 'lead_limited'; END IF;
 -- Serialize CRM dedupe across ALL forms for this business, not just this form.
 PERFORM pg_advisory_xact_lock(hashtextextended('lead-contact:'||f.workspace_id::text||':'||email_normal,0));
 IF (SELECT count(*) FROM public.crm_contacts WHERE org_id=f.org_id AND workspace_id=f.workspace_id AND lower(trim(email))=email_normal)>1 THEN RAISE EXCEPTION 'lead_unavailable'; END IF;
 SELECT * INTO c FROM public.crm_contacts WHERE org_id=f.org_id AND workspace_id=f.workspace_id AND lower(trim(email))=email_normal FOR UPDATE;
 IF c.id IS NOT NULL AND c.status<>'active' THEN RAISE EXCEPTION 'lead_unavailable'; END IF;
 IF c.id IS NULL THEN
  INSERT INTO public.crm_contacts(org_id,workspace_id,name,email,phone,source,created_by)
  VALUES(f.org_id,f.workspace_id,trim(_input->>'name'),email_normal,coalesce(_input->>'phone',''),left('lead-form:'||f.form_key,80),f.created_by) RETURNING id INTO cid;
 ELSE
  cid:=c.id;
  -- Keep first source/name and existing details. Every later enquiry retains its own immutable snapshot.
 END IF;
 INSERT INTO public.lead_submissions(org_id,workspace_id,form_id,contact_id,request_id,name,email,phone,message,locale,consent_text,privacy_url,attribution,submission_day,payload_hash)
 VALUES(f.org_id,f.workspace_id,f.id,cid,rid,trim(_input->>'name'),email_normal,coalesce(_input->>'phone',''),coalesce(_input->>'message',''),_input->>'locale',f.copy->(_input->>'locale')->>'consent',f.privacy_url,_input->'attribution',day,fingerprint) RETURNING id INTO sid;
 UPDATE public.lead_sessions SET used_at=n WHERE id=s.id;
 INSERT INTO public.audit_logs(org_id,actor_id,action,target_type,target_id,metadata)
 VALUES(f.org_id,NULL,'lead_received','lead_submissions',sid::text,jsonb_build_object('workspace_id',f.workspace_id,'form_id',f.id,'contact_id',cid));
 RETURN true;
END $$;
