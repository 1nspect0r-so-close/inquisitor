BEGIN;

DO $$
DECLARE
  foreign_key record;
BEGIN
  FOR foreign_key IN
    SELECT conrelid::regclass AS table_name, conname
    FROM pg_constraint
    WHERE contype = 'f'
      AND (
        (conrelid = 'public.modules'::regclass
          AND confrelid = 'public.courses'::regclass)
        OR (conrelid = 'public.lessons'::regclass
          AND confrelid = 'public.modules'::regclass)
        OR (conrelid = 'public.student_courses'::regclass
          AND confrelid = 'public.courses'::regclass)
        OR (conrelid = 'public.student_courses'::regclass
          AND confrelid = 'public.students'::regclass)
      )
  LOOP
    EXECUTE format(
      'ALTER TABLE %s DROP CONSTRAINT %I',
      foreign_key.table_name,
      foreign_key.conname
    );
  END LOOP;
END;
$$;

ALTER TABLE public.modules
  ADD CONSTRAINT modules_course_id_fkey
  FOREIGN KEY (course_id)
  REFERENCES public.courses (id)
  ON DELETE CASCADE;

ALTER TABLE public.lessons
  ADD CONSTRAINT lessons_module_id_fkey
  FOREIGN KEY (module_id)
  REFERENCES public.modules (id)
  ON DELETE CASCADE;

ALTER TABLE public.student_courses
  ADD CONSTRAINT student_courses_course_id_fkey
  FOREIGN KEY (course_id)
  REFERENCES public.courses (id)
  ON DELETE CASCADE,
  ADD CONSTRAINT student_courses_student_id_fkey
  FOREIGN KEY (student_id)
  REFERENCES public.students (id)
  ON DELETE CASCADE;

COMMIT;
