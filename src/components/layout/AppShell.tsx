import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { LivingBackground } from './LivingBackground'
import { BottomNav } from './BottomNav'
import { SakhiCompanion, type SakhiMood } from '../sakhi/SakhiCompanion'
import { VoiceBubble } from '../voice/VoiceBubble'
import { useTheme } from '../../theme/ThemeProvider'
import { useScrollOffset } from '../../hooks/useScrollOffset'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface AppShellProps {
  children: ReactNode
  showNav?: boolean
  showVoice?: boolean
  showSakhi?: boolean
  sakhiMood?: SakhiMood
  title?: string
  subtitle?: string
  action?: ReactNode
}

export function AppShell({
  children,
  showNav = true,
  showVoice = true,
  showSakhi = true,
  sakhiMood = 'idle',
  title,
  subtitle,
  action,
}: AppShellProps) {
  const { isMoonlit, atmosphere } = useTheme()
  const scrollY = useScrollOffset()
  const reduced = useReducedMotion()
  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'

  return (
    <div className="relative min-h-dvh">
      <LivingBackground />

      <motion.div
        className={`relative z-10 mx-auto max-w-md px-5 ${showNav ? 'pb-32' : 'pb-10'} pt-8`}
        initial={reduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        {(title || showSakhi) && (
          <header className="mb-6 flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className={`font-sans text-[10px] uppercase tracking-[0.22em] ${muted}`}>
                {atmosphere.label} · Sehat Sakhi
              </p>
              {title && (
                <h1 className={`mt-1 font-serif text-3xl leading-tight ${text}`}>
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className={`mt-1 font-sans text-sm leading-relaxed ${muted}`}>
                  {subtitle}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {action}
              {showSakhi && (
                <SakhiCompanion
                  mood={sakhiMood}
                  size="sm"
                  followY={reduced ? 0 : scrollY}
                />
              )}
            </div>
          </header>
        )}

        {children}
      </motion.div>

      {showVoice && showNav && <VoiceBubble />}
      {showNav && <BottomNav />}
    </div>
  )
}
