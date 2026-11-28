'use client'

import Link from 'next/link'
import { Star } from 'lucide-react'
import { CourseIcon } from './CourseIcon'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { cn } from '../../lib/utils'
import { useAppStore } from '../../lib/store'
import type { Course } from '../../lib/types'

export interface CourseCardProps {
  course: Course
  onHide?: (courseId: string) => void
}

export function CourseCard({ course, onHide }: CourseCardProps) {
  const examType =
    course.examType ??
    course.tags.find((tag) => ['ЕГЭ', 'ОГЭ', 'ВПР'].includes(tag.toUpperCase()))
  const visibleTags = course.tags.filter((tag) => tag !== examType)
  const subtitle = [course.subject, course.teacher].filter(Boolean).join(' · ')
  const isFavorite = useAppStore((state) => state.favorites.includes(course.id))
  const toggleFavorite = useAppStore((state) => state.toggleFavorite)

  return (
    <div className="relative h-full">
      <Link
        aria-label={`Открыть курс «${course.title}»`}
        className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        href={`/courses/${course.id}`}
      >
        <Card
          className={cn(
            'relative h-full min-h-44 overflow-hidden border-slate-700/50 bg-slate-800/50 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/50 hover:bg-slate-800/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:z-10',
            'pb-14',
          )}
        >
          <div className="flex h-full gap-4">
            <CourseIcon
              className="h-28 w-28 shrink-0 rounded-xl"
              subject={course.subject}
              title={course.title}
            />

            <div className="min-w-0 flex-1 pr-12">
              <h2 className="line-clamp-2 text-lg font-semibold text-slate-100">
                {course.title}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {subtitle || 'Курс'}
              </p>
              {visibleTags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {visibleTags.map((tag) => (
                    <span
                      className="rounded-full bg-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200"
                      key={tag}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {examType && (
            <span className="absolute right-4 top-4 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-300">
              {examType}
            </span>
          )}
        </Card>
      </Link>

      <Button
        aria-label={
          isFavorite
            ? `Убрать курс «${course.title}» из избранного`
            : `Добавить курс «${course.title}» в избранное`
        }
        aria-pressed={isFavorite}
        className="absolute bottom-3 left-3 z-10 h-9 w-9 p-0"
        onClick={() => toggleFavorite(course.id)}
        size="sm"
        variant={isFavorite ? 'primary' : 'ghost'}
      >
        <Star
          aria-hidden="true"
          fill={isFavorite ? 'currentColor' : 'none'}
          size={18}
          strokeWidth={1.5}
        />
      </Button>

      {onHide && (
        <Button
          aria-label={`Скрыть курс «${course.title}»`}
          className="absolute bottom-3 right-3 z-10"
          onClick={() => onHide(course.id)}
          size="sm"
          variant="ghost"
        >
          Скрыть
        </Button>
      )}
    </div>
  )
}
