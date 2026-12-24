-- Rollback of 0109: the per-visitor limit and the server-only entry points are removed and the two
-- public write functions are callable by signed-out callers again, as in drizzle 0093/0099.
DROP FUNCTION IF EXISTS public.open_lead_session_verified(text,text,text);
DROP FUNCTION IF EXISTS public.submit_public_lead_verified(jsonb,text,text);
GRANT EXECUTE ON FUNCTION public.open_lead_session(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_public_lead(jsonb) TO anon, authenticated;
DROP INDEX IF EXISTS public.lead_sessions_visitor;
DROP INDEX IF EXISTS public.lead_sessions_visitor_age;
UPDATE public.lead_sessions SET visitor_hash = NULL WHERE visitor_hash IS NOT NULL;
