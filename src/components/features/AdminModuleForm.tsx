'use client'

import { useState, type FormEvent } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'
import type { DbModule } from '../../lib/types'

interface AdminModuleFormProps {
  courseId: string
  availableBlockNumbers: number[]
  initialModule?: DbModule
  onClose: () => void
  onSaved: () => Promise<void>
}

export function AdminModuleForm({
  courseId,
  availableBlockNumbers,
  initialModule,
  onClose,
  onSaved,
}: AdminModuleFormProps) {
  const isEditing = Boolean(initialModule)
  const [blockNumber, setBlockNumber] = useState(
    String(initialModule?.block_number ?? availableBlockNumbers[0] ?? 1),
  )
  const [lessonsCount, setLessonsCount] = useState(
    String(initialModule?.lessons_count ?? 1),
  )
  const [errorMessage, setErrorMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const blockNumberOptions = Array.from(
    new Set([
      ...availableBlockNumbers,
      ...(initialModule?.block_number ? [initialModule.block_number] : []),
    ]),
  ).sort((left, right) => left - right)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSaving(true)

    try {
      const supabase = getSupabaseBrowserClient()
      const moduleValues = {
        title: `Блок ${blockNumber}`,
        block_number: Number(blockNumber),
        lessons_count: Number(lessonsCount),
      }

      const { data, error } = initialModule
        ? await supabase
            .from('modules')
            .update(moduleValues)
            .eq('id', initialModule.id)
            .select('id')
            .maybeSingle()
        : await supabase
            .from('modules')
            .insert({
              ...moduleValues,
              course_id: courseId,
              status: 'progress',
            })
            .select('id')
            .maybeSingle()

      if (error) {
        console.error('Failed to save module:', error)
        setErrorMessage(
          `Не удалось ${isEditing ? 'изменить' : 'добавить'} блок: ${error.message}`,
        )
        return
      }

      if (!data) {
        setErrorMessage('Блок не найден или у вас нет прав на его изменение.')
        return
      }

      await onSaved()
      onClose()
    } catch (error) {
      console.error('Failed to save module:', error)
      setErrorMessage('Не удалось связаться с Supabase. Попробуйте ещё раз.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      ariaLabel="Добавление блока курса"
      isOpen
      onClose={onClose}
      title={isEditing ? 'Редактировать блок' : 'Добавить блок'}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          Номер блока
          <select
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            onChange={(event) => setBlockNumber(event.target.value)}
            required
            value={blockNumber}
          >
            {blockNumberOptions.map((number) => (
              <option key={number} value={number}>
                Блок {number}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          План уроков
          <Input
            min="0"
            onChange={(event) => setLessonsCount(event.target.value)}
            required
            type="number"
            value={lessonsCount}
          />
        </label>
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
                : 'Сохранить блок'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
