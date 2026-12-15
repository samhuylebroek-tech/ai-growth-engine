# Technisch beoordelingsrapport migratievoorstellen 0099–0103

Status 10 dec 2026: **geen enkele migratie uitgevoerd** op Lovable Cloud of productie. Impact, verificatie en rollbackrisico per voorstel: zie `DATABASE_DECISIONS.md`. Stagingresultaten (geïsoleerde staging, altijd teruggedraaid, `rowsBefore = rowsAfter`, 8 gebruikers/5 organisaties/6 werkruimtes): 0099 13/13, 0100 7/7, 0101 6/6, 0102 16/16, 0103 6/6 groen (`docs/product-completion/evidence/staging-sql-tests.txt`).

## 0099_lead_contact_phone_protection.sql

### Volledige SQL
```sql
-- PROPOSED migration 0099: a public enquiry may never rewrite the details of a contact that already exists.
-- Found by the deep security scan on phase-6 commit 840e03b: submit_public_lead looked up an existing CRM
-- contact by the visitor-supplied email and filled its empty phone field from the request, so anyone on the
-- internet could change a business's contact record. The enquiry keeps its own immutable phone snapshot in
-- lead_submissions; only a signed-in workspace member may edit a contact. Idempotent.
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
 SELECT * INTO f FROM public.lead_forms WHERE form_key=_input->>'formKey' AND active FOR UPDATE;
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
REVOKE ALL ON FUNCTION public.submit_public_lead(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.submit_public_lead(jsonb) TO anon,authenticated;
```

### Rollback (`docs/proposals/rollback/0099_rollback.sql`)
```sql
-- Rollback for 0099: re-applying drizzle/migrations/0069_public_lead_intake.sql's submit_public_lead body
-- restores the previous behaviour, INCLUDING the vulnerability. Use only if 0099 breaks enquiry intake;
-- 0099 changes no table, row or grant, so no data needs restoring.
-- Steps: extract the CREATE OR REPLACE FUNCTION public.submit_public_lead ... END $$; block plus its REVOKE/GRANT
-- lines from 0069 and run them in one transaction after approval.
```

## 0100_rate_limit_policies_least_privilege.sql

### Volledige SQL
```sql
-- PROPOSED migration 0100: signed-in users no longer read rate_limit_policies directly.
-- Found by the phase-6 scan (policy "signed-in users read rate limits" USING (true)). The table holds 14 global
-- rules and no tenant data; the app never selects it, and only SECURITY DEFINER functions (limit_for,
-- check/consume_rate_limit, the insert triggers) read it, so they keep working as table owner. Idempotent.
DROP POLICY IF EXISTS "signed-in users read rate limits" ON public.rate_limit_policies;
REVOKE ALL ON public.rate_limit_policies FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.rate_limit_policies TO service_role;
ALTER TABLE public.rate_limit_policies ENABLE ROW LEVEL SECURITY;
```

### Rollback (`docs/proposals/rollback/0100_rollback.sql`)
```sql
-- Rollback for 0100: restores the 0061 read access exactly.
GRANT SELECT ON public.rate_limit_policies TO authenticated;
DROP POLICY IF EXISTS "signed-in users read rate limits" ON public.rate_limit_policies;
CREATE POLICY "signed-in users read rate limits" ON public.rate_limit_policies FOR SELECT TO authenticated USING (true);
```

## 0101_execution_files_manager_delete.sql

### Volledige SQL
```sql
-- PROPOSED migration 0101: a workspace admin who removes a shared file note can also remove the stored file,
-- so a removed attachment no longer lingers in storage. Uploaders keep deleting their own files.
DROP POLICY IF EXISTS execution_files_delete ON storage.objects;
CREATE POLICY execution_files_delete ON storage.objects FOR DELETE TO authenticated USING(
  bucket_id='execution-files'
  AND public.document_path_access(name,'member')
  AND (owner_id=auth.uid()::text OR public.document_path_access(name,'admin'))
);
```

### Rollback (`docs/proposals/rollback/0101_rollback.sql`)
```sql
-- Rollback for 0101: restores the uploader-only delete rule from 0017. No data changes.
DROP POLICY IF EXISTS execution_files_delete ON storage.objects;
CREATE POLICY execution_files_delete ON storage.objects FOR DELETE TO authenticated USING(bucket_id='execution-files' AND public.document_path_access(name,'member') AND owner_id=auth.uid()::text);
```

## 0102_privacy_rights_requests.sql

