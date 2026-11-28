'use client'

import { useState, type FormEvent } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'

interface AdminModuleFormProps {
  courseId: string
  availableBlockNumbers: number[]
  onClose: () => void
  onSaved: () => Promise<void>
}

export function AdminModuleForm({
  courseId,
  availableBlockNumbers,
  onClose,
  onSaved,
}: AdminModuleFormProps) {
  const [blockNumber, setBlockNumber] = useState(
    String(availableBlockNumbers[0] ?? 1),
  )
  const [lessonsCount, setLessonsCount] = useState('1')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSaving(true)

    try {
      const { error } = await getSupabaseBrowserClient()
        .from('modules')
        .insert({
          course_id: courseId,
          title: `Блок ${blockNumber}`,
          block_number: Number(blockNumber),
          lessons_count: Number(lessonsCount),
          status: 'progress',
        })

      if (error) {
        console.error('Failed to create module:', error)
        setErrorMessage(`Не удалось добавить блок: ${error.message}`)
        return
      }

      await onSaved()
      onClose()
    } catch (error) {
      console.error('Failed to create module:', error)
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
      title="Добавить блок"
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
            {availableBlockNumbers.map((number) => (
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
            {isSaving ? 'Сохранение...' : 'Сохранить блок'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
