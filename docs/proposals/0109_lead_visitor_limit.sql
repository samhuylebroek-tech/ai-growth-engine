-- PROPOSED migration 0109: enquiry forms get a limit per visitor and only accept the app server.
-- Owner decision 21 Dec 2026: 5 enquiries per visitor per hour.
--  1. The two public write functions are no longer callable by signed-out callers directly; the new
--     *_verified functions require the server proof, so the limit cannot be skipped by bypassing the app.
--  2. A visitor is recognised by a keyed one-way fingerprint computed by the app server (never the address
--     itself). Fingerprints older than one day are cleared.
--  3. Per visitor: at most 5 sent enquiries and 15 opened form sessions per hour, next to the existing
--     limits per form. No existing rows are changed. Idempotent.

ALTER TABLE public.lead_sessions ADD COLUMN IF NOT EXISTS visitor_hash text;
ALTER TABLE public.lead_sessions DROP CONSTRAINT IF EXISTS lead_sessions_visitor_hash_check;
ALTER TABLE public.lead_sessions ADD CONSTRAINT lead_sessions_visitor_hash_check
  CHECK (visitor_hash IS NULL OR visitor_hash ~ '^[0-9a-f]{64}$');
CREATE INDEX IF NOT EXISTS lead_sessions_visitor ON public.lead_sessions(visitor_hash, created_at) WHERE visitor_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS lead_sessions_visitor_age ON public.lead_sessions(created_at) WHERE visitor_hash IS NOT NULL;

REVOKE ALL ON FUNCTION public.open_lead_session(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_public_lead(jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.open_lead_session_verified(_key text, _visitor text, _proof text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE sid uuid;
BEGIN
  PERFORM public.verify_ai_accounting(_proof);
  IF _visitor IS NULL OR _visitor !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'lead_invalid'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('lead-visitor:' || _visitor, 0));
  UPDATE public.lead_sessions SET visitor_hash = NULL
   WHERE visitor_hash IS NOT NULL AND created_at < clock_timestamp() - interval '1 day';
  IF (SELECT count(*) FROM public.lead_sessions
       WHERE visitor_hash = _visitor AND created_at > clock_timestamp() - interval '1 hour') >= 15
  THEN RAISE EXCEPTION 'lead_limited'; END IF;
  sid := public.open_lead_session(_key);
  UPDATE public.lead_sessions SET visitor_hash = _visitor WHERE id = sid;
  RETURN sid;
END $$;

CREATE OR REPLACE FUNCTION public.submit_public_lead_verified(_input jsonb, _visitor text, _proof text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE ok boolean; sid uuid; replay boolean := false;
BEGIN
  PERFORM public.verify_ai_accounting(_proof);
  IF _visitor IS NULL OR _visitor !~ '^[0-9a-f]{64}$' OR jsonb_typeof(_input) IS DISTINCT FROM 'object'
  THEN RAISE EXCEPTION 'lead_invalid'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('lead-visitor:' || _visitor, 0));
  BEGIN
    sid := (_input->>'sessionId')::uuid;
    -- A repeat of an already accepted request is answered again and never counted twice.
    replay := EXISTS (SELECT 1 FROM public.lead_submissions s JOIN public.lead_forms f ON f.id = s.form_id
                       WHERE f.form_key = _input->>'formKey' AND s.request_id = (_input->>'requestId')::uuid);
  EXCEPTION WHEN invalid_text_representation THEN RAISE EXCEPTION 'lead_invalid';
  END;
  IF NOT replay AND (SELECT count(*) FROM public.lead_sessions
       WHERE visitor_hash = _visitor AND used_at > clock_timestamp() - interval '1 hour') >= 5
  THEN RAISE EXCEPTION 'lead_limited'; END IF;
  ok := public.submit_public_lead(_input);
  IF ok AND NOT replay AND sid IS NOT NULL THEN
    UPDATE public.lead_sessions SET visitor_hash = _visitor WHERE id = sid AND used_at IS NOT NULL;
  END IF;
  RETURN ok;
END $$;

REVOKE ALL ON FUNCTION public.open_lead_session_verified(text,text,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_public_lead_verified(jsonb,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.open_lead_session_verified(text,text,text) TO anon, service_role;
GRANT EXECUTE ON FUNCTION public.submit_public_lead_verified(jsonb,text,text) TO anon, service_role;
