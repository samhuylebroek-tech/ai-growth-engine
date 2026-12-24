-- Rollback for 0102. No account or customer content is deleted by the proposal itself.
-- Rolling back removes the deletion-request history, so export it first if it must be retained.
DROP FUNCTION IF EXISTS public.review_privacy_request(uuid,text);
DROP FUNCTION IF EXISTS public.cancel_privacy_request(uuid);
DROP FUNCTION IF EXISTS public.request_customer_termination(uuid,uuid);
DROP FUNCTION IF EXISTS public.request_personal_deletion(uuid);
DROP TABLE IF EXISTS public.privacy_request_events;
DROP TABLE IF EXISTS public.privacy_deletion_requests;
