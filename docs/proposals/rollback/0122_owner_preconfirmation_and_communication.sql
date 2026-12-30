-- Rollback of 0122. Restores the 0119 request function (no advance confirmation) and retires the communication
-- objects. Tables are left in place and marked deprecated; nothing is deleted.
-- 1. Re-run the definition of public.request_platform_owner_initialization() from 0119.
-- 2. Close the new objects:
UPDATE public.platform_owner_preconfirmations SET expires_at = now() WHERE used_at IS NULL;
REVOKE EXECUTE ON FUNCTION public.set_platform_comm_setting(text, boolean, text) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.start_platform_message(text, text, text, uuid) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.finish_platform_message(uuid, int, int) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.platform_message_recipients(text, uuid) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.comm_setting_enabled(text) FROM authenticated;
COMMENT ON TABLE public.platform_comm_settings IS 'DEPRECATED: 0122 rolled back';
COMMENT ON TABLE public.platform_messages IS 'DEPRECATED: 0122 rolled back';
COMMENT ON TABLE public.platform_owner_preconfirmations IS 'DEPRECATED: 0122 rolled back';