### Volledige SQL
```sql
-- PROPOSED migration 0102: private, explicit deletion requests and the owner-reviewed start of the 90-day retention period.
-- This migration does NOT delete an account, organization, workspace, storage object or customer record.
CREATE TABLE IF NOT EXISTS public.privacy_deletion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  org_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
  scope text NOT NULL CHECK (scope IN ('personal','customer')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','retained','cancelled','rejected','completed')),
  idempotency_key uuid NOT NULL,
  requested_at timestamptz NOT NULL DEFAULT now(),
  account_ended_at timestamptz,
  retain_until timestamptz,
  cancelled_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid,
  completed_at timestamptz,
  CHECK ((scope = 'personal') = (org_id IS NULL)),
  CHECK ((status = 'retained') = (account_ended_at IS NOT NULL AND retain_until IS NOT NULL)),
  CHECK (retain_until IS NULL OR account_ended_at IS NULL OR retain_until = account_ended_at + interval '90 days'),
  UNIQUE (user_id, idempotency_key)
);
REVOKE ALL ON public.privacy_deletion_requests FROM PUBLIC, anon;
GRANT SELECT ON public.privacy_deletion_requests TO authenticated;
GRANT ALL ON public.privacy_deletion_requests TO service_role;
ALTER TABLE public.privacy_deletion_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_privacy_requests ON public.privacy_deletion_requests;
CREATE POLICY own_privacy_requests ON public.privacy_deletion_requests FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE UNIQUE INDEX IF NOT EXISTS privacy_personal_active ON public.privacy_deletion_requests(user_id)
  WHERE scope='personal' AND status IN ('pending','retained');
CREATE UNIQUE INDEX IF NOT EXISTS privacy_customer_active ON public.privacy_deletion_requests(org_id)
  WHERE scope='customer' AND status IN ('pending','retained');
CREATE INDEX IF NOT EXISTS privacy_retention_due ON public.privacy_deletion_requests(retain_until)
  WHERE status='retained';

CREATE TABLE IF NOT EXISTS public.privacy_request_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id uuid NOT NULL REFERENCES public.privacy_deletion_requests(id) ON DELETE RESTRICT,
  actor_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('requested','cancelled','retained','rejected','completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.privacy_request_events FROM PUBLIC, anon;
GRANT SELECT ON public.privacy_request_events TO authenticated;
GRANT ALL ON public.privacy_request_events TO service_role;
ALTER TABLE public.privacy_request_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_privacy_request_events ON public.privacy_request_events;
CREATE POLICY own_privacy_request_events ON public.privacy_request_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.privacy_deletion_requests r WHERE r.id=request_id AND r.user_id=auth.uid()));

CREATE OR REPLACE FUNCTION public.request_personal_deletion(_idempotency_key uuid)
RETURNS public.privacy_deletion_requests LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid := auth.uid(); r public.privacy_deletion_requests;
BEGIN
  IF u IS NULL OR _idempotency_key IS NULL THEN RAISE EXCEPTION 'forbidden' USING ERRCODE='42501'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('privacy-personal:'||u::text, 0));
  SELECT * INTO r FROM public.privacy_deletion_requests WHERE user_id=u AND scope='personal' AND status IN ('pending','retained');
  IF r.id IS NOT NULL THEN RETURN r; END IF;
  IF EXISTS (
    SELECT 1 FROM public.organization_members mine
    WHERE mine.user_id=u AND mine.role='owner' AND NOT EXISTS (
      SELECT 1 FROM public.organization_members other WHERE other.org_id=mine.org_id AND other.role='owner' AND other.user_id<>u
    )
  ) THEN RAISE EXCEPTION 'sole_organization_owner' USING ERRCODE='P0001'; END IF;
  INSERT INTO public.privacy_deletion_requests(user_id,scope,idempotency_key) VALUES (u,'personal',_idempotency_key) RETURNING * INTO r;
  INSERT INTO public.privacy_request_events(request_id,actor_id,action) VALUES (r.id,u,'requested');
  RETURN r;
END $$;
REVOKE ALL ON FUNCTION public.request_personal_deletion(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_personal_deletion(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.request_customer_termination(_org uuid, _idempotency_key uuid)
RETURNS public.privacy_deletion_requests LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid := auth.uid(); r public.privacy_deletion_requests;
BEGIN
  IF u IS NULL OR _org IS NULL OR _idempotency_key IS NULL OR NOT public.has_org_role(_org,'owner') THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE='42501';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('privacy-customer:'||_org::text, 0));
  SELECT * INTO r FROM public.privacy_deletion_requests WHERE org_id=_org AND scope='customer' AND status IN ('pending','retained');
  IF r.id IS NOT NULL THEN RETURN r; END IF;
  INSERT INTO public.privacy_deletion_requests(user_id,org_id,scope,idempotency_key) VALUES (u,_org,'customer',_idempotency_key) RETURNING * INTO r;
  INSERT INTO public.privacy_request_events(request_id,actor_id,action) VALUES (r.id,u,'requested');
  RETURN r;
END $$;
REVOKE ALL ON FUNCTION public.request_customer_termination(uuid,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_customer_termination(uuid,uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.cancel_privacy_request(_request uuid)
RETURNS public.privacy_deletion_requests LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid := auth.uid(); r public.privacy_deletion_requests;
BEGIN
  IF u IS NULL OR _request IS NULL THEN RAISE EXCEPTION 'forbidden' USING ERRCODE='42501'; END IF;
  SELECT * INTO r FROM public.privacy_deletion_requests WHERE id=_request AND user_id=u FOR UPDATE;
  IF r.id IS NULL THEN RAISE EXCEPTION 'not_found' USING ERRCODE='P0002'; END IF;
  IF r.status NOT IN ('pending','retained') THEN RAISE EXCEPTION 'not_cancellable' USING ERRCODE='P0001'; END IF;
  UPDATE public.privacy_deletion_requests SET status='cancelled',cancelled_at=now(),account_ended_at=NULL,retain_until=NULL WHERE id=r.id RETURNING * INTO r;
  INSERT INTO public.privacy_request_events(request_id,actor_id,action) VALUES (r.id,u,'cancelled');
  RETURN r;
END $$;
REVOKE ALL ON FUNCTION public.cancel_privacy_request(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cancel_privacy_request(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.review_privacy_request(_request uuid, _decision text)
RETURNS public.privacy_deletion_requests LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid := auth.uid(); r public.privacy_deletion_requests; action text;
BEGIN
  IF u IS NULL OR NOT public.has_platform_role('platform_owner') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE='42501'; END IF;
  IF NOT public.session_mfa_verified() THEN RAISE EXCEPTION 'mfa_required' USING ERRCODE='42501'; END IF;
  IF _decision NOT IN ('retain','reject') THEN RAISE EXCEPTION 'invalid_decision' USING ERRCODE='22023'; END IF;
  SELECT * INTO r FROM public.privacy_deletion_requests WHERE id=_request FOR UPDATE;
  IF r.id IS NULL THEN RAISE EXCEPTION 'not_found' USING ERRCODE='P0002'; END IF;
  IF r.status<>'pending' THEN RAISE EXCEPTION 'not_reviewable' USING ERRCODE='P0001'; END IF;
  IF _decision='retain' THEN
    UPDATE public.privacy_deletion_requests SET status='retained',account_ended_at=now(),retain_until=now()+interval '90 days',reviewed_at=now(),reviewed_by=u WHERE id=r.id RETURNING * INTO r;
    action:='retained';
  ELSE
    UPDATE public.privacy_deletion_requests SET status='rejected',reviewed_at=now(),reviewed_by=u WHERE id=r.id RETURNING * INTO r;
    action:='rejected';
  END IF;
  INSERT INTO public.privacy_request_events(request_id,actor_id,action) VALUES (r.id,u,action);
  RETURN r;
END $$;
REVOKE ALL ON FUNCTION public.review_privacy_request(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_privacy_request(uuid,text) TO authenticated;
```

