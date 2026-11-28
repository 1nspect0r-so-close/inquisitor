'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ArrowUpRight,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  ShoppingBag,
  Star,
  X,
  type LucideIcon,
} from 'lucide-react'
import { CatalogModal } from '../features/CatalogModal'
import { cn } from '../../lib/utils'
import { Button } from '../ui/Button'

interface NavigationItem {
  label: string
  href: string
  icon: LucideIcon
}

interface SidebarPanelProps {
  pathname: string
  onClose: () => void
  onOpenCatalog: () => void
}

export interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const navigationItems: NavigationItem[] = [
  { label: 'Мои курсы', href: '/', icon: LayoutGrid },
  { label: 'Избранное', href: '/favorites', icon: Star },
  { label: 'Техподдержка', href: '/support', icon: LifeBuoy },
]

function SidebarPanel({
  pathname,
  onClose,
  onOpenCatalog,
}: SidebarPanelProps) {
  return (
    <>
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4 md:px-6">
        <Link
          className="text-xs font-bold tracking-[0.12em] text-slate-100 md:text-sm md:tracking-[0.16em]"
          href="/"
        >
          БИБЛИОТЕКА КУРСОВ
        </Link>
        <Button
          aria-label="Закрыть меню"
          className="h-8 w-8 p-0 md:hidden"
          onClick={onClose}
          variant="ghost"
        >
          <X aria-hidden="true" size={18} />
        </Button>
      </div>

      <nav aria-label="Основная навигация" className="flex-1 space-y-1 px-3 py-6">
        {navigationItems.slice(0, 2).map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href

          return (
            <Link
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 hover:scale-[1.01]',
                isActive
                  ? 'bg-blue-500/15 text-blue-400'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100',
              )}
              href={href}
              key={href}
              onClick={onClose}
            >
              <Icon aria-hidden="true" size={18} />
              {label}
            </Link>
          )
        })}

        <button
          aria-haspopup="dialog"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-400 transition-all duration-200 hover:scale-[1.01] hover:bg-slate-900 hover:text-slate-100"
          onClick={onOpenCatalog}
          type="button"
        >
          <ShoppingBag aria-hidden="true" size={18} />
          Каталог
        </button>

        {navigationItems.slice(2).map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`)

          return (
            <Link
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 hover:scale-[1.01]',
                isActive
                  ? 'bg-blue-500/15 text-blue-400'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100',
              )}
              href={href}
              key={href}
              onClick={onClose}
            >
              <Icon aria-hidden="true" size={18} />
              {label}
            </Link>
          )
        })}
      </nav>
    </>
  )
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const [isCatalogOpen, setIsCatalogOpen] = useState(false)
  const handleOpenCatalog = () => {
    setIsCatalogOpen(true)
    onClose()
  }

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950 md:flex">
        <SidebarPanel
          onClose={onClose}
          onOpenCatalog={handleOpenCatalog}
          pathname={pathname}
        />
      </aside>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            animate={{ x: 0, opacity: 1 }}
            className="fixed inset-y-0 right-0 z-50 flex h-screen w-[min(20rem,85vw)] flex-col border-l border-slate-800 bg-slate-950 md:hidden"
            exit={{ x: '100%', opacity: 0 }}
            initial={{ x: '100%', opacity: 0 }}
            id="primary-sidebar"
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
              <span className="text-sm font-semibold text-slate-100">
                Быстрый доступ
              </span>
              <Button
                aria-label="Закрыть меню"
                className="h-9 w-9 p-0"
                onClick={onClose}
                variant="ghost"
              >
                <X aria-hidden="true" size={18} />
              </Button>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-5">
              <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-500/20 font-semibold text-blue-300"
                >
                  I
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-100">inspector</p>
                  <p className="text-xs text-slate-400">Ученик</p>
                </div>
              </div>

              <Button
                className="w-full justify-start gap-3"
                onClick={handleOpenCatalog}
                variant="outline"
              >
                <ShoppingBag aria-hidden="true" size={18} />
                Открыть каталог
                <ArrowUpRight aria-hidden="true" className="ml-auto" size={16} />
              </Button>

              <Button className="mt-auto w-full justify-start gap-3" variant="ghost">
                <LogOut aria-hidden="true" size={18} />
                Выйти
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <nav
        aria-label="Мобильная навигация"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-slate-800 bg-slate-950/95 px-2 pt-2 backdrop-blur-xl md:hidden"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.5rem)' }}
      >
        {[
          { label: 'Курсы', href: '/', icon: LayoutGrid },
          { label: 'Избранное', href: '/favorites', icon: Star },
          { label: 'Поддержка', href: '/support', icon: LifeBuoy },
        ].map(({ href, icon: Icon, label }) => {
          const isActive =
            href === '/'
              ? pathname === '/' || pathname.startsWith('/courses/')
              : pathname === href || pathname.startsWith(`${href}/`)

          return (
            <Link
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-medium transition-colors',
                isActive
                  ? 'bg-indigo-500/10 text-indigo-300'
                  : 'text-slate-400 hover:text-slate-100',
              )}
              href={href}
              key={href}
            >
              <Icon aria-hidden="true" size={20} strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>

      <CatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
      />
    </>
  )
}
