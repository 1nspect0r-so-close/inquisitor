'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { LogOut, Menu, Sun, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser'
import { Button } from '../ui/Button'

export interface HeaderProps {
  isSidebarOpen: boolean
  onMenuClick: () => void
}

export function Header({ isSidebarOpen, onMenuClick }: HeaderProps) {
  const router = useRouter()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [isLoadingUser, setIsLoadingUser] = useState(true)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  useEffect(() => {
    let isMounted = true
    let receivedAuthEvent = false
    let unsubscribe: (() => void) | undefined

    void Promise.resolve()
      .then(() => getSupabaseBrowserClient())
      .then((supabase) => {
        if (!isMounted) return

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          receivedAuthEvent = true
          setUserEmail(session?.user.email ?? null)
          setIsLoadingUser(false)
        })
        unsubscribe = () => subscription.unsubscribe()

        return supabase.auth.getSession().then(({ data, error }) => {
          if (!isMounted || receivedAuthEvent) return
          if (error) {
            console.error(
              '[Supabase Error] Failed to read the current session:',
              error,
            )
          }
          setUserEmail(data.session?.user.email ?? null)
          setIsLoadingUser(false)
        })
      })
      .catch((error: unknown) => {
        if (!isMounted || receivedAuthEvent) return
        console.error(
          '[Supabase Error] Header auth initialization failed:',
          error,
        )
        setUserEmail(null)
        setIsLoadingUser(false)
      })

    return () => {
      isMounted = false
      unsubscribe?.()
    }
  }, [])

  async function handleSignOut() {
    setLogoutError('')
    setIsSigningOut(true)

    try {
      const { error } = await getSupabaseBrowserClient().auth.signOut()
      if (error) {
        console.error('[Supabase Error] Sign-out failed:', error)
        setLogoutError(error.message)
        return
      }

      router.replace('/login')
      router.refresh()
    } catch (error) {
      console.error('[Supabase Error] Sign-out failed:', error)
      setLogoutError(
        error instanceof Error ? error.message : 'Не удалось выйти из аккаунта.',
      )
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header
      className={`sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-slate-950/70 px-4 backdrop-blur-xl sm:px-6 ${
        isSidebarOpen ? 'z-[60]' : ''
      }`}
    >
      <Link
        className="bg-gradient-to-r from-indigo-300 via-sky-300 to-cyan-300 bg-clip-text font-serif text-xl font-bold tracking-wide text-transparent"
        href="/"
      >
        Inquisitorium
      </Link>

      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {isLoadingUser ? (
          <span
            aria-label="Проверка сессии"
            className="h-8 w-24 animate-pulse rounded-lg bg-slate-800"
          />
        ) : userEmail ? (
          <>
            <span
              className="max-w-24 truncate text-xs text-slate-300 sm:max-w-48 sm:text-sm"
              title={userEmail}
            >
              {userEmail}
            </span>
            <Button
              aria-label="Выйти из аккаунта"
              className="h-9 shrink-0 gap-2 px-2 sm:px-3"
              disabled={isSigningOut}
              onClick={handleSignOut}
              size="sm"
              variant="outline"
            >
              <LogOut aria-hidden="true" size={18} strokeWidth={1.5} />
              <span className="hidden sm:inline">
                {isSigningOut ? 'Выход...' : 'Выйти'}
              </span>
            </Button>
          </>
        ) : (
          <Link
            className="rounded-lg px-2 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 sm:px-3 sm:text-sm"
            href="/login"
          >
            Войти
          </Link>
        )}

        <Button
          aria-label="Тема оформления"
          className="hidden h-9 w-9 p-0 md:inline-flex"
          title="Тема оформления"
          variant="ghost"
        >
          <Sun aria-hidden="true" size={18} strokeWidth={1.5} />
        </Button>
        <Button
          aria-controls="primary-sidebar"
          aria-expanded={isSidebarOpen}
          aria-label={isSidebarOpen ? 'Закрыть меню' : 'Открыть меню'}
          className={`relative h-10 w-10 shrink-0 p-0 ${
            isSidebarOpen ? 'z-[60]' : ''
          }`}
          onClick={onMenuClick}
          variant="ghost"
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              animate={{ x: 0, opacity: 1 }}
              className="inline-flex"
              exit={{ x: isSidebarOpen ? 4 : -4, opacity: 0 }}
              initial={{ x: isSidebarOpen ? -4 : 4, opacity: 0 }}
              key={isSidebarOpen ? 'close' : 'menu'}
              transition={{ duration: 0.15 }}
            >
              {isSidebarOpen ? (
                <X aria-hidden="true" size={18} strokeWidth={1.5} />
              ) : (
                <Menu aria-hidden="true" size={18} strokeWidth={1.5} />
              )}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>
      {logoutError && (
        <p
          className="absolute right-4 top-16 z-50 max-w-xs rounded-lg border border-red-500/30 bg-slate-900 px-3 py-2 text-xs text-red-300 shadow-lg"
          role="alert"
        >
          {logoutError}
        </p>
      )}
    </header>
  )
}
