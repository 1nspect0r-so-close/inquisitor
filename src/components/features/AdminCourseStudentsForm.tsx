'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'
import type { DbStudent } from '../../lib/types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Modal } from '../ui/Modal'

interface AdminCourseStudentsFormProps {
  courseId: string
  onClose: () => void
}

export function AdminCourseStudentsForm({
  courseId,
  onClose,
}: AdminCourseStudentsFormProps) {
  const [students, setStudents] = useState<DbStudent[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const loadStudents = useCallback(async () => {
    setErrorMessage('')

    try {
      const supabase = getSupabaseBrowserClient()
      const [{ data: studentData, error: studentsError }, { data: assignmentData, error: assignmentsError }] =
        await Promise.all([
          supabase
            .from('students')
            .select('id,auth_id,name,email,role')
            .order('name'),
          supabase
            .from('student_courses')
            .select('student_id')
            .eq('course_id', courseId),
        ])

      if (studentsError) {
        console.error('Failed to load students:', studentsError)
        setErrorMessage(`Не удалось загрузить учеников: ${studentsError.message}`)
        return
      }

      if (assignmentsError) {
        console.error('Failed to load student course assignments:', assignmentsError)
        setErrorMessage(
          `Не удалось загрузить назначения: ${assignmentsError.message}`,
        )
        return
      }

      setStudents((studentData ?? []) as DbStudent[])
      setSelectedIds(
        (assignmentData ?? []).map(
          (assignment) => assignment.student_id as string,
        ),
      )
    } catch (error) {
      console.error('Failed to load course students:', error)
      setErrorMessage('Не удалось связаться с Supabase. Попробуйте ещё раз.')
    } finally {
      setIsLoading(false)
    }
  }, [courseId])

  useEffect(() => {
    // Load the student list and saved assignments asynchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadStudents()
  }, [loadStudents])

  function toggleStudent(studentId: string) {
    setSelectedIds((currentIds) =>
      currentIds.includes(studentId)
        ? currentIds.filter((id) => id !== studentId)
        : [...currentIds, studentId],
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSaving(true)

    try {
      const { error } = await getSupabaseBrowserClient().rpc(
        'set_course_students',
        {
          p_course_id: courseId,
          p_student_ids: selectedIds,
        },
      )

      if (error) {
        console.error('Failed to save student assignments:', error)
        setErrorMessage(`Не удалось сохранить назначения: ${error.message}`)
        return
      }

      onClose()
    } catch (error) {
      console.error('Failed to save student assignments:', error)
      setErrorMessage('Не удалось связаться с Supabase. Попробуйте ещё раз.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      ariaLabel="Назначение курса ученикам"
      className="max-h-[90vh] overflow-y-auto"
      isOpen
      onClose={onClose}
      title="Назначить учеников"
    >
      {isLoading ? (
        <p aria-live="polite" className="py-6 text-center text-sm text-slate-400">
          Загружаем список учеников...
        </p>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          {students.length > 0 ? (
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {students.map((student) => (
                <label
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/60 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-400/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
                  key={student.id}
                >
                  <input
                    checked={selectedIds.includes(student.id)}
                    className="h-4 w-4 accent-indigo-500"
                    onChange={() => toggleStudent(student.id)}
                    type="checkbox"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-slate-100">
                      {student.name}
                    </span>
                    <span className="block truncate text-xs text-slate-400">
                      {student.email}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <Card className="text-sm text-slate-300">
              Учеников пока нет. Добавьте записи в таблицу{' '}
              <code className="text-indigo-300">students</code> через Supabase
              SQL Editor.
            </Card>
          )}

          {errorMessage && (
            <p className="text-sm text-red-300" role="alert">
              {errorMessage}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={onClose} type="button" variant="ghost">
              Отмена
            </Button>
            <Button disabled={isSaving || students.length === 0} type="submit">
              {isSaving ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        </form>
      )}
      {!isLoading && errorMessage && students.length === 0 && (
        <Button
          className="mt-4"
          onClick={() => void loadStudents()}
          size="sm"
          variant="outline"
        >
          Повторить загрузку
        </Button>
      )}
    </Modal>
  )
}
