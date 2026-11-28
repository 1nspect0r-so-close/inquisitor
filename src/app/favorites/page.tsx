'use client'

import Link from 'next/link'
import { Star } from 'lucide-react'
import { CourseCard } from '../../components/features/CourseCard'
import { Card } from '../../components/ui/Card'
import { useAppStore, useStoreHydrated } from '../../lib/store'
import { useEffect, useState } from 'react'
import type { Course, CourseDetails, Lesson, Module } from '../../lib/types'

export default function FavoritesPage() {
  const favorites = useAppStore((state) => state.favorites)
  const toggleFavorite = useAppStore((state) => state.toggleFavorite)
  const isLoaded = useStoreHydrated()
  const [courses, setCourses] = useState<Course[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [modules, setModules] = useState<Module[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadFavoritesData() {
      try {
        const coursesResponse = await fetch('/api/courses', {
          signal: controller.signal,
        })

        if (!coursesResponse.ok) throw new Error('Failed to load courses')

        const courseList = (await coursesResponse.json()) as Course[]
        const detailResponses = await Promise.all(
          courseList.map((course) =>
            fetch(`/api/courses/${encodeURIComponent(course.id)}`, {
              signal: controller.signal,
            }),
          ),
        )

        if (detailResponses.some((response) => !response.ok)) {
          throw new Error('Failed to load course details')
        }

        const courseDetails = (await Promise.all(
          detailResponses.map((response) => response.json()),
        )) as CourseDetails[]

        if (!controller.signal.aborted) {
          setCourses(courseDetails.map((details) => details.course))
          setLessons(courseDetails.flatMap((details) => details.lessons))
          setModules(courseDetails.flatMap((details) => details.modules))
        }
      } catch {
        if (!controller.signal.aborted) setLoadError(true)
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadFavoritesData()
    return () => controller.abort()
  }, [])

  const favoriteCourses = courses.filter((course) =>
    favorites.includes(course.id),
  )
  const favoriteLessons = lessons.flatMap((lesson) => {
    if (!favorites.includes(lesson.id)) return []

    const courseModule = modules.find((item) => item.id === lesson.moduleId)
    if (!courseModule) return []

    const course = courses.find((item) => item.id === courseModule.courseId)
    if (!course) return []

    return [{ lesson, module: courseModule, course }]
  })
  const hasFavorites =
    favoriteCourses.length > 0 || favoriteLessons.length > 0

  return (
    <section className="flex flex-1 flex-col gap-6">
      <h1 className="bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
        Избранное
      </h1>

      {!isLoaded || isLoading ? (
        <p className="py-12 text-center text-sm text-slate-400" role="status">
          Загружаем избранное...
        </p>
      ) : loadError ? (
        <p className="py-12 text-center text-sm text-red-300" role="alert">
          Не удалось загрузить избранное. Попробуйте обновить страницу.
        </p>
      ) : hasFavorites ? (
        <div className="space-y-8">
          {favoriteCourses.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-100">Курсы</h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {favoriteCourses.map((course) => (
                  <CourseCard course={course} key={course.id} />
                ))}
              </div>
            </section>
          )}

          {favoriteLessons.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-100">Уроки</h2>
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {favoriteLessons.map(({ course, lesson, module }) => (
                  <Card
                    className="flex items-center justify-between gap-4 border-slate-700/50 bg-slate-800/50 p-4 backdrop-blur-md"
                    key={lesson.id}
                  >
                    <Link
                      className="min-w-0 flex-1"
                      href={`/courses/${course.id}/lessons/${lesson.id}`}
                    >
                      <span className="block truncate font-medium text-slate-100">
                        {lesson.title}
                      </span>
                      <span className="mt-1 block truncate text-sm text-slate-400">
                        {course.title} · {module.title}
                      </span>
                    </Link>
                    <button
                      aria-label={`Убрать урок «${lesson.title}» из избранного`}
                      className="shrink-0 rounded-lg p-2 text-indigo-300 transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-700 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
                      onClick={() => toggleFavorite(lesson.id)}
                      type="button"
                    >
                      <Star
                        aria-hidden="true"
                        fill="currentColor"
                        size={18}
                        strokeWidth={1.5}
                      />
                    </button>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div
          className="flex flex-1 flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-slate-800/50 px-6 py-12 text-center backdrop-blur-md"
          role="status"
        >
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-300">
            <Star aria-hidden="true" size={32} strokeWidth={1.5} />
          </div>
          <h2 className="text-lg font-semibold text-slate-100">
            Вы пока не добавили курсы в избранное
          </h2>
          <p className="mt-2 max-w-sm text-sm text-slate-400">
            Добавляйте понравившиеся курсы и уроки, чтобы быстро находить их здесь.
          </p>
          <Link
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:from-indigo-400 hover:to-blue-400 hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            href="/"
          >
            Перейти в каталог
          </Link>
        </div>
      )}
    </section>
  )
}
