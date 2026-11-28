'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Plus, RefreshCw } from 'lucide-react'
import { AdminLessonForm } from '../../../../components/features/AdminLessonForm'
import { AdminModuleForm } from '../../../../components/features/AdminModuleForm'
import { AdminCourseStudentsForm } from '../../../../components/features/AdminCourseStudentsForm'
import { Button } from '../../../../components/ui/Button'
import { Card } from '../../../../components/ui/Card'
import { Skeleton } from '../../../../components/ui/Skeleton'
import { getSupabaseBrowserClient } from '../../../../lib/supabaseBrowser'
import type { DbCourse, DbLesson, DbModule } from '../../../../lib/types'

export default function AdminCoursePage() {
  const { id } = useParams<{ id: string }>()
  const [course, setCourse] = useState<DbCourse | null>(null)
  const [modules, setModules] = useState<DbModule[]>([])
  const [lessons, setLessons] = useState<DbLesson[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isModuleFormOpen, setIsModuleFormOpen] = useState(false)
  const [isLessonFormOpen, setIsLessonFormOpen] = useState(false)
  const [isStudentFormOpen, setIsStudentFormOpen] = useState(false)

  const refreshCourseData = useCallback(async () => {
    setLoadError('')

    try {
      const supabase = getSupabaseBrowserClient()
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (courseError) {
        console.error('Failed to load admin course:', courseError)
        setLoadError(`Не удалось загрузить курс: ${courseError.message}`)
        return
      }

      if (!courseData) {
        setCourse(null)
        setModules([])
        setLessons([])
        return
      }

      const { data: moduleData, error: modulesError } = await supabase
        .from('modules')
        .select('*')
        .eq('course_id', id)
        .order('block_number', { ascending: true })

      if (modulesError) {
        console.error('Failed to load admin modules:', modulesError)
        setLoadError(`Не удалось загрузить блоки: ${modulesError.message}`)
        return
      }

      const courseModules = (moduleData ?? []) as DbModule[]
      const moduleIds = courseModules.map((module) => module.id)
      let courseLessons: DbLesson[] = []

      if (moduleIds.length > 0) {
        const { data: lessonData, error: lessonsError } = await supabase
          .from('lessons')
          .select('*')
          .in('module_id', moduleIds)

        if (lessonsError) {
          console.error('Failed to load admin lessons:', lessonsError)
          setLoadError(`Не удалось загрузить уроки: ${lessonsError.message}`)
          return
        }

        courseLessons = (lessonData ?? []) as DbLesson[]
      }

      setCourse(courseData as DbCourse)
      setModules(courseModules)
      setLessons(courseLessons)
    } catch (error) {
      console.error('Failed to load admin course:', error)
      setLoadError('Не удалось связаться с Supabase. Попробуйте ещё раз.')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    // The effect starts an async Supabase request; its result updates page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshCourseData()
  }, [refreshCourseData])

  const moduleTitleById = new Map(
    modules.map((module) => [module.id, module.title]),
  )
  const usedBlockNumbers = new Set(
    modules
      .map((module) => module.block_number)
      .filter((blockNumber): blockNumber is number => blockNumber !== null),
  )
  const availableBlockNumbers = Array.from({ length: 8 }, (_, index) => index + 1)
    .filter((blockNumber) => !usedBlockNumbers.has(blockNumber))

  return (
    <section className="space-y-6">
      <Link
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-slate-100"
        href="/admin"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Все курсы
      </Link>

      {isLoading ? (
        <div aria-busy="true" className="space-y-4" role="status">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-52 w-full rounded-xl" />
        </div>
      ) : loadError ? (
        <Card className="space-y-4 border-red-500/30">
          <p className="text-sm text-red-300" role="alert">
            {loadError}
          </p>
          <Button
            className="gap-2"
            onClick={() => void refreshCourseData()}
            size="sm"
            variant="outline"
          >
            <RefreshCw aria-hidden="true" size={15} />
            Повторить
          </Button>
        </Card>
      ) : !course ? (
        <Card>
          <h2 className="font-semibold text-slate-100">Курс не найден</h2>
        </Card>
      ) : (
        <>
          <div>
                <p className="text-sm text-slate-400">
                  {[course.subject, course.exam_type, course.teacher]
                    .filter(Boolean)
                    .join(' · ') || 'Предмет не указан'}
                </p>
            <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-2xl font-bold text-slate-100">{course.title}</h2>
              <Button
                className="gap-2 self-start sm:self-auto"
                onClick={() => setIsStudentFormOpen(true)}
                variant="outline"
              >
                <Plus aria-hidden="true" size={17} />
                Назначить учеников
              </Button>
            </div>
          </div>

          <Card className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-100">Блоки курса</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Уроки добавляются внутрь блока.
                </p>
              </div>
              <Button
                className="gap-2 self-start sm:self-auto"
                disabled={availableBlockNumbers.length === 0}
                onClick={() => setIsModuleFormOpen(true)}
                variant="outline"
              >
                <Plus aria-hidden="true" size={17} />
                {availableBlockNumbers.length > 0
                  ? 'Добавить блок'
                  : 'Созданы все 8 блоков'}
              </Button>
            </div>
            {modules.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {modules.map((module) => (
                  <div
                    className="rounded-lg border border-slate-700 bg-slate-900/50 p-4"
                    key={module.id}
                  >
                    <p className="font-medium text-slate-100">
                      Блок {module.block_number ?? '—'}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {module.lessons_count} уроков · {module.status}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-400">
                Пока нет блоков. Создайте блок, чтобы добавить в него уроки.
              </p>
            )}
          </Card>

          <Card className="overflow-hidden p-0">
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-100">Уроки</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Всего: {lessons.length}
                </p>
              </div>
              <Button
                className="gap-2 self-start sm:self-auto"
                disabled={modules.length === 0}
                onClick={() => setIsLessonFormOpen(true)}
              >
                <Plus aria-hidden="true" size={17} />
                Добавить урок
              </Button>
            </div>

            {lessons.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="border-y border-slate-700 bg-slate-900/60 text-xs uppercase tracking-wide text-slate-400">
                    <tr>
                      <th className="px-5 py-3 font-medium">Урок</th>
                      <th className="px-5 py-3 font-medium">Блок</th>
                      <th className="px-5 py-3 font-medium">Дата</th>
                      <th className="px-5 py-3 font-medium">Время</th>
                      <th className="px-5 py-3 font-medium">Видео</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {lessons.map((lesson) => (
                      <tr className="hover:bg-slate-900/40" key={lesson.id}>
                        <td className="px-5 py-4 font-medium text-slate-100">
                          {lesson.title}
                        </td>
                        <td className="px-5 py-4 text-slate-300">
                          {moduleTitleById.get(lesson.module_id) ?? 'Блок —'}
                        </td>
                        <td className="px-5 py-4 text-slate-400">{lesson.date}</td>
                        <td className="px-5 py-4 text-slate-400">{lesson.time}</td>
                        <td className="px-5 py-4 text-slate-400">
                          {lesson.video_url ? 'Добавлено' : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="border-t border-slate-800 px-5 py-8 text-center text-sm text-slate-400">
                Уроков пока нет.
              </p>
            )}
          </Card>
        </>
      )}

      {isModuleFormOpen && course && (
        <AdminModuleForm
          availableBlockNumbers={availableBlockNumbers}
          courseId={course.id}
          onClose={() => setIsModuleFormOpen(false)}
          onSaved={refreshCourseData}
        />
      )}
      {isLessonFormOpen && modules.length > 0 && (
        <AdminLessonForm
          modules={modules}
          onClose={() => setIsLessonFormOpen(false)}
          onSaved={refreshCourseData}
        />
      )}
      {isStudentFormOpen && course && (
        <AdminCourseStudentsForm
          courseId={course.id}
          onClose={() => setIsStudentFormOpen(false)}
        />
      )}
    </section>
  )
}
