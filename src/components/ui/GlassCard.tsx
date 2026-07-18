import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useTheme } from '../../theme/ThemeProvider'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface GlassCardProps {
  children: ReactNode
  className?: string
  delay?: number
  /** Soft floating lift — use sparingly for hero cards */
  float?: boolean
  onClick?: () => void
}

export function GlassCard({
  children,
  className = '',
  delay = 0,
  float = false,
  onClick,
}: GlassCardProps) {
  const { isMoonlit } = useTheme()
  const reduced = useReducedMotion()

  return (
    <motion.div
      className={`rounded-3xl border backdrop-blur-md ${className}`}
      style={{
        background: isMoonlit
          ? 'rgba(42, 40, 38, 0.55)'
          : 'rgba(255, 255, 255, 0.62)',
        borderColor: isMoonlit
          ? 'rgba(143, 175, 148, 0.25)'
          : 'rgba(255, 255, 255, 0.78)',
        boxShadow: isMoonlit
          ? '0 8px 32px rgba(0,0,0,0.3)'
          : '0 8px 32px rgba(107, 143, 113, 0.12)',
      }}
      initial={{ opacity: 0, y: 24 }}
      animate={
        float && !reduced
          ? { opacity: 1, y: [0, -5, 0] }
          : { opacity: 1, y: 0 }
      }
      transition={
        float && !reduced
          ? {
              opacity: { duration: 0.6, delay },
              y: {
                duration: 6.5,
                delay: delay + 0.6,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }
          : { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }
      }
      onClick={onClick}
    >
      {children}
    </motion.div>
  )
}
