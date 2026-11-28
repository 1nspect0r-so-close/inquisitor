'use client'

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'
import Image from 'next/image'
import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Paperclip, Plus } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import type { Course, Ticket } from '../../lib/types'
import { useAppStore, useStoreHydrated } from '../../lib/store'
import { ticketSchema, type TicketFormValues } from '../../lib/validations'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Textarea } from '../ui/Textarea'

const categories = [
  'Техническая проблема',
  'Вопрос по курсу',
  'Оплата',
  'Другое',
]

function formatDate(date: string): string {
  const [year, month, day] = date.split('-')
  return `${day}.${month}.${year}`
}

export function SupportDesk() {
  const tickets = useAppStore((state) => state.tickets)
  const addTicket = useAppStore((state) => state.addTicket)
  const isStoreHydrated = useStoreHydrated()
  const [courses, setCourses] = useState<Course[]>([])
  const [coursesError, setCoursesError] = useState(false)
  const [attachment, setAttachment] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [fileError, setFileError] = useState('')
  const [successToastId, setSuccessToastId] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isValid },
  } = useForm<TicketFormValues>({
    defaultValues: { category: '', course: '', description: '' },
    mode: 'all',
    resolver: zodResolver(ticketSchema),
  })
  const categoryValue = useWatch({ control, name: 'category' }) ?? ''
  const description = useWatch({ control, name: 'description' }) ?? ''
  const categoryErrorMessage =
    errors.category?.message ??
    (!categoryValue ? 'Выберите категорию обращения.' : undefined)
  const descriptionErrorMessage =
    errors.description?.message ??
    (description.trim().length < 20
      ? 'Опишите проблему подробнее (минимум 20 символов).'
      : undefined)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCourses() {
      try {
        const response = await fetch('/api/courses', {
          signal: controller.signal,
        })

        if (!response.ok) throw new Error('Failed to load courses')

        setCourses((await response.json()) as Course[])
      } catch {
        if (!controller.signal.aborted) setCoursesError(true)
      }
    }

    void loadCourses()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (successToastId === 0) return

    const timeoutId = window.setTimeout(() => setSuccessToastId(0), 3500)
    return () => window.clearTimeout(timeoutId)
  }, [successToastId])

  useEffect(() => {
    if (!attachment) return

    const objectUrl = URL.createObjectURL(attachment)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Render the generated preview URL for the selected file.
    setPreviewUrl(objectUrl)

    return () => URL.revokeObjectURL(objectUrl)
  }, [attachment])

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    setFileError('')

    if (!file) return
    setPreviewUrl('')
    if (!file.type.startsWith('image/')) {
      setFileError('Можно прикрепить только изображение.')
      setAttachment(null)
      return
    }

    setAttachment(file)
  }

  function submitTicket(values: TicketFormValues) {
    const selectedCourse = courses.find((course) => course.id === values.course)
    const today = new Date()
    const date = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-')

    const newTicket: Omit<Ticket, 'id'> = {
      status: 'В работе',
      text: values.description,
      date,
      category: values.category,
      ...(selectedCourse ? { courseName: selectedCourse.title } : {}),
    }

    addTicket(newTicket)
    setSuccessToastId((currentId) => currentId + 1)
    reset()
    setAttachment(null)
  }

  if (!isStoreHydrated) {
    return (
      <p className="py-12 text-center text-sm text-slate-400" role="status">
        Загружаем историю обращений...
      </p>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <section className="space-y-5">
        <h1 className="bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
          Расскажите, чем мы можем помочь
        </h1>

        <Card>
          <form
            className="space-y-5"
            onSubmit={handleSubmit(submitTicket)}
            ref={formRef}
          >
            <div className="space-y-2">
              <label
                className="block text-sm font-medium text-slate-300"
                htmlFor="support-category"
              >
                Категория
              </label>
              <select
                {...register('category')}
                aria-describedby={
                  categoryErrorMessage ? 'support-category-error' : undefined
                }
                aria-invalid={Boolean(categoryErrorMessage)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                id="support-category"
              >
                <option value="">
                  Выберите категорию
                </option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {categoryErrorMessage && (
                <p
                  className="text-sm text-red-400"
                  id="support-category-error"
                  role="alert"
                >
                  {categoryErrorMessage}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label
                className="block text-sm font-medium text-slate-300"
                htmlFor="support-course"
              >
                Курс
              </label>
              <select
                {...register('course')}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                id="support-course"
              >
                <option value="">
                  Без курса (необязательно)
                </option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
              {coursesError && (
                <p className="text-sm text-red-400" role="alert">
                  Не удалось загрузить список курсов.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-4">
                <label
                  className="text-sm font-medium text-slate-300"
                  htmlFor="support-description"
                >
                  Описание
                </label>
                <span aria-live="polite" className="text-xs text-slate-500">
                  {description.length}/4000
                </span>
              </div>
              <Textarea
                {...register('description')}
                aria-describedby={
                  descriptionErrorMessage
                    ? 'support-description-error'
                    : undefined
                }
                aria-invalid={Boolean(descriptionErrorMessage)}
                id="support-description"
                maxLength={4000}
                placeholder="Опишите ваш вопрос или проблему"
              />
              {descriptionErrorMessage && (
                <p
                  className="text-sm text-red-400"
                  id="support-description-error"
                  role="alert"
                >
                  {descriptionErrorMessage}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <input
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
                ref={fileInputRef}
                type="file"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                type="button"
                variant="outline"
              >
                <Paperclip
                  aria-hidden="true"
                  className="mr-2"
                  size={18}
                  strokeWidth={1.5}
                />
                Прикрепить
              </Button>

              {fileError && (
                <p className="text-sm text-red-400" role="alert">
                  {fileError}
                </p>
              )}

              {attachment && previewUrl && (
                <div className="flex items-center gap-3">
                  <Image
                    alt={`Превью вложения: ${attachment.name}`}
                    className="h-24 w-24 rounded-lg object-cover"
                    height={96}
                    src={previewUrl}
                    unoptimized
                    width={96}
                  />
                  <span className="text-sm text-slate-300">{attachment.name}</span>
                </div>
              )}
            </div>

            <Button disabled={!isValid} type="submit">
              Отправить
            </Button>
          </form>
        </Card>
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
            История обращений
          </h2>
          <Button
            onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth' })}
            size="sm"
            variant="outline"
          >
            <Plus
              aria-hidden="true"
              className="mr-1"
              size={18}
              strokeWidth={1.5}
            />
            Новое
          </Button>
        </div>

        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Card className="space-y-3 p-4" key={ticket.id}>
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-100">#{ticket.id}</span>
                <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300">
                  {ticket.status}
                </span>
              </div>
              <p className="text-sm text-slate-300">{ticket.text}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {ticket.category ?? 'Обращение'}
                  {ticket.courseName ? ` · ${ticket.courseName}` : ''}
                </span>
                <time dateTime={ticket.date}>{formatDate(ticket.date)}</time>
              </div>
            </Card>
          ))}
        </div>
      </section>
      <AnimatePresence>
        {successToastId > 0 && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-5 right-5 z-[100] flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-slate-900/95 px-4 py-3 text-sm font-medium text-emerald-200 shadow-xl backdrop-blur-md"
            exit={{ opacity: 0, y: 12 }}
            initial={{ opacity: 0, y: 12 }}
            key={successToastId}
            role="status"
            transition={{ duration: 0.2 }}
          >
            <CheckCircle2
              aria-hidden="true"
              className="text-emerald-400"
              size={18}
              strokeWidth={1.5}
            />
            Обращение успешно отправлено
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
