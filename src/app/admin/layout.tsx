import type { ReactNode } from 'react'

interface AdminLayoutProps {
  children: ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 pb-8">
      <header className="rounded-2xl border border-slate-700/60 bg-slate-800/50 p-5 sm:p-6">
        <div>
          <p className="font-serif text-sm font-semibold tracking-wide text-indigo-300">
            INQUISITORIUM · ADMIN
          </p>
          <h1 className="mt-1 bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
            Панель управления
          </h1>
        </div>
      </header>
      {children}
    </div>
  )
}
