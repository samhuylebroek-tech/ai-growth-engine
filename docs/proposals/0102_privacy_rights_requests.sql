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
