import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { useTheme } from '../../theme/ThemeProvider'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface Particle {
  id: number
  x: number
  y: number
  size: number
  duration: number
  delay: number
  kind: 'dot' | 'petal'
}

/** Drifting fireflies and soft petals tinted by atmosphere */
export function FloatingParticles() {
  const { atmosphere } = useTheme()
  const reducedMotion = useReducedMotion()

  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 2 + Math.random() * 5,
        duration: 14 + Math.random() * 18,
        delay: Math.random() * 6,
        kind: i % 5 === 0 ? 'petal' : 'dot',
      })),
    [],
  )

  if (reducedMotion) return null

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) =>
        p.kind === 'petal' ? (
          <motion.div
            key={p.id}
            className="absolute"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size * 2.2,
              height: p.size * 3.2,
              borderRadius: '50% 50% 50% 0',
              background: atmosphere.particleColor,
              opacity: 0.28,
              filter: `blur(${p.size > 4 ? 0.5 : 0}px)`,
            }}
            animate={{
              y: [0, -50, -90],
              x: [0, 20, -12],
              rotate: [0, 25, -10],
              opacity: [0.15, 0.45, 0.1],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ) : (
          <motion.div
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              background: atmosphere.particleColor,
              boxShadow: `0 0 ${p.size * 3}px ${atmosphere.particleColor}`,
              opacity: 0.45,
            }}
            animate={{
              y: [0, -40, -80, -40, 0],
              x: [0, 15, -10, 20, 0],
              opacity: [0.2, 0.7, 0.35, 0.55, 0.2],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ),
      )}
    </div>
  )
}
