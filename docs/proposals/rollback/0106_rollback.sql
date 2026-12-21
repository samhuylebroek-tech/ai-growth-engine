-- Rollback of 0106: editors can no longer write onboarding concepts; admins keep their existing access.
DROP POLICY IF EXISTS "editors insert onboarding drafts" ON public.workspace_extensions;
DROP POLICY IF EXISTS "editors update onboarding drafts" ON public.workspace_extensions;
