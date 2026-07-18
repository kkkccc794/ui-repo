import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LivingBackground } from '../../components/layout/LivingBackground'
import { SakhiCompanion } from '../../components/sakhi/SakhiCompanion'
import { GlassCard } from '../../components/ui/GlassCard'
import { RippleButton } from '../../components/ui/RippleButton'
import { OrganicInput } from '../../components/ui/OrganicInput'
import { VineProgress } from '../../components/ui/VineProgress'
import { BloomLoader } from '../../components/ui/BloomLoader'
import { useTheme } from '../../theme/ThemeProvider'
import { useAuth } from '../../lib/AuthContext'

type Step = 0 | 1

export function LoginPage() {
  const navigate = useNavigate()
  const { isMoonlit, atmosphere } = useTheme()
  const { login, requestOtp } = useAuth()

  const [step, setStep] = useState<Step>(0)
  const [contactType, setContactType] = useState<'phone' | 'email'>('phone')
  const [contact, setContact] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mood, setMood] = useState<'idle' | 'listening' | 'happy' | 'blooming'>('idle')

  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'

  const validateContact = () => {
    const value = contact.trim()
    if (!value) {
      setError(contactType === 'phone' ? 'Phone number is required.' : 'Email is required.')
      return false
    }
    if (contactType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError('Enter a valid email address.')
      return false
    }
    if (contactType === 'phone' && !/^[\d\s+\-()]{8,}$/.test(value)) {
      setError('Enter a valid phone number.')
      return false
    }
    setError('')
    return true
  }

  const goToOtp = async () => {
    if (!validateContact()) return
    setLoading(true)
    setMood('listening')
    await requestOtp(contact.trim())
    setLoading(false)
    setMood('happy')
    setStep(1)
  }

  const completeLogin = async () => {
    if (otp.trim().length < 4) {
      setError('Enter the 4–6 digit OTP.')
      return
    }
    setError('')
    setLoading(true)
    setMood('listening')
    const ok = await login(contact.trim(), contactType, otp.trim())
    if (!ok) {
      setError('Invalid OTP. Please try again.')
      setLoading(false)
      setMood('idle')
      return
    }
    setMood('blooming')
    await new Promise((r) => setTimeout(r, 500))
    setLoading(false)
    navigate('/home')
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center px-5 py-10">
      <LivingBackground />

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <SakhiCompanion mood={mood} size="lg" className="mb-3" />
          <p className={`font-sans text-[10px] uppercase tracking-[0.22em] ${muted}`}>
            {atmosphere.label}
          </p>
          <h1 className={`mt-1 font-serif text-3xl ${text}`}>Sehat Sakhi</h1>
          <p className={`mt-1 max-w-xs font-sans text-sm leading-relaxed ${muted}`}>
            Your trusted friend on the wellness journey
          </p>
        </div>

        <VineProgress current={step} total={2} />

        <GlassCard className="p-7">
          {loading && step === 1 ? (
            <div className="flex flex-col items-center py-10">
              <BloomLoader label="Opening your garden…" />
            </div>
          ) : step === 0 ? (
            <form
              className="flex flex-col gap-5"
              onSubmit={(e) => {
                e.preventDefault()
                void goToOtp()
              }}
            >
              <div>
                <h2 className={`font-serif text-2xl ${text}`}>Welcome back</h2>
                <p className={`mt-1 font-sans text-sm ${muted}`}>
                  Sign in gently — phone or email, then a quiet code.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['phone', 'email'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setContactType(type)
                      setContact('')
                      setError('')
                      setMood('happy')
                    }}
                    className={`min-h-[52px] rounded-2xl border-2 px-3 py-3 font-sans text-sm font-medium capitalize transition-colors ${
                      contactType === type
                        ? 'border-sage bg-sage/15 text-sage-dark'
                        : isMoonlit
                          ? 'border-sage/20 text-rice/65'
                          : 'border-lotus-soft/50 text-charcoal-soft'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <OrganicInput
                label={contactType === 'phone' ? 'Phone number' : 'Email address'}
                placeholder={
                  contactType === 'phone' ? '+91 98765 43210' : 'name@example.com'
                }
                type={contactType === 'phone' ? 'tel' : 'email'}
                value={contact}
                onChange={(e) => {
                  setContact(e.target.value)
                  setMood(e.target.value ? 'listening' : 'idle')
                }}
                error={error}
                autoComplete={contactType === 'phone' ? 'tel' : 'email'}
              />

              <RippleButton type="submit" fullWidth disabled={loading}>
                {loading ? 'Sending…' : 'Continue'}
              </RippleButton>

              <p className={`text-center font-sans text-sm ${muted}`}>
                New here?{' '}
                <Link
                  to="/onboarding"
                  className="font-medium text-terracotta underline-offset-2 hover:underline"
                >
                  Meet Sakhi
                </Link>
              </p>
            </form>
          ) : (
            <form
              className="flex flex-col gap-5"
              onSubmit={(e) => {
                e.preventDefault()
                void completeLogin()
              }}
            >
              <div>
                <h2 className={`font-serif text-2xl ${text}`}>Enter your code</h2>
                <p className={`mt-1 font-sans text-sm ${muted}`}>
                  Sent to <span className={`font-medium ${text}`}>{contact}</span>
                </p>
              </div>

              <OrganicInput
                label="One-time code"
                placeholder="••••••"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                  setMood('listening')
                }}
                error={error}
                maxLength={6}
              />

              <RippleButton type="submit" fullWidth disabled={loading}>
                Enter your garden
              </RippleButton>

              <div className="flex justify-between">
                <button
                  type="button"
                  className={`font-sans text-sm ${muted} hover:underline`}
                  onClick={() => {
                    setStep(0)
                    setOtp('')
                    setError('')
                    setMood('idle')
                  }}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="font-sans text-sm font-medium text-terracotta hover:underline"
                  onClick={() => void goToOtp()}
                >
                  Resend
                </button>
              </div>
            </form>
          )}
        </GlassCard>
      </motion.div>
    </div>
  )
}
