-- Rollback of 0108: key storage is switched off again (bodies of drizzle 0060). Stored ciphertext stays
-- in place but can no longer be read; an admin disconnects a data source to remove its key.
CREATE OR REPLACE FUNCTION public.store_connector_credential_verified(
  _workspace uuid, _connector text, _secret text, _scopes text[], _expires timestamptz,
  _account_label text, _config jsonb, _proof text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'Saving connection keys is not available yet';
END $$;

CREATE OR REPLACE FUNCTION public.read_connector_credential_verified(_workspace uuid, _connector text, _proof text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RAISE EXCEPTION 'Data source is not connected';
END $$;
DROP FUNCTION IF EXISTS public.connector_credential_key(uuid, text);
