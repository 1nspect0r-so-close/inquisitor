'use client'

import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { Menu, Sun, X } from 'lucide-react'
import { Button } from '../ui/Button'
import { StudentSwitcher } from '../features/StudentSwitcher'

export interface HeaderProps {
  isSidebarOpen: boolean
  onMenuClick: () => void
}

export function Header({ isSidebarOpen, onMenuClick }: HeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 backdrop-blur sm:px-6">
      <Link
        className="text-xl font-bold tracking-tight text-slate-100"
        href="/"
      >
        ya300
      </Link>

      <div className="flex items-center gap-2 sm:gap-3">
        <StudentSwitcher />
        <Button
          aria-label="Тема оформления"
          className="hidden h-9 w-9 p-0 md:inline-flex"
          title="Тема оформления"
          variant="ghost"
        >
          <Sun aria-hidden="true" className="size-4" />
        </Button>
        <Button
          aria-controls="primary-sidebar"
          aria-expanded={isSidebarOpen}
          aria-label={isSidebarOpen ? 'Закрыть меню' : 'Открыть меню'}
          className="h-10 w-10 shrink-0 p-0"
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
                <X aria-hidden="true" size={20} />
              ) : (
                <Menu aria-hidden="true" size={20} />
              )}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>
    </header>
  )
}
