INSERT INTO storage.buckets (id, name, public)
VALUES ('materials', 'materials', true)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public;

DROP POLICY IF EXISTS materials_public_read ON storage.objects;
CREATE POLICY materials_public_read
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'materials');

DROP POLICY IF EXISTS materials_anon_pdf_upload ON storage.objects;
CREATE POLICY materials_anon_pdf_upload
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (
    bucket_id = 'materials'
    AND name ILIKE '%.pdf'
    AND metadata ->> 'mimetype' = 'application/pdf'
  );

NOTIFY pgrst, 'reload schema';
