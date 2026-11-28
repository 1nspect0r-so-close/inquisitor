'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'

function getLoginDestination(): string {
  const nextPath = new URLSearchParams(window.location.search).get('next')
  if (
    nextPath &&
    nextPath.startsWith('/') &&
    !nextPath.startsWith('//') &&
    !nextPath.includes('\\')
  ) {
    return nextPath
  }

  return '/'
}

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const { error } = await getSupabaseBrowserClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        console.error('[Supabase Error] Sign-in failed:', error)
        setErrorMessage(error.message)
        return
      }

      router.replace(getLoginDestination())
      router.refresh()
    } catch (error) {
      console.error('[Supabase Error] Sign-in failed:', error)
      setErrorMessage(
        error instanceof Error ? error.message : 'Не удалось выполнить вход.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="flex flex-1 items-center justify-center py-10">
      <Card className="w-full max-w-md border-slate-700/60 bg-slate-800/60 p-6 shadow-2xl sm:p-8">
        <p className="font-serif text-sm font-semibold tracking-wide text-indigo-300">
          INQUISITORIUM · АККАУНТ
        </p>
        <h1 className="mt-2 bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
          Войти
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Войдите, чтобы открыть свои курсы и панель управления.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2 text-sm font-medium text-slate-300">
            Email
            <Input
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="block space-y-2 text-sm font-medium text-slate-300">
            Пароль
            <Input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {errorMessage && (
            <p className="text-sm text-red-300" role="alert">
              {errorMessage}
            </p>
          )}
          <Button className="w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Входим...' : 'Войти'}
          </Button>
        </form>

        <p className="mt-6 text-sm text-slate-400">
          Нет аккаунта?{' '}
          <Link className="text-indigo-300 hover:text-indigo-200" href="/register">
            Зарегистрироваться
          </Link>
        </p>
      </Card>
    </section>
  )
}