### Rollback (`docs/proposals/rollback/0102_rollback.sql`)
```sql
-- Rollback for 0102. No account or customer content is deleted by the proposal itself.
-- Rolling back removes the deletion-request history, so export it first if it must be retained.
DROP FUNCTION IF EXISTS public.review_privacy_request(uuid,text);
DROP FUNCTION IF EXISTS public.cancel_privacy_request(uuid);
DROP FUNCTION IF EXISTS public.request_customer_termination(uuid,uuid);
DROP FUNCTION IF EXISTS public.request_personal_deletion(uuid);
DROP TABLE IF EXISTS public.privacy_request_events;
DROP TABLE IF EXISTS public.privacy_deletion_requests;
```

## 0103_competitor_observation_integrity.sql

### Volledige SQL
```sql
-- PROPOSED migration 0103
-- 0103: verified competitor facts must come from a page snapshot of the same competitor, and their content is
-- immutable afterwards (only review_status may change). Closes hand-entered or edited "verified" facts.
CREATE OR REPLACE FUNCTION public.competitor_observation_integrity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.kind, NEW.statement, NEW.source_url, NEW.snapshot_id, NEW.competitor_id,
       NEW.observed_at) IS DISTINCT FROM (OLD.kind, OLD.statement, OLD.source_url, OLD.snapshot_id,
       OLD.competitor_id, OLD.observed_at) AND OLD.kind = 'verified_fact' THEN
    RAISE EXCEPTION 'verified competitor facts cannot be edited';
  END IF;
  IF NEW.kind = 'verified_fact' AND NOT EXISTS (
       SELECT 1 FROM public.competitor_snapshots s
       WHERE s.id = NEW.snapshot_id AND s.competitor_id = NEW.competitor_id AND s.workspace_id = NEW.workspace_id) THEN
    RAISE EXCEPTION 'a verified competitor fact needs a page snapshot of the same competitor';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.competitor_observation_integrity() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS competitor_observation_integrity ON public.competitor_observations;
CREATE TRIGGER competitor_observation_integrity BEFORE INSERT OR UPDATE ON public.competitor_observations
  FOR EACH ROW EXECUTE FUNCTION public.competitor_observation_integrity();
```

### Rollback (`docs/proposals/rollback/0103_rollback.sql`)
```sql
-- Rollback 0103: restores hand-entered verified facts (reopens the finding).
DROP TRIGGER IF EXISTS competitor_observation_integrity ON public.competitor_observations;
DROP FUNCTION IF EXISTS public.competitor_observation_integrity();
```
