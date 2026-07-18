import { NavLink } from 'react-router-dom'
import { Home, ClipboardList, Sparkles, Settings } from 'lucide-react'
import { useTheme } from '../../theme/ThemeProvider'
import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

const tabs = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/records', label: 'Records', icon: ClipboardList },
  { to: '/prepare', label: 'Prepare', icon: Sparkles },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function BottomNav() {
  const { isMoonlit } = useTheme()
  const reduced = useReducedMotion()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
      aria-label="Main"
    >
      <div
        className="relative mx-auto flex max-w-md items-center justify-around rounded-3xl border px-1 py-2 backdrop-blur-md"
        style={{
          background: isMoonlit
            ? 'rgba(42, 40, 38, 0.82)'
            : 'rgba(255, 255, 255, 0.72)',
          borderColor: isMoonlit
            ? 'rgba(143, 175, 148, 0.25)'
            : 'rgba(232, 168, 184, 0.35)',
          boxShadow: isMoonlit
            ? '0 8px 32px rgba(0,0,0,0.35)'
            : '0 8px 32px rgba(107, 143, 113, 0.15)',
        }}
      >
        {!reduced && (
          <motion.div
            className="pointer-events-none absolute inset-x-10 -bottom-1 h-1 rounded-full bg-sage/40 blur-sm"
            animate={{ opacity: [0.35, 0.85, 0.35], scaleX: [0.9, 1, 0.9] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden
          />
        )}

        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-h-[56px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 font-sans text-[11px] transition-colors ${
                isActive
                  ? isMoonlit
                    ? 'text-lotus-soft'
                    : 'text-sage-dark'
                  : isMoonlit
                    ? 'text-rice/55'
                    : 'text-charcoal-soft'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`relative rounded-xl p-1.5 ${isActive ? 'bg-sage/15' : ''}`}
                >
                  {isActive && !reduced && (
                    <motion.span
                      layoutId="nav-bloom"
                      className="absolute inset-0 rounded-xl bg-lotus/20"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    />
                  )}
                  <Icon
                    className="relative z-10 h-5 w-5"
                    strokeWidth={isActive ? 2.25 : 1.75}
                  />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
