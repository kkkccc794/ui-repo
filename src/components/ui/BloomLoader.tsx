import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface BloomLoaderProps {
  size?: number
  label?: string
}

/** Loading spinner replaced by a blooming flower */
export function BloomLoader({ size = 48, label }: BloomLoaderProps) {
  const reduced = useReducedMotion()

  return (
    <div className="flex flex-col items-center gap-3" role="status" aria-label={label ?? 'Loading'}>
      <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden>
        {[0, 60, 120, 180, 240, 300].map((angle, i) => (
          <motion.ellipse
            key={angle}
            cx="40"
            cy="24"
            rx="8"
            ry="18"
            fill="#E8A8B8"
            transform={`rotate(${angle} 40 40)`}
            animate={
              reduced
                ? undefined
                : {
                    scale: [0.7, 1, 0.7],
                    opacity: [0.5, 1, 0.5],
                  }
            }
            transition={{
              duration: 1.6,
              delay: i * 0.12,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
        <circle cx="40" cy="40" r="9" fill="#D4A574" />
        <circle cx="40" cy="40" r="4" fill="#FFF8F0" opacity="0.85" />
      </svg>
      {label && (
        <p className="font-sans text-sm text-charcoal-soft">{label}</p>
      )}
    </div>
  )
}
