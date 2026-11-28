'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Download,
  ExternalLink,
  FileText,
  Maximize,
  Pause,
  Play,
  Search,
  SearchX,
  Star,
  Volume2,
} from 'lucide-react'
import type { Course, Lesson, Module } from '../../lib/types'
import { useLocalStorage } from '../../lib/hooks/useLocalStorage'
import { useCompletedLessons } from '../../lib/hooks/useCompletedLessons'
import { useAppStore } from '../../lib/store'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'

export interface LessonWorkspaceProps {
  course: Course
  lesson: Lesson
  modules: Module[]
  lessons: Lesson[]
}

function formatLessonDate(date: string): string {
  const [year, month, day] = date.split('-')
  return `${day}.${month}.${year}`
}

function formatPlaybackTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60

  return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

function getYouTubeEmbedUrl(videoUrl: string): string | null {
  const candidate = videoUrl.match(/https?:\/\/[^\s]+/)?.[0] ?? videoUrl

  try {
    const url = new URL(candidate.replace(/[),.;]+$/, ''))
    const hostname = url.hostname.replace(/^www\./, '').toLowerCase()
    let videoId: string | null = null

    if (hostname === 'youtu.be') {
      videoId = url.pathname.slice(1).split('/')[0] ?? null
    } else if (
      hostname === 'youtube.com' ||
      hostname === 'm.youtube.com' ||
      hostname === 'youtube-nocookie.com'
    ) {
      if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v')
      } else {
        videoId = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ?? null
      }
    }

    if (!videoId || !/^[\w-]{11}$/.test(videoId)) return null
    return `https://www.youtube-nocookie.com/embed/${videoId}`
  } catch {
    return null
  }
}

const videoDurationSeconds = 1 * 60 * 60 + 32 * 60 + 39

