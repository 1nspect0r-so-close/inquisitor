'use client'

import { motion, useReducedMotion } from 'framer-motion'

export function AnimatedBackground() {
  const reduceMotion = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-slate-950"
    >
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : { x: [0, 70, 20, 0], y: [0, 45, 80, 0], scale: [1, 1.12, 0.95, 1] }
        }
        className="absolute -left-40 -top-48 h-[34rem] w-[34rem] rounded-full bg-violet-700/25 blur-[100px]"
        transition={{ duration: 38, ease: 'easeInOut', repeat: Infinity }}
      />
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : { x: [0, -65, -20, 0], y: [0, 80, 30, 0], scale: [1, 0.92, 1.1, 1] }
        }
        className="absolute -right-48 top-1/4 h-[38rem] w-[38rem] rounded-full bg-blue-600/20 blur-[110px]"
        transition={{
          duration: 46,
          ease: 'easeInOut',
          repeat: Infinity,
          delay: 2,
        }}
      />
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : { x: [0, 50, -45, 0], y: [0, -55, -25, 0], scale: [1, 1.1, 0.94, 1] }
        }
        className="absolute -bottom-64 left-1/4 h-[34rem] w-[34rem] rounded-full bg-cyan-600/15 blur-[110px]"
        transition={{
          duration: 42,
          ease: 'easeInOut',
          repeat: Infinity,
          delay: 4,
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_10%,rgba(2,6,23,0.56)_100%)]" />
    </div>
  )
}
