'use client'

import { useEffect } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '../components/ui/Button'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="flex min-h-[60vh] flex-1 items-center justify-center">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700/60 bg-slate-800/60 px-6 py-12 text-center shadow-2xl backdrop-blur-md sm:px-10">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 text-amber-300">
          <AlertTriangle aria-hidden="true" size={34} strokeWidth={1.6} />
        </div>
        <h1 className="text-2xl font-bold text-slate-100">
          Что-то пошло не так
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Произошла непредвиденная ошибка. Попробуйте загрузить страницу ещё раз.
        </p>
        {error.digest && (
          <p className="mt-3 text-xs text-slate-500">
            Код ошибки: {error.digest}
          </p>
        )}
        <Button className="mt-8" onClick={reset}>
          Попробовать снова
        </Button>
      </div>
    </section>
  )
}
