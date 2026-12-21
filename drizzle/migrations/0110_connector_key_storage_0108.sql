-- PROPOSED migration 0108: encrypted key storage for read-only data sources.
-- Owner decision 21 Dec 2026: Stripe, HubSpot and Google must really connect at launch.
-- Replaces the placeholder functions of drizzle 0060. A key is stored only as ciphertext, encrypted with a
-- per-connection key derived from the server proof. The database holds only the hash of that proof, so a
-- copy of the database alone cannot decrypt a key, and no app role can read connector_credentials at all.
-- Only the app server acting for a signed-in workspace admin can store or remove a key, and only the app
-- server acting for a workspace member can read one. Replacing the server proof makes stored keys
-- unreadable: affected data sources then show as not connected and are connected again by an admin.
-- No existing rows are changed. Idempotent.

ALTER TABLE public.connector_credentials ADD COLUMN IF NOT EXISTS ciphertext bytea;
COMMENT ON COLUMN public.connector_credentials.secret_id IS 'DEPRECATED: replaced by ciphertext; holds a random placeholder.';
REVOKE ALL ON public.connector_credentials FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.connector_credential_key(_connection uuid, _proof text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT encode(extensions.hmac(convert_to('connector-credential:' || _connection::text, 'UTF8'), convert_to(_proof, 'UTF8'), 'sha256'), 'hex')
$$;
REVOKE ALL ON FUNCTION public.connector_credential_key(uuid, text) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.store_connector_credential_verified(
  _workspace uuid, _connector text, _secret text, _scopes text[], _expires timestamptz,
  _account_label text, _config jsonb, _proof text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE w public.workspaces%ROWTYPE; req text[]; st text; conn uuid; sealed bytea;
BEGIN
  PERFORM public.verify_ai_accounting(_proof);
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  req := public.connector_required_scopes(_connector);
  IF req IS NULL THEN RAISE EXCEPTION 'Unknown read-only connector'; END IF;
  SELECT * INTO w FROM public.workspaces WHERE id = _workspace;
  IF NOT FOUND OR NOT public.has_workspace_role(_workspace, 'admin') THEN RAISE EXCEPTION 'Only workspace administrators can connect data sources'; END IF;
  IF _secret IS NULL OR length(_secret) < 10 OR length(_secret) > 8000 THEN RAISE EXCEPTION 'Credential is not valid'; END IF;
  IF _config IS NOT NULL AND (jsonb_typeof(_config) <> 'object' OR length(_config::text) > 2000) THEN RAISE EXCEPTION 'Connection settings are not valid'; END IF;
  st := CASE WHEN coalesce(_scopes, '{}') @> req THEN 'connected' ELSE 'insufficient_scope' END;
  INSERT INTO public.connector_connections(org_id, workspace_id, connector_key, status, config, scopes, expires_at, account_label, last_checked_at, last_error)
  VALUES (w.org_id, w.id, _connector, st, coalesce(_config, '{}'), coalesce(_scopes, '{}'), _expires, left(_account_label, 120), now(), NULL)
  ON CONFLICT (org_id, workspace_id, connector_key) DO UPDATE SET status = EXCLUDED.status, config = EXCLUDED.config,
    scopes = EXCLUDED.scopes, expires_at = EXCLUDED.expires_at, account_label = EXCLUDED.account_label, last_checked_at = now(), last_error = NULL
  RETURNING id INTO conn;
  sealed := extensions.pgp_sym_encrypt(_secret, public.connector_credential_key(conn, _proof), 'cipher-algo=aes256');
  INSERT INTO public.connector_credentials(connection_id, secret_id, ciphertext, created_by)
  VALUES (conn, gen_random_uuid(), sealed, auth.uid())
  ON CONFLICT (connection_id) DO UPDATE SET ciphertext = EXCLUDED.ciphertext, updated_at = now();
  INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
  VALUES (w.org_id, auth.uid(), 'connector.connected', 'connector', _connector, jsonb_build_object('workspace_id', w.id, 'status', st, 'scopes', coalesce(_scopes, '{}')));
  RETURN jsonb_build_object('status', st, 'missing_scopes', (SELECT coalesce(array_agg(s), '{}') FROM unnest(req) s WHERE NOT (s = ANY (coalesce(_scopes, '{}')))));
END $$;

CREATE OR REPLACE FUNCTION public.read_connector_credential_verified(_workspace uuid, _connector text, _proof text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.connector_connections%ROWTYPE; sealed bytea; s text;
BEGIN
  PERFORM public.verify_ai_accounting(_proof);
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF NOT public.has_workspace_role(_workspace, 'member') THEN RAISE EXCEPTION 'Data source unavailable'; END IF;
  SELECT * INTO c FROM public.connector_connections WHERE workspace_id = _workspace AND connector_key = _connector;
  IF NOT FOUND THEN RAISE EXCEPTION 'Data source is not connected'; END IF;
  SELECT k.ciphertext INTO sealed FROM public.connector_credentials k WHERE k.connection_id = c.id;
  IF sealed IS NULL THEN RAISE EXCEPTION 'Data source is not connected'; END IF;
  BEGIN
    s := extensions.pgp_sym_decrypt(sealed, public.connector_credential_key(c.id, _proof));
  EXCEPTION WHEN OTHERS THEN
    -- Sealed under an earlier server proof: unreadable by design, never a partial or guessed value.
    RAISE EXCEPTION 'Data source is not connected';
  END;
  IF s IS NULL THEN RAISE EXCEPTION 'Data source is not connected'; END IF;
  RETURN jsonb_build_object('secret', s, 'status', c.status, 'scopes', c.scopes, 'expires_at', c.expires_at, 'config', c.config);
END $$;

-- Unchanged from drizzle 0060, repeated so every environment has the same body: removing deletes the key.
CREATE OR REPLACE FUNCTION public.disconnect_connector_verified(_workspace uuid, _connector text, _proof text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.connector_connections%ROWTYPE; k public.connector_credentials%ROWTYPE;
BEGIN
  PERFORM public.verify_ai_accounting(_proof);
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF NOT public.has_workspace_role(_workspace, 'admin') THEN RAISE EXCEPTION 'Only workspace administrators can disconnect data sources'; END IF;
  SELECT * INTO c FROM public.connector_connections WHERE workspace_id = _workspace AND connector_key = _connector FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  SELECT * INTO k FROM public.connector_credentials WHERE connection_id = c.id;
  IF FOUND THEN DELETE FROM public.connector_credentials WHERE connection_id = c.id; END IF;
  UPDATE public.connector_connections SET status = 'not_configured', scopes = '{}', expires_at = NULL, account_label = NULL, config = '{}', last_error = NULL, last_checked_at = now() WHERE id = c.id;
  INSERT INTO public.audit_logs(org_id, actor_id, action, target_type, target_id, metadata)
  VALUES (c.org_id, auth.uid(), 'connector.disconnected', 'connector', _connector, jsonb_build_object('workspace_id', _workspace));
END $$;

DO $grants$
DECLARE f text;
BEGIN
  FOREACH f IN ARRAY ARRAY[
    'public.store_connector_credential_verified(uuid,text,text,text[],timestamptz,text,jsonb,text)',
    'public.read_connector_credential_verified(uuid,text,text)',
    'public.disconnect_connector_verified(uuid,text,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated', f);
  END LOOP;
END $grants$;