export function LessonWorkspace({
  course,
  lesson,
  modules,
  lessons,
}: LessonWorkspaceProps) {
  const [notes, setNotes] = useLocalStorage(`lesson-notes:${lesson.id}`, '')
  const [noteSaveStatus, setNoteSaveStatus] = useState<'idle' | 'saving' | 'saved'>(
    'idle',
  )
  const noteSaveTimeout = useRef<number | null>(null)
  const currentTimeRef = useRef(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [selectedModuleId, setSelectedModuleId] = useState(lesson.moduleId)
  const [searchQuery, setSearchQuery] = useState('')
  const { completedLessonIds, markLessonCompleted } = useCompletedLessons()
  const isFavorite = useAppStore((state) => state.favorites.includes(lesson.id))
  const toggleFavorite = useAppStore((state) => state.toggleFavorite)
  const isCompleted = completedLessonIds.includes(lesson.id)
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('ru')
  const youtubeEmbedUrl = getYouTubeEmbedUrl(lesson.videoUrl)

  const moduleLessons = lessons.filter((item) => item.moduleId === selectedModuleId)
  const visibleLessons = moduleLessons.filter((item) =>
    item.title.toLocaleLowerCase('ru').includes(normalizedQuery),
  )

  useEffect(() => {
    if (!isPlaying) return

    const intervalId = window.setInterval(() => {
      const nextTime = Math.min(currentTimeRef.current + 1, videoDurationSeconds)
      currentTimeRef.current = nextTime
      setCurrentTime(nextTime)
      if (nextTime >= videoDurationSeconds) setIsPlaying(false)
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [isPlaying])

  useEffect(
    () => () => {
      if (noteSaveTimeout.current !== null) {
        window.clearTimeout(noteSaveTimeout.current)
      }
    },
    [],
  )

  function handleNotesChange(value: string) {
    setNotes(value)
    setNoteSaveStatus('saving')

    if (noteSaveTimeout.current !== null) {
      window.clearTimeout(noteSaveTimeout.current)
    }

    noteSaveTimeout.current = window.setTimeout(() => {
      setNoteSaveStatus('saved')
      noteSaveTimeout.current = null
    }, 1000)
  }

  function togglePlayback() {
    if (currentTimeRef.current >= videoDurationSeconds) {
      currentTimeRef.current = 0
      setCurrentTime(0)
    }
    setIsPlaying((playing) => !playing)
  }

  return (
    <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
      <section className="min-w-0 space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
              {lesson.title}
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              {formatLessonDate(lesson.date)} · {lesson.time}
            </p>
          </div>
          <Button
            aria-pressed={isFavorite}
            onClick={() => toggleFavorite(lesson.id)}
            variant={isFavorite ? 'primary' : 'outline'}
          >
            <Star
              aria-hidden="true"
              className="mr-2"
              fill={isFavorite ? 'currentColor' : 'none'}
              size={18}
              strokeWidth={1.5}
            />
            {isFavorite ? 'В избранном' : 'В избранное'}
          </Button>
        </section>

        <section aria-label="Видеоплеер" className="space-y-3">
          <div className="relative flex aspect-video w-full items-center justify-center rounded-xl bg-black">
            {youtubeEmbedUrl ? (
              <iframe
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full rounded-xl"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                src={youtubeEmbedUrl}
                title={lesson.title}
              />
            ) : (
              <>
                <button
                  aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                  onClick={togglePlayback}
                  type="button"
                >
                  {isPlaying ? (
                    <Pause
                      aria-hidden="true"
                      fill="currentColor"
                      size={30}
                      strokeWidth={1.5}
                    />
                  ) : (
                    <Play
                      aria-hidden="true"
                      className="ml-1"
                      fill="currentColor"
                      size={30}
                      strokeWidth={1.5}
                    />
                  )}
                </button>

                <div className="absolute inset-x-4 bottom-4 space-y-3 text-white">
                  <div
                    aria-label="Прогресс видео"
                    aria-valuemax={videoDurationSeconds}
                    aria-valuemin={0}
                    aria-valuenow={currentTime}
                    className="h-1.5 overflow-hidden rounded-full bg-white/25"
                    role="progressbar"
                  >
                    <div
                      className="h-full rounded-full bg-indigo-400 transition-[width] duration-300"
                      style={{
                        width: `${(currentTime / videoDurationSeconds) * 100}%`,
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs tabular-nums sm:text-sm">
                    <span>
                      {formatPlaybackTime(currentTime)} /{' '}
                      {formatPlaybackTime(videoDurationSeconds)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        aria-label="Громкость"
                        className="rounded-md p-1.5 transition-colors hover:bg-white/10"
                        title="Громкость"
                        type="button"
                      >
                        <Volume2 aria-hidden="true" size={18} strokeWidth={1.5} />
                      </button>
                      <button
                        aria-label="На весь экран"
                        className="rounded-md p-1.5 transition-colors hover:bg-white/10"
                        title="На весь экран"
                        type="button"
                      >
                        <Maximize aria-hidden="true" size={18} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
          {lesson.videoUrl && !youtubeEmbedUrl && (
            <a
              className="inline-flex items-center justify-center rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800"
              href={lesson.videoUrl}
              rel="noreferrer"
              target="_blank"
            >
              <ExternalLink
                aria-hidden="true"
                className="mr-2"
                size={18}
                strokeWidth={1.5}
              />
              Открыть видео
            </a>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-100">
            Материалы к занятию
          </h2>
          {lesson.materials.length > 0 ? (
            <div className="space-y-2">
              {lesson.materials.map((material) => (
                <Card
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                  key={material.url}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText
                      aria-hidden="true"
                      className="shrink-0 text-blue-400"
                      size={20}
                      strokeWidth={1.5}
                    />
                    <span className="truncate text-sm font-medium text-slate-200">
                      {material.name}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <a
                      className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-3 py-2 text-sm font-medium text-slate-100 transition-all duration-200 hover:scale-[1.01] hover:bg-slate-600"
                      download={material.name}
                      href={material.url}
                    >
                      <Download aria-hidden="true" size={18} strokeWidth={1.5} />
                      Скачать
                    </a>
                    <a
                      aria-label={`Открыть ${material.name}`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-600 px-3 py-2 text-slate-200 transition-all duration-200 hover:scale-[1.01] hover:bg-slate-800"
                      href={material.url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <ExternalLink aria-hidden="true" size={18} strokeWidth={1.5} />
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">Материалов пока нет.</p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-100">Заметки к уроку</h2>
          <Textarea
            aria-label="Заметки к уроку"
            onChange={(event) => handleNotesChange(event.target.value)}
            placeholder="Запишите важные мысли..."
            value={notes}
          />
          {noteSaveStatus !== 'idle' && (
            <p className="text-xs text-slate-400" role="status">
              {noteSaveStatus === 'saving' ? 'Сохранение...' : 'Сохранено ✓'}
            </p>
          )}
        </section>

        <Button
          aria-pressed={isCompleted}
          onClick={() => markLessonCompleted(lesson.id)}
          variant={isCompleted ? 'secondary' : 'primary'}
        >
          {isCompleted ? 'Урок пройден' : 'Отметить пройденным'}
        </Button>
      </section>

      <aside className="min-w-0 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:overflow-y-auto">
        <Card className="space-y-5 p-4 sm:p-5">
          <div className="space-y-2">
            <label
              className="text-sm font-medium text-slate-300"
              htmlFor="lesson-module"
            >
              Блок
            </label>
            <select
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              id="lesson-module"
              onChange={(event) => setSelectedModuleId(event.target.value)}
              value={selectedModuleId}
            >
              {modules.map((module) => (
                <option key={module.id} value={module.id}>
                  {module.title}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              strokeWidth={1.5}
            />
            <Input
              aria-label="Поиск по урокам"
              className="pl-10"
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Поиск по урокам"
              value={searchQuery}
            />
          </div>

          {visibleLessons.length > 0 ? (
            <ol className="space-y-2">
              {visibleLessons.map((item) => {
                const isActive = item.id === lesson.id
                const lessonNumber =
                  moduleLessons.findIndex((moduleLesson) => moduleLesson.id === item.id) + 1

                return (
                  <li key={item.id}>
                    <Link
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-start gap-3 rounded-lg border p-3 transition-colors ${
                        isActive
                          ? 'border-blue-500/50 bg-blue-500/10'
                          : 'border-transparent hover:bg-slate-800'
                      }`}
                      href={`/courses/${course.id}/lessons/${item.id}`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                          isActive
                            ? 'bg-blue-500 text-white'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {lessonNumber}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-slate-100">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-xs text-slate-400">
                          {formatLessonDate(item.date)} · {item.time}
                        </span>
                      </span>
                      <FileText
                        aria-hidden="true"
                        className="mt-1 shrink-0 text-slate-500"
                        size={18}
                        strokeWidth={1.5}
                      />
                    </Link>
                  </li>
                )
              })}
            </ol>
          ) : (
            <div
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-700/50 bg-slate-800/50 px-4 py-8 text-center"
              role="status"
            >
              <SearchX
                aria-hidden="true"
                className="text-slate-400"
                size={24}
                strokeWidth={1.5}
              />
              <p className="text-sm font-medium text-slate-200">
                Ничего не найдено
              </p>
            </div>
          )}
        </Card>
      </aside>
    </div>
  )
}
