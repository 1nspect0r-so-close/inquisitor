import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export type CardProps = HTMLAttributes<HTMLDivElement>

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-700 bg-[#1e293b] p-5 transition-all duration-200 hover:scale-[1.01]',
        className,
      )}
      {...props}
    />
  )
}
