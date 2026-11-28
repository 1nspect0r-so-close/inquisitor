'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MailCheck } from 'lucide-react'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'

const RESEND_COOLDOWN_SECONDS = 60

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  useEffect(() => {
    let isMounted = true
    let supabase: ReturnType<typeof getSupabaseBrowserClient>

    try {
      supabase = getSupabaseBrowserClient()
    } catch (error) {
      console.error('[Supabase Error] Failed to read the current session:', error)
      return
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted && session) {
        router.replace('/')
      }
    })

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return
        if (error) {
          console.error('[Supabase Error] Failed to read the current session:', error)
          return
        }
        if (data.session) router.replace('/')
      })
      .catch((error: unknown) => {
        if (isMounted) {
          console.error('[Supabase Error] Failed to read the current session:', error)
        }
      })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [router])

  useEffect(() => {
    if (resendCooldown === 0) return

    const timerId = window.setTimeout(() => {
      setResendCooldown((seconds) => Math.max(0, seconds - 1))
    }, 1000)

    return () => window.clearTimeout(timerId)
  }, [resendCooldown])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setRegisteredEmail('')
    setResendCooldown(0)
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
        console.error('[Supabase Error] Sign-up failed:', error)
        setErrorMessage(error.message)
        return
      }

      if (data.session) {
        router.replace('/')
        router.refresh()
      } else {
        const normalizedEmail = email.trim()
        setRegisteredEmail(normalizedEmail)
        setSuccessMessage(
          'Если для этого адреса требуется подтверждение, проверьте почту и папку «Спам». Если аккаунт уже создан, войдите в него.',
        )
        setResendCooldown(RESEND_COOLDOWN_SECONDS)
      }
    } catch (error) {
      console.error('[Supabase Error] Sign-up failed:', error)
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Не удалось создать аккаунт.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResendConfirmation() {
    if (!registeredEmail || resendCooldown > 0 || isResending) return

    setErrorMessage('')
    setIsResending(true)

    try {
      const { error } = await getSupabaseBrowserClient().auth.resend({
        type: 'signup',
        email: registeredEmail,
      })

      if (error) {
        console.error('[Supabase Error] Resending sign-up email failed:', error)
        setErrorMessage(error.message)
        return
      }

      setSuccessMessage(
        `Повторное письмо отправлено на ${registeredEmail}. Проверьте почту.`,
      )
    } catch (error) {
      console.error('[Supabase Error] Resending sign-up email failed:', error)
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Не удалось повторно отправить письмо.',
      )
    } finally {
      setIsResending(false)
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
    }
  }

  if (registeredEmail) {
    return (
      <section className="flex flex-1 items-center justify-center py-10">
        <Card className="w-full max-w-md border-slate-700/60 bg-slate-800/60 p-6 shadow-2xl sm:p-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-300">
            <MailCheck aria-hidden="true" size={24} strokeWidth={1.5} />
          </div>
          <p className="font-serif text-sm font-semibold tracking-wide text-indigo-300">
            INQUISITORIUM · АККАУНТ
          </p>
          <h1 className="mt-2 bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
            Проверьте почту
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400" role="status">
            {successMessage}
          </p>
          <p className="mt-3 break-all text-sm font-medium text-slate-200">
            {registeredEmail}
          </p>
          {errorMessage && (
            <p className="mt-4 text-sm text-red-300" role="alert">
              {errorMessage}
            </p>
          )}
          <div className="mt-6 grid gap-3">
            <Button
              className="w-full"
              onClick={() => router.push('/login')}
              type="button"
            >
              Войти в аккаунт
            </Button>
            <Button
              className="w-full"
              onClick={() => router.push('/')}
              type="button"
              variant="outline"
            >
              Перейти к курсам
            </Button>
            <Button
              className="w-full"
              disabled={isResending || resendCooldown > 0}
              onClick={() => void handleResendConfirmation()}
              type="button"
              variant="ghost"
            >
              {isResending
                ? 'Отправляем письмо...'
                : resendCooldown > 0
                  ? `Отправить письмо еще раз через ${resendCooldown} сек.`
                  : 'Отправить письмо еще раз'}
            </Button>
          </div>
          <p className="mt-5 text-center text-sm text-slate-400">
            Нужен другой адрес?{' '}
            <button
              className="text-indigo-300 transition-colors hover:text-indigo-200"
              onClick={() => {
                setRegisteredEmail('')
                setSuccessMessage('')
                setErrorMessage('')
                setResendCooldown(0)
              }}
              type="button"
            >
              Изменить email
            </button>
          </p>
        </Card>
      </section>
    )
  }

  return (
    <section className="flex flex-1 items-center justify-center py-10">
      <Card className="w-full max-w-md border-slate-700/60 bg-slate-800/60 p-6 shadow-2xl sm:p-8">
        <p className="font-serif text-sm font-semibold tracking-wide text-indigo-300">
          INQUISITORIUM · АККАУНТ
        </p>
        <h1 className="mt-2 bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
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
          <Button
            className="w-full"
            disabled={isSubmitting}
            type="submit"
          >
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
