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

  // Starts at 0.01, not 0: visually the same, but content at exactly
  // opacity 0 is treated as hidden by some crawlers and SEO tools, and every
  // home-page section starts out that way until it is scrolled to.

  return (
    <motion.div
      className={className}
      initial={prefersReducedMotion ? false : { opacity: 0.01, y: 40 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay }}
    >
      {children}
    </motion.div>
  )
}
