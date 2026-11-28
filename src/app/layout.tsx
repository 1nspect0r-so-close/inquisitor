import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Manrope } from 'next/font/google'
import { AppShell } from '@/components/layout/AppShell'
import { AnimatedBackground } from '@/components/layout/AnimatedBackground'
import './globals.css'

const manrope = Manrope({ subsets: ['latin', 'cyrillic'], display: 'swap' })

export const metadata: Metadata = {
  title: 'Inquisitorium — Library',
  description: 'Library Inquisitorium — курсы и подготовка к экзаменам.',
}

interface RootLayoutProps {
  children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ru">
      <body className={manrope.className}>
        <AnimatedBackground />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}