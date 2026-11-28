'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowUpRight, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { AdminCourseForm } from '../../components/features/AdminCourseForm'
import { CourseIcon } from '../../components/features/CourseIcon'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Skeleton } from '../../components/ui/Skeleton'
import type { DbCourse } from '../../lib/types'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.055, delayChildren: 0.04 },
  },
}

const rowVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: 'easeOut' as const },
  },
}

export default function AdminDashboardPage() {
  const [courses, setCourses] = useState<DbCourse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isCourseFormOpen, setIsCourseFormOpen] = useState(false)
  const [courseToEdit, setCourseToEdit] = useState<DbCourse | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [deletingCourseId, setDeletingCourseId] = useState<string | null>(null)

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

  function closeCourseForm() {
    setIsCourseFormOpen(false)
    setCourseToEdit(null)
  }

  async function handleDeleteCourse(course: DbCourse) {
    const confirmed = window.confirm(
      `Удалить курс «${course.title}»? Все его блоки, уроки и назначения ученикам также будут удалены.`,
    )
    if (!confirmed) return

    setDeleteError('')
    setDeletingCourseId(course.id)

    try {
      const { data, error } = await getSupabaseBrowserClient()
        .from('courses')
        .delete()
        .eq('id', course.id)
        .select('id')
        .maybeSingle()

      if (error) {
        console.error('Failed to delete course:', error)
        setDeleteError(`Не удалось удалить курс: ${error.message}`)
        return
      }

      if (!data) {
        setDeleteError('Курс не найден или у вас нет прав на его удаление.')
        return
      }

      setCourses((currentCourses) =>
        currentCourses.filter((currentCourse) => currentCourse.id !== course.id),
      )
    } catch (error) {
      console.error('Failed to delete course:', error)
      setDeleteError('Не удалось связаться с Supabase. Попробуйте ещё раз.')
    } finally {
      setDeletingCourseId(null)
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">Управление содержимым</p>
          <h2 className="mt-1 bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-xl font-bold tracking-tight text-transparent">
            Курсы
          </h2>
        </div>
        <Button
          className="gap-2 self-start sm:self-auto"
          onClick={() => {
            setCourseToEdit(null)
            setIsCourseFormOpen(true)
          }}
        >
          <Plus aria-hidden="true" size={18} strokeWidth={1.5} />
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
            <RefreshCw aria-hidden="true" size={18} strokeWidth={1.5} />
            Повторить
          </Button>
        </Card>
      )}

      {deleteError && (
        <Card className="border-red-500/30">
          <p className="text-sm text-red-300" role="alert">
            {deleteError}
          </p>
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
              <motion.tbody
                animate="visible"
                className="divide-y divide-slate-800"
                initial="hidden"
                variants={listVariants}
              >
                {courses.map((course) => (
                  <motion.tr
                    className="transition-colors hover:bg-slate-900/40"
                    key={course.id}
                    variants={rowVariants}
                  >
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
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                          aria-label={`Редактировать курс ${course.title}`}
                          className="group hover:border-indigo-400/50"
                          disabled={deletingCourseId !== null}
                          onClick={() => {
                            setCourseToEdit(course)
                            setIsCourseFormOpen(true)
                          }}
                          size="sm"
                          title="Редактировать"
                          variant="outline"
                        >
                          <Pencil
                            aria-hidden="true"
                            className="transition-colors group-hover:text-indigo-300"
                            size={18}
                            strokeWidth={1.5}
                          />
                        </Button>
                        <Button
                          aria-label={`Удалить курс ${course.title}`}
                          className="group hover:border-red-400/50"
                          disabled={deletingCourseId !== null}
                          onClick={() => void handleDeleteCourse(course)}
                          size="sm"
                          title={
                            deletingCourseId === course.id
                              ? 'Удаление...'
                              : 'Удалить'
                          }
                          variant="outline"
                        >
                          <Trash2
                            aria-hidden="true"
                            className="transition-colors group-hover:text-red-400"
                            size={18}
                            strokeWidth={1.5}
                          />
                        </Button>
                        <Link
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-xs font-medium text-slate-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-400/50 hover:bg-indigo-500/10 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
                          href={`/admin/courses/${course.id}`}
                        >
                          Управление уроками
                          <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.5} />
                        </Link>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </motion.tbody>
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
          initialCourse={courseToEdit ?? undefined}
          key={courseToEdit?.id ?? 'new-course'}
          onClose={closeCourseForm}
          onSaved={refreshCourses}
        />
      )}
    </section>
  )
}
