import Link from 'next/link'
import { ArrowLeft, CircleHelp } from 'lucide-react'

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] flex-1 items-center justify-center">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-slate-950/70 px-6 py-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.22)] backdrop-blur-xl sm:px-10">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-300">
          <CircleHelp aria-hidden="true" size={34} strokeWidth={1.5} />
        </div>
        <p className="text-sm font-semibold tracking-[0.2em] text-indigo-300">
          404
        </p>
        <h1 className="mt-3 bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
          Страница не найдена
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Возможно, ссылка устарела или адрес был введён с ошибкой.
        </p>
        <Link
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 px-5 py-3 text-sm font-medium text-white transition-all duration-300 hover:from-indigo-400 hover:to-blue-400 hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          href="/"
        >
          <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.5} />
          Вернуться на главную
        </Link>
      </div>
    </section>
  )
}
