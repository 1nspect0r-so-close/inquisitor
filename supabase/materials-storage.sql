INSERT INTO storage.buckets (id, name, public)
VALUES ('materials', 'materials', false)
ON CONFLICT (id) DO UPDATE
SET public = false;

DROP POLICY IF EXISTS materials_public_read ON storage.objects;
DROP POLICY IF EXISTS materials_auth_read ON storage.objects;
CREATE POLICY materials_auth_read
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'materials');

DROP POLICY IF EXISTS materials_anon_pdf_upload ON storage.objects;
DROP POLICY IF EXISTS materials_authenticated_pdf_upload ON storage.objects;
DROP POLICY IF EXISTS materials_admin_pdf_upload ON storage.objects;
CREATE POLICY materials_admin_pdf_upload
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'materials'
    AND public.is_admin()
    AND name ILIKE '%.pdf'
    AND metadata ->> 'mimetype' = 'application/pdf'
  );

NOTIFY pgrst, 'reload schema';
