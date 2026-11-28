import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Card } from '../ui/Card'
import type { Module } from '../../lib/types'

export interface ModuleItemProps {
  module: Module
  courseId: string
  lessonId?: string
  index: number
}

export function ModuleItem({ module, courseId, lessonId, index }: ModuleItemProps) {
  const isScheduled = module.status.includes('по расписанию')
  const actionLabel = isScheduled ? 'Открыть' : 'Продолжить'

  return (
    <Card className="flex items-center gap-4 border-slate-700/50 bg-slate-800/50 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/50 hover:bg-slate-800/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] sm:gap-5 sm:p-5">
      <div
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-600 text-sm font-semibold text-slate-300"
      >
        {index}
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold text-slate-100">Блок {index}</h2>
        <p className="mt-1 text-sm text-slate-400">{module.status}</p>
      </div>

      {lessonId ? (
        <Link
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 px-3 py-2 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-400 hover:to-blue-400 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 sm:px-4"
          href={`/courses/${courseId}/lessons/${lessonId}`}
        >
          {actionLabel}
          <ArrowRight aria-hidden="true" size={18} strokeWidth={1.5} />
        </Link>
      ) : (
        <span className="shrink-0 text-xs text-slate-500">
          Уроки скоро появятся
        </span>
      )}
    </Card>
  )
}
