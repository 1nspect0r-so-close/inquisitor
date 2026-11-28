'use client'

import { useCallback, useEffect, useState } from 'react'

const COMPLETED_LESSONS_KEY = 'completed-lesson-ids'
const COMPLETED_LESSONS_UPDATED_EVENT = 'app:completed-lessons-updated'

function readCompletedLessonIds(): string[] {
  const value = window.localStorage.getItem(COMPLETED_LESSONS_KEY)
  if (value === null) return []

  const parsed: unknown = JSON.parse(value)
  if (
    !Array.isArray(parsed) ||
    !parsed.every((id): id is string => typeof id === 'string')
  ) {
    throw new Error('Stored completed lesson IDs must be a JSON string array')
  }

  return parsed
}

export function useCompletedLessons() {
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  const syncCompletedLessons = useCallback(() => {
    setCompletedLessonIds(readCompletedLessonIds())
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Read browser-only localStorage after mount.
    syncCompletedLessons()
    window.addEventListener('storage', syncCompletedLessons)
    window.addEventListener(
      COMPLETED_LESSONS_UPDATED_EVENT,
      syncCompletedLessons,
    )

    return () => {
      window.removeEventListener('storage', syncCompletedLessons)
      window.removeEventListener(
        COMPLETED_LESSONS_UPDATED_EVENT,
        syncCompletedLessons,
      )
    }
  }, [syncCompletedLessons])

  const markLessonCompleted = useCallback((lessonId: string) => {
    const currentIds = readCompletedLessonIds()
    if (currentIds.includes(lessonId)) return

    window.localStorage.setItem(
      COMPLETED_LESSONS_KEY,
      JSON.stringify([...currentIds, lessonId]),
    )
    window.dispatchEvent(new Event(COMPLETED_LESSONS_UPDATED_EVENT))
  }, [])

  return { completedLessonIds, isLoaded, markLessonCompleted }
}
