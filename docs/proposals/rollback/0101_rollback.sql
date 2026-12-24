-- Rollback for 0101: restores the uploader-only delete rule from 0017. No data changes.
DROP POLICY IF EXISTS execution_files_delete ON storage.objects;
CREATE POLICY execution_files_delete ON storage.objects FOR DELETE TO authenticated USING(bucket_id='execution-files' AND public.document_path_access(name,'member') AND owner_id=auth.uid()::text);
