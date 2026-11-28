'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'
import { selectedStudentCookieName } from '../../lib/studentSelection'
import type { DbStudent } from '../../lib/types'

const studentStorageKey = 'ya300-selected-student'

function setSelectedStudentCookie(studentId: string) {
  const maxAge = studentId ? 60 * 60 * 24 * 365 : 0
  document.cookie = `${selectedStudentCookieName}=${encodeURIComponent(studentId)}; Path=/; Max-Age=${maxAge}; SameSite=Lax`
}

export function StudentSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const [students, setStudents] = useState<DbStudent[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [loadError, setLoadError] = useState('')
  const isAdminRoute = pathname.startsWith('/admin')

  useEffect(() => {
    if (isAdminRoute) return

    let isMounted = true

    async function loadStudents() {
      try {
        const { data, error } = await getSupabaseBrowserClient()
          .from('students')
          .select('id,name,email')
          .order('name')

        if (error) {
          console.error('Failed to load students for the header:', error)
          if (isMounted) {
            setLoadError('Не удалось загрузить список учеников')
          }
          return
        }

        if (!isMounted) return

        const availableStudents = (data ?? []) as DbStudent[]
        setStudents(availableStudents)

        const storedId = window.localStorage.getItem(studentStorageKey) ?? ''
        if (availableStudents.some((student) => student.id === storedId)) {
          setSelectedId(storedId)
          const currentCookie = document.cookie
            .split('; ')
            .find((cookie) => cookie.startsWith(`${selectedStudentCookieName}=`))
          if (currentCookie !== `${selectedStudentCookieName}=${encodeURIComponent(storedId)}`) {
            setSelectedStudentCookie(storedId)
            router.refresh()
          }
        } else if (storedId) {
          window.localStorage.removeItem(studentStorageKey)
          setSelectedStudentCookie('')
          router.refresh()
        }
      } catch (error) {
        console.error('Failed to load students for the header:', error)
        if (isMounted) {
          setLoadError('Не удалось связаться с Supabase')
        }
      }
    }

    // Load the selector options from Supabase after the header mounts.
    void loadStudents()
    return () => {
      isMounted = false
    }
  }, [isAdminRoute, router])

  if (isAdminRoute) return null

  function handleChange(studentId: string) {
    setSelectedId(studentId)

    if (studentId) {
      window.localStorage.setItem(studentStorageKey, studentId)
      setSelectedStudentCookie(studentId)
    } else {
      window.localStorage.removeItem(studentStorageKey)
      setSelectedStudentCookie('')
    }

    router.refresh()
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <label
        className="whitespace-nowrap text-[10px] text-slate-400 sm:text-xs"
        htmlFor="student-switcher"
      >
        Войти как:
      </label>
      <select
        aria-label="Войти как ученик"
        className="max-w-32 rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:max-w-44 sm:px-3 sm:text-sm"
        disabled={students.length === 0}
        id="student-switcher"
        onChange={(event) => handleChange(event.target.value)}
        title={loadError || undefined}
        value={selectedId}
      >
        <option value="">
          {loadError
            ? 'Ошибка списка'
            : students.length
              ? 'Выберите ученика'
              : 'Нет учеников'}
        </option>
        {students.map((student) => (
          <option key={student.id} value={student.id}>
            {student.name}
          </option>
        ))}
      </select>
    </div>
  )
}
