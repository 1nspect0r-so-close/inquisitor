import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CourseIcon } from '../../../components/features/CourseIcon'
import { CourseProgress } from '../../../components/features/CourseProgress'
import { ModuleItem } from '../../../components/features/ModuleItem'
import { Card } from '../../../components/ui/Card'
import { getSupabaseClient } from '../../../lib/supabase'
import {
  mapDbCourse,
  mapDbLesson,
  mapDbModule,
} from '../../../lib/supabaseMappers'
import type { DbCourse, DbLesson, DbModule } from '../../../lib/types'

interface CoursePageProps {
  params: Promise<{ id: string }>
}

export const dynamic = 'force-dynamic'

export default async function CoursePage({ params }: CoursePageProps) {
  const { id } = await params
  const supabase = await getSupabaseClient()
  const { data: courseData, error: courseError } = await supabase
    .from('courses')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (courseError) {
    console.error('Failed to load course from Supabase:', courseError)
    throw new Error('Не удалось загрузить курс.')
  }
  if (!courseData) notFound()

  const { data: modulesData, error: modulesError } = await supabase
    .from('modules')
    .select('*')
    .eq('course_id', id)
    .order('block_number', { ascending: true })

  if (modulesError) {
    console.error('Failed to load course modules from Supabase:', modulesError)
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
      console.error('Failed to load course lessons from Supabase:', lessonsError)
      throw new Error('Не удалось загрузить уроки курса.')
    }

    dbLessons = (lessonsData ?? []) as DbLesson[]
  }

  const courseModules = dbModules.map(mapDbModule)
  const courseLessons = dbLessons.map(mapDbLesson)
  const totalLessons = dbModules.reduce(
    (total, module) => total + module.lessons_count,
    0,
  )
  const course = mapDbCourse(courseData as DbCourse, totalLessons)

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <nav aria-label="Хлебные крошки" className="text-sm text-slate-400">
        <Link className="transition-colors hover:text-slate-100" href="/">
          Мои курсы
        </Link>
        <span aria-hidden="true" className="mx-2">
          —
        </span>
        <span aria-current="page" className="text-slate-200">
          {course.title}
        </span>
      </nav>

      <Card className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:p-6">
        <CourseIcon
          className="h-40 w-full shrink-0 rounded-xl sm:h-36 sm:w-48"
          subject={course.subject}
          title={course.title}
        />

        <div className="min-w-0 flex-1">
          <h1 className="bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
            {course.title}
          </h1>
          <p className="mt-2 text-slate-400">{course.teacher}</p>
          {course.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {course.tags.map((tag) => (
                <span
                  className="rounded-full bg-slate-700 px-3 py-1 text-xs font-medium text-slate-200"
                  key={tag}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <p className="shrink-0 text-sm text-slate-400">доступ бессрочно</p>
      </Card>

      <CourseProgress
        lessonIds={courseLessons.map((lesson) => lesson.id)}
        totalLessons={course.totalLessons}
      />

      <section className="space-y-4">
        <h2 className="text-lg font-bold tracking-wide text-slate-100">
          ВЫБЕРИТЕ БЛОК
        </h2>
        <div className="space-y-3">
          {courseModules.map((module, index) => {
            const firstLesson = courseLessons.find(
              (lesson) => lesson.moduleId === module.id,
            )

            return (
              <ModuleItem
                courseId={course.id}
                index={index + 1}
                key={module.id}
                lessonId={firstLesson?.id}
                module={module}
              />
            )
          })}
        </div>
      </section>
    </section>
  )
}
