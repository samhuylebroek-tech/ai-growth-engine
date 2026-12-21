-- PROPOSED migration 0106: editors of a business may save their own onboarding concept.
-- Today only organization admins can write workspace_extensions, so an editor who fills in the guided
-- onboarding loses unsaved input on reload. This adds two narrow permissive policies: an editor of the
-- workspace may insert or update ONLY rows whose key starts with 'onboarding-draft-v1:' and that stay
-- disabled (a concept is never an active extension). The existing restrictive workspace policies still apply.
-- Concepts are not business facts: confirmation keeps going through confirm_business_profile and
-- save_business_answers. No data is changed. Idempotent.
DROP POLICY IF EXISTS "editors insert onboarding drafts" ON public.workspace_extensions;
CREATE POLICY "editors insert onboarding drafts" ON public.workspace_extensions
  FOR INSERT TO authenticated
  WITH CHECK (
    public.has_workspace_role(workspace_id, 'editor'::public.org_role)
    AND org_id = public.ws_org(workspace_id)
    AND extension_key LIKE 'onboarding-draft-v1:%'
    AND enabled = false
  );

DROP POLICY IF EXISTS "editors update onboarding drafts" ON public.workspace_extensions;
CREATE POLICY "editors update onboarding drafts" ON public.workspace_extensions
  FOR UPDATE TO authenticated
  USING (
    public.has_workspace_role(workspace_id, 'editor'::public.org_role)
    AND org_id = public.ws_org(workspace_id)
    AND extension_key LIKE 'onboarding-draft-v1:%'
    AND enabled = false
  )
  WITH CHECK (
    public.has_workspace_role(workspace_id, 'editor'::public.org_role)
    AND org_id = public.ws_org(workspace_id)
    AND extension_key LIKE 'onboarding-draft-v1:%'
    AND enabled = false
  );
