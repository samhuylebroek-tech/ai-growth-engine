-- Rollback for 0121: editors can set the first website again; changing a registered website stays with administrators (0113).
CREATE OR REPLACE FUNCTION public.guard_profile_website()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
begin
  if public.website_host(old.website) is null then return new; end if;
  if public.website_host(new.website) is not distinct from public.website_host(old.website) then return new; end if;
  if auth.uid() is null then return new; end if;
  if public.has_workspace_role(new.workspace_id, 'admin'::public.org_role) then return new; end if;
  raise exception 'Only an administrator can change the registered website.' using errcode = '42501';
end $$;
DROP TRIGGER IF EXISTS business_profiles_website_guard ON public.business_profiles;
CREATE TRIGGER business_profiles_website_guard BEFORE UPDATE ON public.business_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_website();
