'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, LockKeyhole, LogOut, ShieldAlert } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

interface AdminLayoutProps {
  children: ReactNode
}

const adminAccessKey = 'ya300-admin-access'

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [isReady, setIsReady] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  useEffect(() => {
    // Read the prototype access flag from browser storage after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsAuthenticated(window.localStorage.getItem(adminAccessKey) === 'true')
    setIsReady(true)
  }, [])

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (password !== 'admin123') {
      setLoginError('Неверный пароль.')
      return
    }

    window.localStorage.setItem(adminAccessKey, 'true')
    setIsAuthenticated(true)
    setLoginError('')
  }

  function handleLogout() {
    window.localStorage.removeItem(adminAccessKey)
    setIsAuthenticated(false)
    setPassword('')
  }

  if (!isReady) {
    return (
      <div
        aria-busy="true"
        aria-label="Проверка доступа"
        className="mx-auto w-full max-w-5xl"
        role="status"
      >
        <div className="h-48 animate-pulse rounded-2xl bg-slate-800/60" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <section className="flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-700/60 bg-slate-800/60 p-6 shadow-2xl backdrop-blur-md sm:p-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-300">
            <LockKeyhole aria-hidden="true" size={28} />
          </div>
          <p className="text-sm font-semibold text-indigo-300">YA300 · ADMIN</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-100">
            Панель управления
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Введите прототипный пароль для продолжения.
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleLogin}>
            <label className="block space-y-2 text-sm font-medium text-slate-300">
              Пароль
              <Input
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                value={password}
              />
            </label>
            {loginError && (
              <p className="text-sm text-red-300" role="alert">
                {loginError}
              </p>
            )}
            <Button className="w-full" type="submit">
              Войти в панель
            </Button>
          </form>

          <div className="mt-6 flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-200/80">
            <ShieldAlert aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
            <p>
              Это только прототипная проверка в браузере, не настоящая защита
              доступа.
            </p>
          </div>

          <Link
            className="mt-6 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-slate-100"
            href="/"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            На сайт
          </Link>
        </div>
      </section>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 pb-8">
      <header className="flex flex-col gap-4 rounded-2xl border border-slate-700/60 bg-slate-800/50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-sm font-semibold tracking-wide text-indigo-300">
            YA300 · ADMIN
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-100">
            Панель управления
          </h1>
        </div>
        <Button
          className="self-start gap-2 sm:self-auto"
          onClick={handleLogout}
          variant="outline"
        >
          <LogOut aria-hidden="true" size={16} />
          Выйти
        </Button>
      </header>
      {children}
    </div>
  )
}
