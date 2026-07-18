import { motion } from 'framer-motion'
import { useTheme } from '../../theme/ThemeProvider'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export type SakhiMood = 'idle' | 'happy' | 'listening' | 'blooming'

interface SakhiCompanionProps {
  mood?: SakhiMood
  size?: 'sm' | 'md' | 'lg'
  /** Extra Y follow from scroll (px) */
  followY?: number
  className?: string
}

const sizes = { sm: 56, md: 88, lg: 128 }

/**
 * Living Sakhi companion — glowing lotus with a soft diya heart.
 * Reacts by breathing, blooming, and sparkling with mood.
 */
export function SakhiCompanion({
  mood = 'idle',
  size = 'md',
  followY = 0,
  className = '',
}: SakhiCompanionProps) {
  const { atmosphere, isMoonlit } = useTheme()
  const reducedMotion = useReducedMotion()
  const dim = sizes[size]

  const breatheScale = mood === 'listening' ? [1, 1.14, 1] : [1, 1.06, 1]
  const breatheDuration = mood === 'listening' ? 1.8 : 4.2
  const petal = isMoonlit ? '#F5D4DE' : '#E8A8B8'

  return (
    <motion.div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: dim, height: dim }}
      animate={
        reducedMotion
          ? { y: followY * 0.2 }
          : { y: [0 + followY * 0.35, -6 + followY * 0.35, 0 + followY * 0.35] }
      }
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden={false}
    >
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle, ${atmosphere.sakhiGlow}70 0%, transparent 72%)`,
        }}
        animate={
          reducedMotion
            ? undefined
            : {
                scale: breatheScale,
                opacity: [0.45, 0.95, 0.45],
              }
        }
        transition={{
          duration: breatheDuration,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Soft firefly rings when listening */}
      {mood === 'listening' && !reducedMotion && (
        <>
          <motion.span
            className="absolute inset-1 rounded-full border border-gold/40"
            animate={{ scale: [1, 1.35], opacity: [0.5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
          <motion.span
            className="absolute inset-3 rounded-full border border-lotus/50"
            animate={{ scale: [1, 1.45], opacity: [0.45, 0] }}
            transition={{ duration: 1.6, delay: 0.35, repeat: Infinity }}
          />
        </>
      )}

      <motion.div
        className="relative z-10"
        animate={
          reducedMotion
            ? undefined
            : {
                scale: mood === 'blooming' ? [1, 1.22, 1] : breatheScale,
                rotate: mood === 'happy' ? [0, 3, -3, 0] : 0,
              }
        }
        transition={{
          duration: mood === 'blooming' ? 0.9 : breatheDuration,
          repeat: mood === 'blooming' ? 0 : Infinity,
          ease: 'easeInOut',
        }}
      >
        <svg
          width={dim * 0.72}
          height={dim * 0.72}
          viewBox="0 0 80 80"
          aria-label="Sakhi companion — a gentle glowing lotus"
          role="img"
        >
          {[0, 60, 120, 180, 240, 300].map((angle, i) => (
            <motion.ellipse
              key={angle}
              cx="40"
              cy="28"
              rx="10"
              ry="22"
              fill={petal}
              transform={`rotate(${angle} 40 40)`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: mood === 'blooming' ? [0.85, 1.08, 1] : 1,
                opacity: 0.82 + i * 0.02,
              }}
              transition={{ delay: i * 0.08, duration: 0.65, ease: 'easeOut' }}
            />
          ))}

          {/* Diya flame heart */}
          <motion.circle
            cx="40"
            cy="40"
            r="11"
            fill="#D4A574"
            animate={
              reducedMotion
                ? undefined
                : { fill: ['#D4A574', '#E8C892', '#D4A574'] }
            }
            transition={{ duration: 2.8, repeat: Infinity }}
          />
          <circle cx="40" cy="40" r="5.5" fill="#FFF8F0" opacity="0.92" />

          {(mood === 'happy' || mood === 'blooming') && !reducedMotion && (
            <>
              {[18, 62, 40].map((x, i) => (
                <motion.circle
                  key={x}
                  cx={x}
                  cy={12 + i * 4}
                  r="2"
                  fill="#E8C892"
                  animate={{ opacity: [0, 1, 0], y: [0, -10, -18] }}
                  transition={{
                    duration: 1.6,
                    delay: i * 0.25,
                    repeat: Infinity,
                  }}
                />
              ))}
            </>
          )}
        </svg>
      </motion.div>
    </motion.div>
  )
}
