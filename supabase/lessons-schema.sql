ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS subject text,
  ADD COLUMN IF NOT EXISTS exam_type text;

ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS id uuid DEFAULT gen_random_uuid(),
  ADD COLUMN IF NOT EXISTS module_id uuid,
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS date date,
  ADD COLUMN IF NOT EXISTS time time without time zone,
  ADD COLUMN IF NOT EXISTS video_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS materials jsonb NOT NULL DEFAULT '[]'::jsonb;

DO $$
DECLARE
  lessons_id_type text;
  lessons_module_id_type text;
  modules_id_type text;
BEGIN
  SELECT udt_name
  INTO lessons_id_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'lessons'
    AND column_name = 'id';

  SELECT udt_name
  INTO lessons_module_id_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'lessons'
    AND column_name = 'module_id';

  SELECT udt_name
  INTO modules_id_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'modules'
    AND column_name = 'id';

  IF lessons_id_type IS DISTINCT FROM 'uuid'
     OR lessons_module_id_type IS DISTINCT FROM 'uuid'
     OR modules_id_type IS DISTINCT FROM 'uuid' THEN
    RAISE EXCEPTION
      'lessons.id, lessons.module_id and modules.id must be UUID (lessons.id: %, lessons.module_id: %, modules.id: %)',
      lessons_id_type,
      lessons_module_id_type,
      modules_id_type;
  END IF;
END;
$$;

ALTER TABLE public.lessons
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN materials SET DEFAULT '[]'::jsonb;

UPDATE public.lessons
SET id = gen_random_uuid()
WHERE id IS NULL;

ALTER TABLE public.lessons
  ALTER COLUMN id SET NOT NULL;

NOTIFY pgrst, 'reload schema';

SELECT table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND (
    (table_name = 'lessons' AND column_name IN (
      'id',
      'module_id',
      'title',
      'date',
      'time',
      'video_url',
      'materials'
    ))
    OR (table_name = 'courses' AND column_name IN ('subject', 'exam_type'))
  )
ORDER BY table_name, column_name;
