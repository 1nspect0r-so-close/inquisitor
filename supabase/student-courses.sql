BEGIN;

ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS subject text,
  ADD COLUMN IF NOT EXISTS exam_type text;

ALTER TABLE public.modules
  ADD COLUMN IF NOT EXISTS block_number integer;

DO $$
DECLARE
  russian_course_id uuid;
  masha_module_id uuid;
BEGIN
  SELECT id
  INTO masha_module_id
  FROM public.modules
  WHERE lower(trim(title)) = lower('Маша птица')
  ORDER BY id
  LIMIT 1;

  IF masha_module_id IS NOT NULL THEN
    SELECT id
    INTO russian_course_id
    FROM public.courses
    WHERE lower(trim(title)) = lower('Русский язык')
    ORDER BY created_at NULLS FIRST
    LIMIT 1;

    IF russian_course_id IS NULL THEN
      INSERT INTO public.courses (
        title,
        teacher,
        image_url,
        tags,
        subject,
        exam_type
      )
      VALUES (
        'Русский язык',
        'Маша Птица',
        '',
        ARRAY['ЕГЭ'],
        'Русский язык',
        'ЕГЭ'
      )
      RETURNING id INTO russian_course_id;
    ELSE
      UPDATE public.courses
      SET
        subject = COALESCE(subject, 'Русский язык'),
        exam_type = COALESCE(exam_type, 'ЕГЭ'),
        teacher = CASE
          WHEN teacher IS NULL OR trim(teacher) = '' THEN 'Маша Птица'
          ELSE teacher
        END
      WHERE id = russian_course_id;
    END IF;

    UPDATE public.modules
    SET
      course_id = russian_course_id,
      title = 'Блок 1',
      block_number = 1
    WHERE id = masha_module_id;
  END IF;
END;
$$;

WITH existing_block_numbers AS (
  SELECT course_id, COALESCE(max(block_number), 0) AS highest_block_number
  FROM public.modules
  GROUP BY course_id
),
numbered_modules AS (
  SELECT
    modules.id,
    (
      existing_block_numbers.highest_block_number
      + row_number() OVER (PARTITION BY modules.course_id ORDER BY modules.id)
    )::integer AS block_number
  FROM public.modules AS modules
  JOIN existing_block_numbers
    ON existing_block_numbers.course_id = modules.course_id
  WHERE modules.block_number IS NULL
)
UPDATE public.modules AS modules
SET block_number = numbered_modules.block_number
FROM numbered_modules
WHERE modules.id = numbered_modules.id
  AND numbered_modules.block_number <= 8;

UPDATE public.courses
SET subject = CASE
  WHEN lower(title) LIKE '%русск%' THEN 'Русский язык'
  WHEN lower(title) LIKE '%мат%' THEN 'Математика'
  WHEN lower(title) LIKE '%информат%' THEN 'Информатика'
  WHEN lower(title) LIKE '%сочин%' THEN 'Итоговое сочинение'
  ELSE title
END
WHERE subject IS NULL;

UPDATE public.courses
SET exam_type = 'ЕГЭ'
WHERE exam_type IS NULL
  AND tags @> ARRAY['ЕГЭ'];

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'modules_block_number_range'
      AND conrelid = 'public.modules'::regclass
  ) THEN
    ALTER TABLE public.modules
      ADD CONSTRAINT modules_block_number_range
      CHECK (block_number BETWEEN 1 AND 8);
  END IF;
END;
$$;

CREATE UNIQUE INDEX IF NOT EXISTS modules_course_block_number_key
  ON public.modules (course_id, block_number);

CREATE TABLE IF NOT EXISTS public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS public.student_courses (
  student_id uuid NOT NULL REFERENCES public.students (id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses (id) ON DELETE CASCADE,
  PRIMARY KEY (student_id, course_id)
);

CREATE INDEX IF NOT EXISTS student_courses_course_id_idx
  ON public.student_courses (course_id);

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_courses ENABLE ROW LEVEL SECURITY;

-- Prototype only: anon can read students and manage course assignments.
DROP POLICY IF EXISTS students_prototype_read ON public.students;
CREATE POLICY students_prototype_read
  ON public.students FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS student_courses_prototype_read ON public.student_courses;
CREATE POLICY student_courses_prototype_read
  ON public.student_courses FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS student_courses_prototype_insert ON public.student_courses;
CREATE POLICY student_courses_prototype_insert
  ON public.student_courses FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS student_courses_prototype_delete ON public.student_courses;
CREATE POLICY student_courses_prototype_delete
  ON public.student_courses FOR DELETE TO anon, authenticated
  USING (true);

GRANT SELECT ON public.students TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.student_courses TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.set_course_students(
  p_course_id uuid,
  p_student_ids uuid[]
)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.student_courses
  WHERE course_id = p_course_id;

  INSERT INTO public.student_courses (course_id, student_id)
  SELECT p_course_id, selected.student_id
  FROM unnest(COALESCE(p_student_ids, ARRAY[]::uuid[])) AS selected(student_id)
  ON CONFLICT DO NOTHING;
END;
$$;

GRANT EXECUTE ON FUNCTION public.set_course_students(uuid, uuid[])
  TO anon, authenticated;

-- Add actual students from the Supabase SQL Editor, for example:
-- INSERT INTO public.students (name, email)
-- VALUES ('Иван', 'ivan@example.com'), ('Мария', 'maria@example.com')
-- ON CONFLICT (email) DO NOTHING;

COMMIT;

NOTIFY pgrst, 'reload schema';
