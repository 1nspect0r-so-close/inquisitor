'use client'

import { useState, type FormEvent } from 'react'
import type { DbModule, Material } from '../../lib/types'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'

interface AdminLessonFormProps {
  modules: DbModule[]
  onClose: () => void
  onSaved: () => Promise<void>
}

interface SupabaseErrorFields {
  code?: unknown
  details?: unknown
  hint?: unknown
  message?: unknown
}

function getErrorField(error: unknown, field: keyof SupabaseErrorFields): string {
  if (typeof error !== 'object' || error === null) return ''

  const value = (error as SupabaseErrorFields)[field]
  return typeof value === 'string' ? value : ''
}

function formatSupabaseError(error: unknown): string {
  const fields = (['message', 'details', 'hint', 'code'] as const)
    .map((field) => {
      const value = getErrorField(error, field)
      return value ? `${field}: ${value}` : ''
    })
    .filter(Boolean)

  if (fields.length > 0) return fields.join('\n')
  if (error instanceof Error && error.message) return error.message
  if (typeof error === 'string' && error) return error

  return 'Supabase вернул ошибку без подробностей. Проверьте RLS-политики, UUID блока и схему таблиц.'
}

function logSupabaseError(context: string, error: unknown) {
  console.error(context, {
    message: getErrorField(error, 'message') || '(нет message)',
    details: getErrorField(error, 'details') || '(нет details)',
    hint: getErrorField(error, 'hint') || '(нет hint)',
    code: getErrorField(error, 'code') || '(нет code)',
    error,
  })
}

export function AdminLessonForm({
  modules,
  onClose,
  onSaved,
}: AdminLessonFormProps) {
  const [moduleId, setModuleId] = useState(modules[0]?.id ?? '')
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [pdfFiles, setPdfFiles] = useState<File[]>([])
  const [errorMessage, setErrorMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(moduleId)) {
      setErrorMessage('ID блока должен быть UUID. Выберите существующий блок курса.')
      return
    }

    const invalidPdf = pdfFiles.find(
      (file) =>
        file.type !== 'application/pdf' &&
        !file.name.toLowerCase().endsWith('.pdf'),
    )
    if (invalidPdf) {
      setErrorMessage(`Файл «${invalidPdf.name}» не является PDF.`)
      return
    }

    setIsSaving(true)
    const uploadedMaterials: Material[] = []

    try {
      const supabase = getSupabaseBrowserClient()

      for (const file of pdfFiles) {
        const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const storagePath = `lessons/${moduleId}/${crypto.randomUUID()}-${safeFileName}`
        const { error: uploadError } = await supabase.storage
          .from('materials')
          .upload(storagePath, file, {
            cacheControl: '3600',
            contentType: 'application/pdf',
            upsert: false,
          })

        if (uploadError) {
          logSupabaseError('Failed to upload lesson material:', uploadError)
          setErrorMessage(
            uploadedMaterials.length > 0
              ? `Загрузка прервалась. Уже загружено файлов: ${uploadedMaterials.length}.\n${formatSupabaseError(uploadError)}`
              : `Не удалось загрузить PDF «${file.name}».\n${formatSupabaseError(uploadError)}`,
          )
          return
        }

        const { data: publicUrlData } = supabase.storage
          .from('materials')
          .getPublicUrl(storagePath, { download: file.name })

        uploadedMaterials.push({
          name: file.name,
          url: publicUrlData.publicUrl,
        })
      }

      const { error } = await supabase
        .from('lessons')
        .insert({
          module_id: moduleId,
          title: title.trim(),
          date,
          time,
          video_url: videoUrl.trim(),
          materials: uploadedMaterials,
        })

      if (error) {
        logSupabaseError('Failed to create lesson:', error)
        setErrorMessage(
          uploadedMaterials.length > 0
            ? `Урок не сохранён, но PDF уже загружены в Storage.\n${formatSupabaseError(error)}`
            : `Не удалось добавить урок.\n${formatSupabaseError(error)}`,
        )
        return
      }

      await onSaved()
      onClose()
    } catch (error) {
      logSupabaseError('Failed to create lesson:', error)
      setErrorMessage(
        uploadedMaterials.length > 0
          ? `Не удалось сохранить урок, но PDF уже загружены в Storage (${uploadedMaterials.length}).\n${formatSupabaseError(error)}`
          : `Не удалось связаться с Supabase.\n${formatSupabaseError(error)}`,
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      ariaLabel="Добавление урока"
      className="max-h-[90vh] overflow-y-auto"
      isOpen
      onClose={onClose}
      title="Добавить урок"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          Блок курса
          <select
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            onChange={(event) => setModuleId(event.target.value)}
            required
            value={moduleId}
          >
            {modules.map((module) => (
              <option key={module.id} value={module.id}>
                {module.block_number
                  ? `Блок ${module.block_number}`
                  : module.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          Название урока
          <Input
            autoFocus
            onChange={(event) => setTitle(event.target.value)}
            required
            value={title}
          />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-2 text-sm font-medium text-slate-300">
            Дата
            <Input
              onChange={(event) => setDate(event.target.value)}
              required
              type="date"
              value={date}
            />
          </label>
          <label className="block space-y-2 text-sm font-medium text-slate-300">
            Время
            <Input
              onChange={(event) => setTime(event.target.value)}
              required
              type="time"
              value={time}
            />
          </label>
        </div>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          Ссылка на видео
          <Input
            onChange={(event) => setVideoUrl(event.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            type="url"
            value={videoUrl}
          />
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-300">
          PDF-конспекты
          <Input
            accept=".pdf,application/pdf"
            disabled={isSaving}
            multiple
            onChange={(event) =>
              setPdfFiles(Array.from(event.target.files ?? []))
            }
            type="file"
          />
        </label>
        {pdfFiles.length > 0 && (
          <ul className="space-y-1 text-xs text-slate-400">
            {pdfFiles.map((file) => (
              <li key={`${file.name}-${file.size}`}>{file.name}</li>
            ))}
          </ul>
        )}
        {errorMessage && (
          <p className="whitespace-pre-line text-sm text-red-300" role="alert">
            {errorMessage}
          </p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <Button onClick={onClose} type="button" variant="ghost">
            Отмена
          </Button>
          <Button disabled={isSaving} type="submit">
            {isSaving ? 'Сохранение...' : 'Сохранить урок'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
