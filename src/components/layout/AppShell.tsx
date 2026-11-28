'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { useAppStore } from '../../lib/store'

interface AppShellProps {
  children: ReactNode
}

const legacyFavoriteKeys = ['favorite-course-ids', 'favorite-lesson-ids']

function readLegacyFavoriteIds(): string[] {
  const favoriteIds = new Set<string>()

  for (const key of legacyFavoriteKeys) {
    const storedValue = window.localStorage.getItem(key)
    if (storedValue === null) continue

    const parsed: unknown = JSON.parse(storedValue)
    if (
      !Array.isArray(parsed) ||
      !parsed.every((id): id is string => typeof id === 'string')
    ) {
      throw new Error(`Stored favorites in "${key}" must be a JSON string array`)
    }

    parsed.forEach((id) => favoriteIds.add(id))
  }

  return [...favoriteIds]
}

export function AppShell({ children }: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  useEffect(() => {
    const persistApi = useAppStore.persist
    if (!persistApi) return

    const legacyFavoriteIds = readLegacyFavoriteIds()

    void Promise.resolve(persistApi.rehydrate()).then(() => {
      const currentFavoriteIds = useAppStore.getState().favorites
      const mergedFavoriteIds = [
        ...new Set([...currentFavoriteIds, ...legacyFavoriteIds]),
      ]

      if (mergedFavoriteIds.length !== currentFavoriteIds.length) {
        useAppStore.setState({ favorites: mergedFavoriteIds })
      }

      legacyFavoriteKeys.forEach((key) => window.localStorage.removeItem(key))
    })
  }, [])

  return (
    <div className="flex min-h-screen text-slate-100">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.button
            aria-label="Закрыть меню"
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-40 cursor-default bg-black/60 md:hidden"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            type="button"
          />
        )}
      </AnimatePresence>
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          isSidebarOpen={isSidebarOpen}
          onMenuClick={() => setIsSidebarOpen((isOpen) => !isOpen)}
        />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col p-4 pb-24 sm:p-6 sm:pb-24 md:pb-6">
          {children}
        </main>
        <footer className="border-t border-slate-800/80 px-4 py-4 pb-24 text-center text-xs text-slate-500 md:pb-5">
          <span className="bg-gradient-to-r from-indigo-300 to-cyan-300 bg-clip-text font-serif text-sm font-semibold tracking-wide text-transparent">
            Library Inquisitorium
          </span>
        </footer>
      </div>
    </div>
  )
}
