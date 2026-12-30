-- PROPOSED migration 0119 (owner decisions, 30 Dec 2026).
-- 1. The authenticator code is asked at sign-in and then only again after 30 days, for customers and the control
--    center alike (was: customers never again in a session, control center every 15 minutes).
-- 2. Only one named account can ever become main administrator, and only with two-step verification already on:
--    nobody else can even file a request, and the role is never given to an account without an authenticator.
-- No data changes; no table, policy or grant on existing objects changes.
CREATE OR REPLACE FUNCTION public.platform_owner_email() RETURNS text LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT 'info@upnova.be'::text
$$;
REVOKE ALL ON FUNCTION public.platform_owner_email() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.session_mfa_verified() RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT public.session_mfa_age_ok(2592000)
$$;

CREATE OR REPLACE FUNCTION public.mfa_satisfied() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.session_mfa_age_ok(2592000)
      OR NOT EXISTS (SELECT 1 FROM auth.mfa_factors f WHERE f.user_id = auth.uid() AND f.status = 'verified')
$$;

CREATE OR REPLACE FUNCTION public.platform_owner_setup_state() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object(
    'initialized', EXISTS (SELECT 1 FROM public.platform_owner_initialization)
                OR EXISTS (SELECT 1 FROM public.platform_roles WHERE role = 'platform_owner'),
    'requested', EXISTS (SELECT 1 FROM public.platform_owner_requests r
                         WHERE r.user_id = auth.uid() AND r.completed_at IS NULL AND r.expires_at > now()),
    'eligible', EXISTS (SELECT 1 FROM auth.users u WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL
                        AND lower(u.email) = public.platform_owner_email()),
    'two_step', public.session_mfa_verified()
                AND EXISTS (SELECT 1 FROM auth.mfa_factors f WHERE f.user_id = auth.uid() AND f.status = 'verified'))
$$;

CREATE OR REPLACE FUNCTION public.request_platform_owner_initialization() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE u auth.users%ROWTYPE; r public.platform_owner_requests%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('platform_owner_initialization'));
  IF EXISTS (SELECT 1 FROM public.platform_owner_initialization) OR EXISTS (SELECT 1 FROM public.platform_roles WHERE role = 'platform_owner') THEN
    RAISE EXCEPTION 'Platform Owner is already initialized';
  END IF;
  SELECT * INTO u FROM auth.users WHERE id = auth.uid();
  IF NOT FOUND OR u.email IS NULL OR u.email_confirmed_at IS NULL THEN RAISE EXCEPTION 'A confirmed email address is required'; END IF;
  IF lower(u.email) IS DISTINCT FROM public.platform_owner_email() THEN
    RAISE EXCEPTION 'This account cannot become the main administrator' USING ERRCODE = '42501';
  END IF;
  IF NOT public.session_mfa_verified()
     OR NOT EXISTS (SELECT 1 FROM auth.mfa_factors f WHERE f.user_id = u.id AND f.status = 'verified') THEN
    RAISE EXCEPTION 'Two-step verification is required first' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO r FROM public.platform_owner_requests WHERE user_id = u.id AND completed_at IS NULL AND expires_at > now() ORDER BY requested_at DESC LIMIT 1;
  IF NOT FOUND THEN
    IF (SELECT count(*) FROM public.platform_owner_requests WHERE requested_at > now() - interval '1 day') >= 20 THEN
      RAISE EXCEPTION 'Too many initialization requests; try again later';
    END IF;
    INSERT INTO public.platform_owner_requests(user_id, email) VALUES (u.id, lower(u.email)) RETURNING * INTO r;
    INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
    VALUES (NULL, u.id, 'platform_owner.initialization_requested', 'platform_owner_request', r.id::text, '{}'::jsonb);
  END IF;
  RETURN jsonb_build_object('request_id', r.id, 'user_id', r.user_id, 'email', r.email, 'expires_at', r.expires_at);
END $$;

CREATE OR REPLACE FUNCTION public.complete_platform_owner_initialization(_request uuid, _confirm_user uuid, _confirm_email text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE r public.platform_owner_requests%ROWTYPE; u auth.users%ROWTYPE; aid bigint;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Initialization is completed by controlled administration, not from an app session'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('platform_owner_initialization'));
  IF EXISTS (SELECT 1 FROM public.platform_owner_initialization) OR EXISTS (SELECT 1 FROM public.platform_roles WHERE role = 'platform_owner') THEN
    RAISE EXCEPTION 'Platform Owner is already initialized';
  END IF;
  SELECT * INTO r FROM public.platform_owner_requests WHERE id = _request FOR UPDATE;
  IF NOT FOUND OR r.completed_at IS NOT NULL OR r.expires_at <= now() THEN RAISE EXCEPTION 'Initialization request is missing, used or expired'; END IF;
  IF r.user_id IS DISTINCT FROM _confirm_user OR r.email IS DISTINCT FROM lower(coalesce(_confirm_email, '')) THEN
    RAISE EXCEPTION 'Confirmed account does not match the request';
  END IF;
  SELECT * INTO u FROM auth.users WHERE id = r.user_id;
  IF NOT FOUND OR u.email_confirmed_at IS NULL OR lower(u.email) IS DISTINCT FROM r.email THEN RAISE EXCEPTION 'Account changed since the request'; END IF;
  IF r.email IS DISTINCT FROM public.platform_owner_email() THEN RAISE EXCEPTION 'This account cannot become the main administrator'; END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.mfa_factors f WHERE f.user_id = r.user_id AND f.status = 'verified') THEN
    RAISE EXCEPTION 'Two-step verification is required first';
  END IF;
  PERFORM set_config('app.platform_owner_initialization', r.id::text, true);
  INSERT INTO public.platform_roles(user_id, role) VALUES (r.user_id, 'platform_owner');
  PERFORM set_config('app.platform_owner_initialization', '', true);
  INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
  VALUES (NULL, NULL, 'platform_owner.initialized', 'user', r.user_id::text,
          jsonb_build_object('request_id', r.id, 'requested_at', r.requested_at, 'completed_by_database_role', session_user, 'method', 'one-time initialization'))
  RETURNING id INTO aid;
  UPDATE public.platform_owner_requests SET completed_at = now() WHERE id = r.id;
  INSERT INTO public.platform_owner_initialization(owner_id, request_id, audit_id, initialized_by) VALUES (r.user_id, r.id, aid, session_user);
  RETURN jsonb_build_object('owner_id', r.user_id, 'audit_id', aid);
END $$;
