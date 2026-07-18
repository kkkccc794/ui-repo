import { motion, type HTMLMotionProps } from 'framer-motion'
import { useState, type ReactNode } from 'react'

interface RippleButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  fullWidth?: boolean
}

export function RippleButton({
  children,
  variant = 'primary',
  fullWidth = false,
  className = '',
  onClick,
  disabled,
  ...props
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([])

  const variants = {
    primary:
      'bg-terracotta text-white shadow-lg shadow-terracotta/25 hover:bg-terracotta-light active:scale-[0.98]',
    secondary:
      'bg-sage/15 text-sage-dark border border-sage/30 hover:bg-sage/25',
    ghost: 'bg-transparent text-charcoal-soft hover:bg-white/40',
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      const rect = e.currentTarget.getBoundingClientRect()
      const id = Date.now()
      setRipples((prev) => [
        ...prev,
        { x: e.clientX - rect.left, y: e.clientY - rect.top, id },
      ])
      setTimeout(
        () => setRipples((prev) => prev.filter((r) => r.id !== id)),
        600,
      )
    }
    onClick?.(e)
  }

  return (
    <motion.button
      type="button"
      className={`
        relative overflow-hidden rounded-2xl px-6 py-4
        font-sans text-base font-medium tracking-wide
        transition-colors duration-300
        min-h-[56px] min-w-[56px]
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      whileHover={disabled ? undefined : { scale: 1.015 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      onClick={handleClick}
      disabled={disabled}
      {...props}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          className="pointer-events-none absolute rounded-full bg-white/35 animate-ripple"
          style={{
            left: r.x,
            top: r.y,
            width: 20,
            height: 20,
            marginLeft: -10,
            marginTop: -10,
          }}
        />
      ))}
      <span className="relative z-10">{children}</span>
    </motion.button>
  )
}
