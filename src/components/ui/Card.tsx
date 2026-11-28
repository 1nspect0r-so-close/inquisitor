import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export type CardProps = HTMLAttributes<HTMLDivElement>

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-700 bg-[#1e293b] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]',
        className,
      )}
      {...props}
    />
  )
}
