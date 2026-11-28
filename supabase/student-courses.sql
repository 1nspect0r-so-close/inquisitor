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

ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS auth_id uuid,
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'student';

UPDATE public.students
SET role = 'student'
WHERE role IS NULL;

ALTER TABLE public.students
  ALTER COLUMN role SET DEFAULT 'student',
  ALTER COLUMN role SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'students_auth_id_fkey'
      AND conrelid = 'public.students'::regclass
  ) THEN
    ALTER TABLE public.students
      ADD CONSTRAINT students_auth_id_fkey
      FOREIGN KEY (auth_id) REFERENCES auth.users (id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'students_role_check'
      AND conrelid = 'public.students'::regclass
  ) THEN
    ALTER TABLE public.students
      ADD CONSTRAINT students_role_check
      CHECK (role IN ('student', 'admin'));
  END IF;
END;
$$;

WITH email_matches AS (
  SELECT
    student.id AS student_id,
    auth_user.id AS auth_id,
    row_number() OVER (PARTITION BY auth_user.id ORDER BY student.id) AS user_match,
    row_number() OVER (PARTITION BY student.id ORDER BY auth_user.id) AS student_match
  FROM public.students AS student
  JOIN auth.users AS auth_user
    ON lower(student.email) = lower(auth_user.email)
  WHERE student.auth_id IS NULL
)
UPDATE public.students AS student
SET auth_id = email_matches.auth_id
FROM email_matches
WHERE student.id = email_matches.student_id
  AND email_matches.user_match = 1
  AND email_matches.student_match = 1;

CREATE UNIQUE INDEX IF NOT EXISTS students_auth_id_key
  ON public.students (auth_id)
  WHERE auth_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.student_courses (
  student_id uuid NOT NULL REFERENCES public.students (id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses (id) ON DELETE CASCADE,
  PRIMARY KEY (student_id, course_id)
);

CREATE INDEX IF NOT EXISTS student_courses_course_id_idx
  ON public.student_courses (course_id);

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  existing_student_id uuid;
  existing_auth_id uuid;
  student_name text;
BEGIN
  IF NEW.email IS NULL THEN
    RAISE EXCEPTION 'Email is required to create a student profile';
  END IF;

  student_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(split_part(NEW.email, '@', 1), ''),
    'Ученик'
  );

  SELECT id, auth_id
  INTO existing_student_id, existing_auth_id
  FROM public.students
  WHERE lower(email) = lower(NEW.email)
  ORDER BY id
  LIMIT 1;

  IF existing_student_id IS NOT NULL THEN
    IF existing_auth_id IS NOT NULL AND existing_auth_id <> NEW.id THEN
      RAISE EXCEPTION 'This email is already linked to another Auth user';
    END IF;

    UPDATE public.students
    SET auth_id = NEW.id
    WHERE id = existing_student_id;
  ELSE
    INSERT INTO public.students (auth_id, name, email)
    VALUES (NEW.id, student_name, lower(NEW.email));
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.students
    WHERE auth_id = (SELECT auth.uid())
      AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.current_student_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT id
  FROM public.students
  WHERE auth_id = (SELECT auth.uid())
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.has_course_access(target_course_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.is_admin() OR EXISTS (
    SELECT 1
    FROM public.student_courses AS assignment
    JOIN public.students AS student ON student.id = assignment.student_id
    WHERE assignment.course_id = target_course_id
      AND student.auth_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.current_student_id() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.has_course_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_student_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_course_access(uuid) TO authenticated;

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  policy_record record;
BEGIN
  FOR policy_record IN
    SELECT tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('courses', 'modules', 'lessons', 'students', 'student_courses')
  LOOP
    EXECUTE format(
      'DROP POLICY %I ON public.%I',
      policy_record.policyname,
      policy_record.tablename
    );
  END LOOP;
END;
$$;

CREATE POLICY students_read_self_or_admin
  ON public.students FOR SELECT TO authenticated
  USING (auth_id = (SELECT auth.uid()) OR public.is_admin());
CREATE POLICY students_admin_manage
  ON public.students FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY student_courses_read_own_or_admin
  ON public.student_courses FOR SELECT TO authenticated
  USING (
    student_id = public.current_student_id()
    OR public.is_admin()
  );
CREATE POLICY student_courses_admin_manage
  ON public.student_courses FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY courses_read_assigned_or_admin
  ON public.courses FOR SELECT TO authenticated
  USING (public.has_course_access(id));
CREATE POLICY courses_admin_manage
  ON public.courses FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY modules_read_assigned_or_admin
  ON public.modules FOR SELECT TO authenticated
  USING (public.has_course_access(course_id));
CREATE POLICY modules_admin_manage
  ON public.modules FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY lessons_read_assigned_or_admin
  ON public.lessons FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.modules AS lesson_module
      WHERE lesson_module.id = module_id
        AND public.has_course_access(lesson_module.course_id)
    )
  );
CREATE POLICY lessons_admin_manage
  ON public.lessons FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

REVOKE ALL ON public.students FROM PUBLIC, anon;
REVOKE ALL ON public.student_courses FROM PUBLIC, anon;
REVOKE ALL ON public.courses FROM PUBLIC, anon;
REVOKE ALL ON public.modules FROM PUBLIC, anon;
REVOKE ALL ON public.lessons FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_courses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.courses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.modules TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lessons TO authenticated;

CREATE OR REPLACE FUNCTION public.set_course_students(
  p_course_id uuid,
  p_student_ids uuid[]
)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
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

REVOKE ALL ON FUNCTION public.set_course_students(uuid, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_course_students(uuid, uuid[])
  TO authenticated;

-- After registering your account, grant yourself administrator access:
-- UPDATE public.students
-- SET role = 'admin'
-- WHERE auth_id = (
--   SELECT id FROM auth.users WHERE lower(email) = lower('you@example.com')
-- );

COMMIT;

NOTIFY pgrst, 'reload schema';
