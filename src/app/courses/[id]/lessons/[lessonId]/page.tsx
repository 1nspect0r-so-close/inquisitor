import { notFound } from 'next/navigation'
import { LessonWorkspace } from '../../../../../components/features/LessonWorkspace'
import { getSupabaseClient } from '../../../../../lib/supabase'
import {
  mapDbCourse,
  mapDbLesson,
  mapDbModule,
} from '../../../../../lib/supabaseMappers'
import type { DbCourse, DbLesson, DbModule } from '../../../../../lib/types'

interface LessonPageProps {
  params: Promise<{ id: string; lessonId: string }>
}

export const dynamic = 'force-dynamic'

export default async function LessonPage({ params }: LessonPageProps) {
  const { id, lessonId } = await params
  const supabase = getSupabaseClient()
  const { data: lessonData, error: lessonError } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', lessonId)
    .maybeSingle()

  if (lessonError) {
    console.error('Failed to load lesson from Supabase:', lessonError)
    throw new Error('Не удалось загрузить урок.')
  }
  if (!lessonData) notFound()

  const dbLesson = lessonData as DbLesson
  const { data: moduleData, error: moduleError } = await supabase
    .from('modules')
    .select('*')
    .eq('id', dbLesson.module_id)
    .maybeSingle()

  if (moduleError) {
    console.error('Failed to load lesson module from Supabase:', moduleError)
    throw new Error('Не удалось загрузить блок урока.')
  }
  if (!moduleData) notFound()

  const dbLessonModule = moduleData as DbModule
  if (dbLessonModule.course_id !== id) notFound()

  const { data: courseData, error: courseError } = await supabase
    .from('courses')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (courseError) {
    console.error('Failed to load lesson course from Supabase:', courseError)
    throw new Error('Не удалось загрузить курс урока.')
  }
  if (!courseData) notFound()

  const { data: modulesData, error: modulesError } = await supabase
    .from('modules')
    .select('*')
    .eq('course_id', id)

  if (modulesError) {
    console.error('Failed to load lesson course modules from Supabase:', modulesError)
    throw new Error('Не удалось загрузить блоки курса.')
  }

  const dbModules = (modulesData ?? []) as DbModule[]
  const moduleIds = dbModules.map((module) => module.id)
  let dbLessons: DbLesson[] = []

  if (moduleIds.length > 0) {
    const { data: lessonsData, error: lessonsError } = await supabase
      .from('lessons')
      .select('*')
      .in('module_id', moduleIds)

    if (lessonsError) {
      console.error('Failed to load lesson list from Supabase:', lessonsError)
      throw new Error('Не удалось загрузить список уроков.')
    }

    dbLessons = (lessonsData ?? []) as DbLesson[]
  }

  const lessons = dbLessons.map(mapDbLesson)
  const lesson = mapDbLesson(dbLesson)

  return (
    <LessonWorkspace
      course={mapDbCourse(courseData as DbCourse)}
      key={lesson.id}
      lesson={lesson}
      lessons={lessons}
      modules={dbModules.map(mapDbModule)}
    />
  )
}
