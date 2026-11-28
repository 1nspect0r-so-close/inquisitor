'use client'

import { useState, type FormEvent } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'
import type { DbCourse } from '../../lib/types'

interface AdminCourseFormProps {
  initialCourse?: DbCourse
  onClose: () => void
  onSaved: () => Promise<void>
}

export function AdminCourseForm({
  initialCourse,
  onClose,
  onSaved,
}: AdminCourseFormProps) {
  const isEditing = Boolean(initialCourse)
  const [title, setTitle] = useState(initialCourse?.title ?? '')
  const [subject, setSubject] = useState(initialCourse?.subject ?? '')
  const [examType, setExamType] = useState(initialCourse?.exam_type ?? 'ЕГЭ')
  const [teacher, setTeacher] = useState(initialCourse?.teacher ?? '')
  const [tags, setTags] = useState((initialCourse?.tags ?? []).join(', '))
  const [errorMessage, setErrorMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSaving(true)

    try {
      const supabase = getSupabaseBrowserClient()
      const courseValues = {
        title: title.trim(),
        subject: subject.trim(),
        exam_type: examType,
        teacher: teacher.trim(),
        tags: tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
      }

      const { data, error } = initialCourse
        ? await supabase
            .from('courses')
            .update(courseValues)
            .eq('id', initialCourse.id)
            .select('id')
            .maybeSingle()
        : await supabase
            .from('courses')
            .insert({ ...courseValues, image_url: '' })
            .select('id')
            .maybeSingle()

      if (error) {
        console.error('Failed to save course:', error)
        setErrorMessage(
          `Не удалось ${isEditing ? 'изменить' : 'добавить'} курс: ${error.message}`,
        )
        return
      }

      if (!data) {
        setErrorMessage('Курс не найден или у вас нет прав на его изменение.')
        return
      }

      await onSaved()
      onClose()
    } catch (error) {
      console.error('Failed to save course:', error)
      setErrorMessage('Не удалось связаться с Supabase. Попробуйте ещё раз.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      ariaLabel="Добавление курса"
      className="max-h-[90vh] overflow-y-auto"
      isOpen
      onClose={onClose}
      title={isEditing ? 'Редактировать курс' : 'Добавить курс'}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          Предмет
          <Input
            autoFocus
            onChange={(event) => setSubject(event.target.value)}
            placeholder="Например, Русский язык"
            required
            value={subject}
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          Название курса
          <Input
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Например, Подготовка к ЕГЭ"
            required
            value={title}
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          Экзамен
          <select
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            onChange={(event) => setExamType(event.target.value)}
            required
            value={examType}
          >
            <option value="ЕГЭ">ЕГЭ</option>
            <option value="ОГЭ">ОГЭ</option>
            <option value="ВПР">ВПР</option>
            <option value="Итоговое сочинение">Итоговое сочинение</option>
            <option value="Без экзамена">Без экзамена</option>
          </select>
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          Преподаватель (необязательно)
          <Input
            onChange={(event) => setTeacher(event.target.value)}
            value={teacher}
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          Теги через запятую
          <Input
            onChange={(event) => setTags(event.target.value)}
            placeholder="ЕГЭ, годовой"
            value={tags}
          />
        </label>
        <p className="text-xs text-slate-400">
          Иконка и градиент подберутся автоматически по предмету.
        </p>
        {errorMessage && (
          <p className="text-sm text-red-300" role="alert">
            {errorMessage}
          </p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <Button onClick={onClose} type="button" variant="ghost">
            Отмена
          </Button>
          <Button disabled={isSaving} type="submit">
            {isSaving
              ? 'Сохранение...'
              : isEditing
                ? 'Сохранить изменения'
                : 'Сохранить курс'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
