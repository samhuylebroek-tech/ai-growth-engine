-- 0122 (owner request, 30 Dec 2026): the main administrator gets in without waiting, and communication is managed
-- from the control center.
-- 1. Advance confirmation: the manual confirmation of the one-time main-administrator request can be given
--    beforehand for one exact account (user id + address, time-limited, single use). When that account, with
--    two-step verification on and a fresh code, files its request, the role is given in the same transaction.
--    Every other lock of 0119 stays: only the named address, confirmed e-mail, verified authenticator, one time only.
-- 2. Communication: on/off switches for the automatic e-mails and a record of every message the main administrator
--    sends to customers. Only the main administrator (with two-step verification) can read or change them; every
--    change and every message is written to the security log.
CREATE TABLE public.platform_owner_preconfirmations (
  user_id uuid PRIMARY KEY,
  email text NOT NULL,
  confirmed_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  note text NOT NULL
);
ALTER TABLE public.platform_owner_preconfirmations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.platform_owner_preconfirmations FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.request_platform_owner_initialization()
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE u auth.users%ROWTYPE; r public.platform_owner_requests%ROWTYPE; pre public.platform_owner_preconfirmations%ROWTYPE; aid bigint;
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
  -- Advance confirmation for exactly this account: finish now instead of waiting for a second manual step.
  SELECT * INTO pre FROM public.platform_owner_preconfirmations
    WHERE user_id = u.id AND email = lower(u.email) AND used_at IS NULL AND expires_at > now() FOR UPDATE;
  IF FOUND THEN
    PERFORM set_config('app.platform_owner_initialization', r.id::text, true);
    INSERT INTO public.platform_roles(user_id, role) VALUES (r.user_id, 'platform_owner');
    PERFORM set_config('app.platform_owner_initialization', '', true);
    INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
    VALUES (NULL, u.id, 'platform_owner.initialized', 'user', r.user_id::text,
            jsonb_build_object('request_id', r.id, 'requested_at', r.requested_at, 'method', 'one-time initialization, confirmed in advance',
                               'confirmed_at', pre.confirmed_at, 'note', pre.note))
    RETURNING id INTO aid;
    UPDATE public.platform_owner_requests SET completed_at = now() WHERE id = r.id;
    INSERT INTO public.platform_owner_initialization(owner_id, request_id, audit_id, initialized_by) VALUES (r.user_id, r.id, aid, session_user);
    UPDATE public.platform_owner_preconfirmations SET used_at = now() WHERE user_id = u.id;
    RETURN jsonb_build_object('request_id', r.id, 'user_id', r.user_id, 'email', r.email, 'expires_at', r.expires_at, 'completed', true);
  END IF;
  RETURN jsonb_build_object('request_id', r.id, 'user_id', r.user_id, 'email', r.email, 'expires_at', r.expires_at, 'completed', false);
END $function$;

-- The owner asked on 30 Dec 2026 (21:44 UTC) that info@upnova.be gets access: confirmed here, by hand, for that exact
-- existing account only, valid 14 days.
INSERT INTO public.platform_owner_preconfirmations(user_id, email, expires_at, note)
SELECT u.id, lower(u.email), now() + interval '14 days', 'Bevestigd op verzoek van de eigenaar, 30 dec 2026'
FROM auth.users u
WHERE u.id = '60a2da32-4ebf-4b50-9038-1fca1fdf96c7' AND lower(u.email) = public.platform_owner_email() AND u.email_confirmed_at IS NOT NULL;

