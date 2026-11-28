'use client'

import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { tickets as initialTickets } from './mockData'
import type { Ticket } from './types'

interface AppStore {
  tickets: Ticket[]
  favorites: string[]
  addTicket: (ticket: Omit<Ticket, 'id'>) => void
  toggleFavorite: (id: string) => void
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      tickets: initialTickets,
      favorites: [],
      addTicket: (ticket) =>
        set((state) => {
          const nextId =
            state.tickets.reduce(
              (maxId, existingTicket) =>
                Math.max(
                  maxId,
                  Number(existingTicket.id.replace(/^#/, '')) || 0,
                ),
              0,
            ) + 1

          return {
            tickets: [{ ...ticket, id: String(nextId) }, ...state.tickets],
          }
        }),
      toggleFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.includes(id)
            ? state.favorites.filter((favoriteId) => favoriteId !== id)
            : [...state.favorites, id],
        })),
    }),
    {
      name: 'platform-app-store',
      partialize: (state) => ({
        tickets: state.tickets,
        favorites: state.favorites,
      }),
      skipHydration: true,
    },
  ),
)

export function useStoreHydrated() {
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const persistApi = useAppStore.persist
    if (!persistApi) return

    const unsubscribe = persistApi.onFinishHydration(() => setIsHydrated(true))
    if (persistApi.hasHydrated()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Reflect Zustand's completed browser hydration.
      setIsHydrated(true)
    }

    return unsubscribe
  }, [])

  return isHydrated
}
