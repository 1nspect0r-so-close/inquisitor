'use client'

import { useState } from 'react'
import { Search, SearchX } from 'lucide-react'
import Link from 'next/link'
import { CourseCard } from './CourseCard'
import { Input } from '../ui/Input'
import type { Course } from '../../lib/types'

interface CoursesCatalogProps {
  courses: Course[]
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: { href: string; label: string }
}

export function CoursesCatalog({
  courses,
  emptyTitle = 'Ничего не найдено',
  emptyDescription = 'Попробуйте изменить поисковый запрос.',
  emptyAction,
}: CoursesCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [hiddenCourseIds, setHiddenCourseIds] = useState<string[]>([])
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('ru')

  const visibleCourses = courses.filter((course) => {
    if (hiddenCourseIds.includes(course.id)) return false
    if (!normalizedQuery) return true

    return course.title.toLocaleLowerCase('ru').includes(normalizedQuery)
  })

  function hideCourse(courseId: string) {
    setHiddenCourseIds((currentIds) => [...currentIds, courseId])
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
          Мои курсы
        </h1>

        <div className="relative w-full sm:max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            strokeWidth={1.5}
          />
          <Input
            aria-label="Поиск курсов"
            className="pl-10"
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Поиск курсов"
            type="search"
            value={searchQuery}
          />
        </div>
      </div>

      {visibleCourses.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleCourses.map((course) => (
            <CourseCard course={course} key={course.id} onHide={hideCourse} />
          ))}
        </div>
      ) : (
        <div
          className="flex flex-1 flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-slate-800/50 px-6 py-12 text-center backdrop-blur-md"
          role="status"
        >
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-300">
            <SearchX aria-hidden="true" size={32} strokeWidth={1.5} />
          </div>
          <h2 className="text-lg font-semibold text-slate-100">
            {courses.length === 0 ? emptyTitle : 'Ничего не найдено'}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {courses.length === 0
              ? emptyDescription
              : 'Попробуйте изменить поисковый запрос.'}
          </p>
          {courses.length === 0 && emptyAction && (
            <Link
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-indigo-400 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
              href={emptyAction.href}
            >
              {emptyAction.label}
            </Link>
          )}
        </div>
      )}
    </section>
  )
}
