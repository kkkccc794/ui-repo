import { motion } from 'framer-motion'
import { useTheme } from '../../theme/ThemeProvider'
import { FloatingParticles } from './FloatingParticles'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/** Breathing sky, soft blobs, vines, and lotus — atmosphere shifts with time of day */
export function LivingBackground() {
  const { atmosphere, isMoonlit, timeOfDay } = useTheme()
  const reducedMotion = useReducedMotion()

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <motion.div
        key={atmosphere.id}
        className="absolute inset-0"
        style={{ background: atmosphere.gradient }}
        initial={{ opacity: 0.6 }}
        animate={
          reducedMotion
            ? { opacity: 1 }
            : {
                scale: [1, 1.025, 1],
                opacity: [0.94, 1, 0.94],
              }
        }
        transition={{
          opacity: { duration: 1.2 },
          scale: { duration: 9, repeat: Infinity, ease: 'easeInOut' },
        }}
      />

      {/* Soft sun / moon disc */}
      <motion.div
        className="absolute rounded-full blur-2xl"
        style={{
          width: timeOfDay === 'moonlit' ? 120 : 160,
          height: timeOfDay === 'moonlit' ? 120 : 160,
          top: '6%',
          right: '8%',
          background:
            timeOfDay === 'moonlit'
              ? 'rgba(245, 212, 222, 0.35)'
              : timeOfDay === 'sunset'
                ? 'rgba(196, 112, 75, 0.45)'
                : timeOfDay === 'sunrise'
                  ? 'rgba(232, 200, 146, 0.55)'
                  : 'rgba(255, 248, 230, 0.5)',
        }}
        animate={reducedMotion ? undefined : { y: [0, 12, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
      />

      {!reducedMotion && (
        <>
          <motion.div
            className="absolute -top-32 -right-32 h-96 w-96 rounded-full blur-3xl"
            style={{ background: atmosphere.accentGlow }}
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full blur-3xl"
            style={{ background: 'rgba(232, 168, 184, 0.22)' }}
            animate={{ x: [0, -25, 0], y: [0, 15, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
        </>
      )}

      <FloatingParticles />

      {/* Growing vine — bottom left */}
      <svg
        className="absolute bottom-0 left-0 h-56 w-56 opacity-35"
        viewBox="0 0 200 220"
        fill="none"
        aria-hidden
      >
        <motion.path
          d="M0 220 Q35 180 55 140 T95 80 T140 35 T175 10"
          stroke={isMoonlit ? '#8FAF94' : '#6B8F71'}
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 3.2, ease: 'easeOut' }}
        />
        <motion.path
          d="M55 140 Q70 120 88 125"
          stroke={isMoonlit ? '#8FAF94' : '#6B8F71'}
          strokeWidth="1.6"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.2, duration: 1.4 }}
        />
        {[
          { cx: 95, cy: 80, r: 5 },
          { cx: 140, cy: 35, r: 6 },
          { cx: 175, cy: 10, r: 7 },
          { cx: 88, cy: 125, r: 4 },
        ].map((f, i) => (
          <motion.circle
            key={i}
            cx={f.cx}
            cy={f.cy}
            r={f.r}
            fill={i % 2 === 0 ? '#E8A8B8' : '#D4A574'}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.8 + i * 0.25, type: 'spring' }}
          />
        ))}
      </svg>

      {/* Decorative lotus — top right */}
      <svg
        className="absolute top-10 right-4 h-28 w-28 opacity-25"
        viewBox="0 0 100 100"
        aria-hidden
      >
        <motion.g
          animate={reducedMotion ? undefined : { rotate: [0, 6, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        >
          {[0, 72, 144, 216, 288].map((angle, i) => (
            <ellipse
              key={angle}
              cx="50"
              cy="35"
              rx="12"
              ry="28"
              fill="#E8A8B8"
              transform={`rotate(${angle} 50 50)`}
              opacity={0.55 + i * 0.08}
            />
          ))}
          <circle cx="50" cy="50" r="8" fill="#D4A574" />
        </motion.g>
      </svg>
    </div>
  )
}
