import { motion } from 'framer-motion'
import { useTheme } from '../../theme/ThemeProvider'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface WellnessTreeProps {
  /** Habit streak days — drives leaves, flowers, birds */
  streak?: number
  className?: string
}

/**
 * Living streak counter: tree grows leaves, flowers, and birds
 * as healthy habits are maintained.
 */
export function WellnessTree({ streak = 3, className = '' }: WellnessTreeProps) {
  const { isMoonlit } = useTheme()
  const reduced = useReducedMotion()

  const leafCount = Math.min(14, Math.max(3, streak))
  const flowerCount = Math.min(7, Math.floor(streak / 2))
  const birdCount = Math.min(3, Math.floor(streak / 5))

  const leaves = Array.from({ length: leafCount }, (_, i) => ({
    x: 70 + Math.cos((i / leafCount) * Math.PI * 2) * (28 + (i % 3) * 8),
    y: 55 + Math.sin((i / leafCount) * Math.PI * 2) * (22 + (i % 2) * 10),
    rot: (i * 37) % 360,
  }))

  const flowers = Array.from({ length: flowerCount }, (_, i) => ({
    x: 52 + (i % 3) * 28,
    y: 32 + Math.floor(i / 3) * 26,
  }))

  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 160 180" className="mx-auto h-44 w-44" aria-hidden>
        <ellipse
          cx="80"
          cy="168"
          rx="48"
          ry="8"
          fill={isMoonlit ? 'rgba(143,175,148,0.2)' : 'rgba(107,143,113,0.15)'}
        />

        <motion.path
          d="M78 165 Q76 120 72 90 Q70 70 80 55 Q90 70 88 90 Q84 120 82 165"
          fill="#8B6B4A"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.2 }}
        />

        <motion.ellipse
          cx="80"
          cy="58"
          rx="42"
          ry="36"
          fill={isMoonlit ? '#4A6B50' : '#6B8F71'}
          opacity="0.35"
          animate={reduced ? undefined : { scale: [1, 1.04, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />

        {leaves.map((leaf, i) => (
          <motion.ellipse
            key={`leaf-${i}`}
            cx={leaf.x}
            cy={leaf.y}
            rx="7"
            ry="12"
            fill={i % 2 === 0 ? '#8FAF94' : '#6B8F71'}
            transform={`rotate(${leaf.rot} ${leaf.x} ${leaf.y})`}
            initial={{ scale: 0, opacity: 0 }}
            animate={
              reduced
                ? { scale: 1, opacity: 0.9 }
                : { scale: [1, 1.06, 1], opacity: 0.9 }
            }
            transition={{
              delay: 0.35 + i * 0.07,
              type: 'spring',
              scale: { duration: 3 + (i % 3), repeat: Infinity, ease: 'easeInOut' },
            }}
          />
        ))}

        {flowers.map((f, i) => (
          <motion.g
            key={`flower-${i}`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.9 + i * 0.1, type: 'spring' }}
          >
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse
                key={a}
                cx={f.x}
                cy={f.y - 5}
                rx="3"
                ry="7"
                fill="#E8A8B8"
                transform={`rotate(${a} ${f.x} ${f.y})`}
              />
            ))}
            <circle cx={f.x} cy={f.y} r="3" fill="#D4A574" />
          </motion.g>
        ))}

        {Array.from({ length: birdCount }).map((_, i) => (
          <motion.path
            key={`bird-${i}`}
            d={`M${110 + i * 14} ${28 + i * 8} q4 -4 8 0 q-4 2 -8 0`}
            fill="none"
            stroke={isMoonlit ? '#F5D4DE' : '#4A4744'}
            strokeWidth="1.5"
            strokeLinecap="round"
            animate={
              reduced ? undefined : { x: [0, 8, 0], y: [0, -5, 0] }
            }
            transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </svg>

      <div className="mt-1 text-center">
        <p className={`font-serif text-2xl ${isMoonlit ? 'text-rice' : 'text-charcoal'}`}>
          {streak} day{streak === 1 ? '' : 's'}
        </p>
        <p className={`font-sans text-xs ${isMoonlit ? 'text-rice/60' : 'text-charcoal-soft'}`}>
          Your wellness tree is growing
        </p>
      </div>
    </div>
  )
}
