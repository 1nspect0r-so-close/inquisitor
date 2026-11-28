'use client'

import { useCompletedLessons } from '../../lib/hooks/useCompletedLessons'

export interface CourseProgressProps {
  lessonIds: string[]
  totalLessons: number
}

export function CourseProgress({
  lessonIds,
  totalLessons,
}: CourseProgressProps) {
  const { completedLessonIds, isLoaded } = useCompletedLessons()
  const completedCount = lessonIds.filter((lessonId) =>
    completedLessonIds.includes(lessonId),
  ).length
  const progressPercent =
    totalLessons > 0
      ? Math.min((completedCount / totalLessons) * 100, 100)
      : 0

  return (
    <section
      aria-busy={!isLoaded}
      aria-label="Прогресс курса"
      className="space-y-3"
    >
      <div className="flex items-center justify-between gap-4 text-sm">
        <h2 className="font-medium text-slate-200">
          {completedCount} из {totalLessons} уроков пройдено
        </h2>
        <span className="text-slate-400">{Math.round(progressPercent)}%</span>
      </div>
      <div
        aria-label="Прогресс курса"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={progressPercent}
        className="h-2 overflow-hidden rounded-full bg-slate-800"
        role="progressbar"
      >
        <div
          className="h-full rounded-full bg-blue-500 transition-[width]"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </section>
  )
}
