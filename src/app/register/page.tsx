'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      const { data, error } = await getSupabaseBrowserClient().auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: { name: name.trim() },
        },
      })

      if (error) {
        console.error('Supabase sign-up failed:', error)
        setErrorMessage(error.message)
        return
      }

      if (data.session) {
        router.replace('/')
        router.refresh()
      } else {
        setSuccessMessage(
          'Аккаунт создан. Проверьте почту и перейдите по ссылке подтверждения.',
        )
      }
    } catch (error) {
      console.error('Supabase sign-up failed:', error)
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Не удалось создать аккаунт.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="flex flex-1 items-center justify-center py-10">
      <Card className="w-full max-w-md border-slate-700/60 bg-slate-800/60 p-6 shadow-2xl sm:p-8">
        <p className="text-sm font-semibold text-indigo-300">YA300 · АККАУНТ</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-100">
          Регистрация
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Создайте аккаунт, чтобы войти на платформу.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2 text-sm font-medium text-slate-300">
            Имя
            <Input
              autoComplete="name"
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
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
              autoComplete="new-password"
              minLength={6}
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
          {successMessage && (
            <p className="text-sm text-emerald-300" role="status">
              {successMessage}
            </p>
          )}
          <Button className="w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
          </Button>
        </form>

        <p className="mt-6 text-sm text-slate-400">
          Уже есть аккаунт?{' '}
          <Link className="text-indigo-300 hover:text-indigo-200" href="/login">
            Войти
          </Link>
        </p>
      </Card>
    </section>
  )
}
