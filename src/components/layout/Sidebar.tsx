'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutGrid,
  LifeBuoy,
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
          className="bg-gradient-to-r from-indigo-300 to-cyan-300 bg-clip-text font-serif text-xs font-semibold tracking-wide text-transparent md:text-sm"
          href="/"
        >
          Library Inquisitorium
        </Link>
        <Button
          aria-label="Закрыть меню"
          className="h-8 w-8 p-0 md:hidden"
          onClick={onClose}
          variant="ghost"
        >
          <X aria-hidden="true" size={18} strokeWidth={1.5} />
        </Button>
      </div>

      <nav aria-label="Основная навигация" className="flex-1 space-y-1 px-3 py-6">
        {navigationItems.slice(0, 2).map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href

          return (
            <Link
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]',
                isActive
                  ? 'bg-blue-500/15 text-blue-400'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100',
              )}
              href={href}
              key={href}
              onClick={onClose}
            >
              <Icon aria-hidden="true" size={18} strokeWidth={1.5} />
              {label}
            </Link>
          )
        })}

        <button
          aria-haspopup="dialog"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-400 transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-900 hover:text-slate-100 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
          onClick={onOpenCatalog}
          type="button"
        >
          <ShoppingBag aria-hidden="true" size={18} strokeWidth={1.5} />
          Каталог
        </button>

        {navigationItems.slice(2).map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`)

          return (
            <Link
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]',
                isActive
                  ? 'bg-blue-500/15 text-blue-400'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100',
              )}
              href={href}
              key={href}
              onClick={onClose}
            >
              <Icon aria-hidden="true" size={18} strokeWidth={1.5} />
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
            <SidebarPanel
              onClose={onClose}
              onOpenCatalog={handleOpenCatalog}
              pathname={pathname}
            />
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
              <Icon
                aria-hidden="true"
                size={18}
                strokeWidth={isActive ? 1.8 : 1.5}
              />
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
