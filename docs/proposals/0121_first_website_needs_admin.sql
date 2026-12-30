-- 0121: the first registered website of a business is an administrator's choice too.
-- Since 0113 only an administrator may change a registered website to another site. Setting the very first website
-- was still open to editors, and the app may visit that site afterwards. This closes that path: any new or different
-- website host on a business profile needs a workspace administrator. Edits within the same site and clearing an
-- already empty value are unaffected; a business with a single owner notices nothing.
CREATE OR REPLACE FUNCTION public.guard_profile_website()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
declare old_host text;
begin
  if tg_op = 'UPDATE' then old_host := public.website_host(old.website); end if;
  if public.website_host(new.website) is not distinct from old_host then return new; end if;
  -- Server-side maintenance without a signed-in user is not a customer request.
  if auth.uid() is null then return new; end if;
  if public.has_workspace_role(new.workspace_id, 'admin'::public.org_role) then return new; end if;
  raise exception 'Only an administrator can change the registered website.' using errcode = '42501';
end $$;
REVOKE ALL ON FUNCTION public.guard_profile_website() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS business_profiles_website_guard ON public.business_profiles;
CREATE TRIGGER business_profiles_website_guard BEFORE INSERT OR UPDATE ON public.business_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_website();
