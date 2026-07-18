import { motion } from 'framer-motion'
import { forwardRef, type InputHTMLAttributes } from 'react'
import { useTheme } from '../../theme/ThemeProvider'

interface OrganicInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
}

export const OrganicInput = forwardRef<HTMLInputElement, OrganicInputProps>(
  function OrganicInput({ label, hint, error, className = '', id, ...props }, ref) {
    const { isMoonlit } = useTheme()
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-')

    return (
      <motion.div
        className="flex flex-col gap-2"
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        <label
          htmlFor={inputId}
          className={`font-sans text-sm font-medium ${isMoonlit ? 'text-rice' : 'text-charcoal-soft'}`}
        >
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          className={`
            w-full rounded-2xl border-2 px-5 py-4
            font-sans text-lg outline-none
            transition-all duration-300
            min-h-[56px]
            placeholder:opacity-50
            focus:border-sage focus:ring-4 focus:ring-sage/20
            ${isMoonlit ? 'border-sage/30 bg-charcoal/40 text-rice placeholder:text-rice/50' : 'border-lotus-soft/60 bg-white/70 text-charcoal placeholder:text-charcoal-soft/50'}
            ${error ? 'border-terracotta focus:border-terracotta focus:ring-terracotta/20' : ''}
            ${className}
          `}
          {...props}
        />
        {hint && !error && (
          <p className={`text-sm ${isMoonlit ? 'text-rice/60' : 'text-charcoal-soft/70'}`}>
            {hint}
          </p>
        )}
        {error && <p className="text-sm text-terracotta">{error}</p>}
      </motion.div>
    )
  },
)
