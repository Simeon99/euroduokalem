'use client'

import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/**
 * Shared scroll-entrance used for home-page sections. Mirrors the
 * whileInView/useReducedMotion pattern already established in
 * SeedlingsPath.tsx so every section reveals the same way instead of
 * each one inventing its own timing.
 */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 40 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay }}
    >
      {children}
    </motion.div>
  )
}
