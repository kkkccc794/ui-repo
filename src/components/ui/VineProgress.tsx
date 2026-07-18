import { motion } from 'framer-motion'
import { Leaf } from 'lucide-react'
import { useTheme } from '../../theme/ThemeProvider'

interface VineProgressProps {
  current: number
  total: number
}

/** Progress shown as a growing vine instead of a bar */
export function VineProgress({ current, total }: VineProgressProps) {
  const { isMoonlit } = useTheme()
  const progress = Math.min(1, (current + 1) / total)

  return (
    <div className="mb-6" aria-label={`Step ${current + 1} of ${total}`}>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Leaf className="h-4 w-4 text-sage" aria-hidden />
          <span className={`font-sans text-xs ${isMoonlit ? 'text-rice/60' : 'text-charcoal-soft'}`}>
            Growing with you
          </span>
        </div>
        <span className={`font-sans text-xs ${isMoonlit ? 'text-rice/60' : 'text-charcoal-soft'}`}>
          {current + 1}/{total}
        </span>
      </div>

      <svg className="h-11 w-full" viewBox="0 0 320 44" preserveAspectRatio="none" aria-hidden>
        <path
          d="M8 30 Q80 10 160 24 T312 20"
          fill="none"
          stroke={isMoonlit ? 'rgba(143,175,148,0.25)' : 'rgba(107,143,113,0.2)'}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <motion.path
          d="M8 30 Q80 10 160 24 T312 20"
          fill="none"
          stroke="#6B8F71"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: progress }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        {Array.from({ length: total }).map((_, i) => {
          const x = 8 + (i / Math.max(total - 1, 1)) * 304
          const done = i <= current
          const cy = i % 2 === 0 ? 26 : 18
          return (
            <g key={i}>
              <motion.circle
                cx={x}
                cy={cy}
                r={done ? 5.5 : 3.5}
                fill={done ? (i === current ? '#D4A574' : '#E8A8B8') : '#C8D5CA'}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.12 * i, type: 'spring' }}
              />
              {done && i === current && (
                <motion.circle
                  cx={x}
                  cy={cy}
                  r="9"
                  fill="none"
                  stroke="#D4A574"
                  strokeWidth="1"
                  initial={{ scale: 0.6, opacity: 0.8 }}
                  animate={{ scale: 1.4, opacity: 0 }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                />
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
