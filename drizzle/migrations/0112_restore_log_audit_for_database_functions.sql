-- Repairs 0111: about 50 database functions write their own change-log line through log_audit.
-- The stricter rules added in 0111 made all of them fail. The earlier body is restored; the function stays
-- unreachable from the browser (EXECUTE revoked since 0092), so only database functions can write a line.
CREATE OR REPLACE FUNCTION public.log_audit(_org uuid, _action text, _target_type text, _target_id text, _metadata jsonb DEFAULT '{}'::jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if _org is not null and not public.is_org_member(_org) and not public.is_platform_staff() then raise exception 'forbidden'; end if;
  insert into public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
  values (_org, auth.uid(), left(_action,100), left(_target_type,50), left(_target_id,100), coalesce(_metadata,'{}'::jsonb));
end $$;
REVOKE EXECUTE ON FUNCTION public.log_audit(uuid, text, text, text, jsonb) FROM PUBLIC, anon, authenticated;