import { CoursesCatalog } from '../components/features/CoursesCatalog'
import { getSupabaseClient } from '../lib/supabase'
import { mapDbCourse } from '../lib/supabaseMappers'
import { selectedStudentCookieName } from '../lib/studentSelection'
import type { DbCourse } from '../lib/types'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

export default async function MyCoursesPage() {
  const cookieStore = await cookies()
  const selectedStudentId = cookieStore.get(selectedStudentCookieName)?.value

  if (!selectedStudentId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(selectedStudentId)) {
    return (
      <CoursesCatalog
        courses={[]}
        emptyDescription="Выберите ученика в меню сверху, чтобы увидеть назначенные ему курсы."
        emptyTitle="Сначала выберите ученика"
      />
    )
  }

  const supabase = getSupabaseClient()
  const { data: assignments, error: assignmentsError } = await supabase
    .from('student_courses')
    .select('course_id')
    .eq('student_id', selectedStudentId)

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
        emptyTitle="Пока нет назначенных курсов"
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
