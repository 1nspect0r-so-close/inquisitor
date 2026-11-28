'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Plus, RefreshCw } from 'lucide-react'
import { AdminCourseForm } from '../../components/features/AdminCourseForm'
import { CourseIcon } from '../../components/features/CourseIcon'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Skeleton } from '../../components/ui/Skeleton'
import type { DbCourse } from '../../lib/types'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'

export default function AdminDashboardPage() {
  const [courses, setCourses] = useState<DbCourse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isCourseFormOpen, setIsCourseFormOpen] = useState(false)

  const refreshCourses = useCallback(async () => {
    setLoadError('')

    try {
      const { data, error } = await getSupabaseBrowserClient()
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Failed to load admin courses:', error)
        setLoadError(`Не удалось загрузить курсы: ${error.message}`)
        return
      }

      setCourses((data ?? []) as DbCourse[])
    } catch (error) {
      console.error('Failed to load admin courses:', error)
      setLoadError('Не удалось связаться с Supabase. Попробуйте ещё раз.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // The effect starts an async Supabase request; its result updates page state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshCourses()
  }, [refreshCourses])

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">Управление содержимым</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-100">Курсы</h2>
        </div>
        <Button
          className="gap-2 self-start sm:self-auto"
          onClick={() => setIsCourseFormOpen(true)}
        >
          <Plus aria-hidden="true" size={18} />
          Добавить курс
        </Button>
      </div>

      {loadError && (
        <Card className="flex flex-col gap-3 border-red-500/30 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-300" role="alert">
            {loadError}
          </p>
          <Button
            className="gap-2 self-start sm:self-auto"
            onClick={() => void refreshCourses()}
            size="sm"
            variant="outline"
          >
            <RefreshCw aria-hidden="true" size={15} />
            Повторить
          </Button>
        </Card>
      )}

      <Card className="overflow-hidden p-0">
        {isLoading ? (
          <div
            aria-busy="true"
            aria-label="Загрузка курсов"
            className="space-y-3 p-5"
            role="status"
          >
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton className="h-14 w-full" key={index} />
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-slate-700 bg-slate-900/60 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-4 font-medium">Курс</th>
                  <th className="px-5 py-4 font-medium">Преподаватель</th>
                  <th className="px-5 py-4 font-medium">Теги</th>
                  <th className="px-5 py-4 font-medium">Создан</th>
                  <th className="px-5 py-4 text-right font-medium">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {courses.map((course) => (
                  <tr className="transition-colors hover:bg-slate-900/40" key={course.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <CourseIcon
                          className="h-11 w-11 shrink-0 rounded-xl"
                          subject={course.subject ?? undefined}
                          title={course.title}
                        />
                        <div>
                          <span className="font-medium text-slate-100">
                            {course.title}
                          </span>
                          <p className="mt-1 text-xs text-slate-400">
                            {course.subject || 'Предмет не указан'}
                            {course.exam_type ? ` · ${course.exam_type}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      {course.teacher || '—'}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(course.tags ?? []).length > 0 ? (
                          course.tags.map((tag) => (
                            <span
                              className="rounded-full bg-slate-700 px-2 py-1 text-xs text-slate-300"
                              key={tag}
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-400">
                      {course.created_at
                        ? new Date(course.created_at).toLocaleDateString('ru-RU')
                        : '—'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-indigo-400/50 hover:bg-indigo-500/10"
                        href={`/admin/courses/${course.id}`}
                      >
                        Управление уроками
                        <ArrowUpRight aria-hidden="true" size={15} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-14 text-center">
            <h3 className="font-semibold text-slate-100">Курсов пока нет</h3>
            <p className="mt-2 text-sm text-slate-400">
              Добавьте первый курс, чтобы начать наполнять платформу.
            </p>
          </div>
        )}
      </Card>

      {isCourseFormOpen && (
        <AdminCourseForm
          onClose={() => setIsCourseFormOpen(false)}
          onSaved={refreshCourses}
        />
      )}
    </section>
  )
}
