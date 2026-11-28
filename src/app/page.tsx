import { CoursesCatalog } from '../components/features/CoursesCatalog'
import { getSupabaseClient } from '../lib/supabase'
import { mapDbCourse } from '../lib/supabaseMappers'
import type { DbCourse } from '../lib/types'

export const dynamic = 'force-dynamic'

export default async function MyCoursesPage() {
  const supabase = await getSupabaseClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError && userError.name !== 'AuthSessionMissingError') {
    console.error('Failed to validate the current user:', userError)
    throw new Error('Не удалось проверить аккаунт.')
  }

  if (!user) {
    return (
      <CoursesCatalog
        courses={[]}
        emptyAction={{ href: '/login', label: 'Войти' }}
        emptyDescription="Пожалуйста, войдите в аккаунт, чтобы увидеть ваши курсы."
        emptyTitle="Войти в аккаунт"
      />
    )
  }

  const { data: student, error: studentError } = await supabase
    .from('students')
    .select('id')
    .eq('auth_id', user.id)
    .maybeSingle()

  if (studentError) {
    console.error('Failed to find the student profile:', studentError)
    throw new Error('Не удалось загрузить профиль ученика.')
  }

  if (!student) {
    return (
      <CoursesCatalog
        courses={[]}
        emptyDescription="Попросите администратора назначить вам курсы."
        emptyTitle="У вас пока нет назначенных курсов"
      />
    )
  }

  const { data: assignments, error: assignmentsError } = await supabase
    .from('student_courses')
    .select('course_id')
    .eq('student_id', student.id)

  if (assignmentsError) {
    console.error('Failed to load student course assignments:', assignmentsError)
    throw new Error('Не удалось загрузить назначенные курсы.')
  }

  const courseIds = (assignments ?? []).map((assignment) => assignment.course_id)
  if (courseIds.length === 0) {
    return (
      <CoursesCatalog
        courses={[]}
        emptyDescription="Попросите преподавателя назначить вам курсы."
        emptyTitle="У вас пока нет назначенных курсов"
      />
    )
  }

  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .in('id', courseIds)

  if (error) {
    console.error('Failed to load courses from Supabase:', error)
    throw new Error('Не удалось загрузить список курсов.')
  }

  const courses = ((data ?? []) as DbCourse[]).map((course) =>
    mapDbCourse(course),
  )

  return <CoursesCatalog courses={courses} />
}
