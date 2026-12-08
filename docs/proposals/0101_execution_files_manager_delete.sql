-- PROPOSED migration 0101: a workspace admin who removes a shared file note can also remove the stored file,
-- so a removed attachment no longer lingers in storage. Uploaders keep deleting their own files.
DROP POLICY IF EXISTS execution_files_delete ON storage.objects;
CREATE POLICY execution_files_delete ON storage.objects FOR DELETE TO authenticated USING(
  bucket_id='execution-files'
  AND public.document_path_access(name,'member')
  AND (owner_id=auth.uid()::text OR public.document_path_access(name,'admin'))
);