-- Communication settings ------------------------------------------------------------------------------------------
CREATE TABLE public.platform_comm_settings (
  key text PRIMARY KEY CHECK (key IN ('welcome_customer', 'notify_owner_new_customer')),
  enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
ALTER TABLE public.platform_comm_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.platform_comm_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.platform_comm_settings TO authenticated;
CREATE POLICY platform_comm_settings_owner_read ON public.platform_comm_settings FOR SELECT TO authenticated
  USING (public.has_platform_role('platform_owner'::public.platform_role) AND public.session_mfa_verified());
INSERT INTO public.platform_comm_settings(key, enabled) VALUES ('welcome_customer', true), ('notify_owner_new_customer', true);

-- Whether an automatic e-mail is switched on: a yes/no the app may ask for any signed-in user, nothing else.
CREATE OR REPLACE FUNCTION public.comm_setting_enabled(_key text) RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce((SELECT enabled FROM public.platform_comm_settings WHERE key = _key), false)
$$;
REVOKE ALL ON FUNCTION public.comm_setting_enabled(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.comm_setting_enabled(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.set_platform_comm_setting(_key text, _enabled boolean, _reason text) RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT (public.has_platform_role('platform_owner'::public.platform_role) AND public.session_mfa_verified()) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF length(btrim(coalesce(_reason, ''))) < 3 THEN RAISE EXCEPTION 'reason_required'; END IF;
  UPDATE public.platform_comm_settings SET enabled = _enabled, updated_at = now(), updated_by = auth.uid() WHERE key = _key;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknown_setting'; END IF;
  INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
  VALUES (NULL, auth.uid(), 'platform.comm_setting_changed', 'comm_setting', _key,
          jsonb_build_object('enabled', _enabled, 'reason', left(btrim(_reason), 300)));
END $$;
REVOKE ALL ON FUNCTION public.set_platform_comm_setting(text, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_platform_comm_setting(text, boolean, text) TO authenticated;

-- Messages from the main administrator to customers -------------------------------------------------------------
CREATE TABLE public.platform_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL CHECK (length(subject) BETWEEN 3 AND 150),
  body text NOT NULL CHECK (length(body) BETWEEN 10 AND 5000),
  audience text NOT NULL CHECK (audience IN ('all', 'trial', 'trial_ending', 'paying', 'one')),
  org_id uuid,
  recipient_count int NOT NULL CHECK (recipient_count >= 0),
  sent_count int NOT NULL DEFAULT 0,
  failed_count int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'sending' CHECK (status IN ('sending', 'sent', 'partial', 'failed')),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);
ALTER TABLE public.platform_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.platform_messages FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.platform_messages TO authenticated;
CREATE POLICY platform_messages_owner_read ON public.platform_messages FOR SELECT TO authenticated
  USING (public.has_platform_role('platform_owner'::public.platform_role) AND public.session_mfa_verified());

-- Who a message goes to: the owner of each active organization in the chosen group, each address once.
CREATE OR REPLACE FUNCTION public.platform_message_recipients(_audience text, _org uuid)
 RETURNS TABLE(org_id uuid, org_name text, email text)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT (public.has_platform_role('platform_owner'::public.platform_role) AND public.session_mfa_verified()) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF _audience NOT IN ('all', 'trial', 'trial_ending', 'paying', 'one') THEN RAISE EXCEPTION 'unknown_audience'; END IF;
  IF _audience = 'one' AND _org IS NULL THEN RAISE EXCEPTION 'organization_required'; END IF;
  RETURN QUERY
  SELECT DISTINCT ON (lower(u.email)) o.id, o.name, lower(u.email)::text
  FROM public.organizations o
  JOIN public.organization_members m ON m.org_id = o.id AND m.role = 'owner'
  JOIN auth.users u ON u.id = m.user_id AND u.email IS NOT NULL AND u.email_confirmed_at IS NOT NULL
  LEFT JOIN public.subscriptions s ON s.org_id = o.id
  WHERE o.status = 'active'
    AND lower(u.email) <> public.platform_owner_email()
    AND CASE _audience
      WHEN 'all' THEN true
      WHEN 'trial' THEN s.status = 'trialing' AND s.trial_ends_at > now()
      WHEN 'trial_ending' THEN s.status = 'trialing' AND s.trial_ends_at > now() AND s.trial_ends_at <= now() + interval '3 days'
      WHEN 'paying' THEN s.status = 'active' AND s.plan_key <> 'trial'
      WHEN 'one' THEN o.id = _org
    END
  ORDER BY lower(u.email), o.created_at;
END $$;
REVOKE ALL ON FUNCTION public.platform_message_recipients(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_message_recipients(text, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.start_platform_message(_subject text, _body text, _audience text, _org uuid) RETURNS uuid
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE n int; mid uuid;
BEGIN
  IF NOT (public.has_platform_role('platform_owner'::public.platform_role) AND public.session_mfa_verified()) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  SELECT count(*) INTO n FROM public.platform_message_recipients(_audience, _org);
  IF n = 0 THEN RAISE EXCEPTION 'no_recipients'; END IF;
  IF (SELECT count(*) FROM public.platform_messages WHERE created_at > now() - interval '1 hour') >= 10 THEN
    RAISE EXCEPTION 'too_many_messages';
  END IF;
  INSERT INTO public.platform_messages(subject, body, audience, org_id, recipient_count, created_by)
  VALUES (btrim(_subject), btrim(_body), _audience, CASE WHEN _audience = 'one' THEN _org END, n, auth.uid()) RETURNING id INTO mid;
  INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
  VALUES (NULL, auth.uid(), 'platform.message_started', 'platform_message', mid::text,
          jsonb_build_object('audience', _audience, 'recipients', n, 'subject', left(btrim(_subject), 150)));
  RETURN mid;
END $$;
REVOKE ALL ON FUNCTION public.start_platform_message(text, text, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_platform_message(text, text, text, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.finish_platform_message(_id uuid, _sent int, _failed int) RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE m public.platform_messages%ROWTYPE;
BEGIN
  IF NOT (public.has_platform_role('platform_owner'::public.platform_role) AND public.session_mfa_verified()) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  SELECT * INTO m FROM public.platform_messages WHERE id = _id AND created_by = auth.uid() FOR UPDATE;
  IF NOT FOUND OR m.status <> 'sending' THEN RAISE EXCEPTION 'message_not_open'; END IF;
  IF _sent < 0 OR _failed < 0 OR _sent + _failed > m.recipient_count THEN RAISE EXCEPTION 'invalid_counts'; END IF;
  UPDATE public.platform_messages SET sent_count = _sent, failed_count = _failed, finished_at = now(),
    status = CASE WHEN _sent = 0 THEN 'failed' WHEN _sent < m.recipient_count THEN 'partial' ELSE 'sent' END
  WHERE id = _id;
  INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
  VALUES (NULL, auth.uid(), 'platform.message_finished', 'platform_message', _id::text,
          jsonb_build_object('sent', _sent, 'failed', _failed, 'recipients', m.recipient_count));
END $$;
REVOKE ALL ON FUNCTION public.finish_platform_message(uuid, int, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.finish_platform_message(uuid, int, int) TO authenticated;
