import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SakhiCompanion } from '../../components/sakhi/SakhiCompanion'
import { LivingBackground } from '../../components/layout/LivingBackground'
import { GlassCard } from '../../components/ui/GlassCard'
import { RippleButton } from '../../components/ui/RippleButton'
import { OrganicInput } from '../../components/ui/OrganicInput'
import { VineProgress } from '../../components/ui/VineProgress'
import { BloomLoader } from '../../components/ui/BloomLoader'
import { useTheme } from '../../theme/ThemeProvider'
import { useAuth } from '../../lib/AuthContext'
import { Phone, Mail, Sparkles } from 'lucide-react'

type Step = 'welcome' | 'name' | 'contact' | 'complete'

const stepOrder: Step[] = ['welcome', 'name', 'contact', 'complete']

export function OnboardingPage() {
  const navigate = useNavigate()
  const { isMoonlit, atmosphere } = useTheme()
  const { completeOnboarding } = useAuth()
  const [step, setStep] = useState<Step>('welcome')
  const [name, setName] = useState('')
  const [contactType, setContactType] = useState<'phone' | 'email'>('phone')
  const [contact, setContact] = useState('')
  const [errors, setErrors] = useState<{ name?: string; contact?: string }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const stepIndex = stepOrder.indexOf(step)
  const sakhiMood =
    step === 'welcome' ? 'idle' : step === 'complete' ? 'blooming' : 'happy'

  const goNext = () => {
    const idx = stepOrder.indexOf(step)
    if (idx < stepOrder.length - 1) setStep(stepOrder[idx + 1])
  }

  const validateName = () => {
    if (!name.trim()) {
      setErrors((e) => ({ ...e, name: 'What should Sakhi call you?' }))
      return false
    }
    setErrors((e) => ({ ...e, name: undefined }))
    return true
  }

  const validateContact = () => {
    const trimmed = contact.trim()
    if (!trimmed) {
      setErrors((e) => ({ ...e, contact: 'We need a way to reach you gently.' }))
      return false
    }
    if (contactType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrors((e) => ({ ...e, contact: 'That email doesn\'t look quite right.' }))
      return false
    }
    if (contactType === 'phone' && !/^[\d\s+\-()]{8,}$/.test(trimmed)) {
      setErrors((e) => ({ ...e, contact: 'Please enter a valid phone number.' }))
      return false
    }
    setErrors((e) => ({ ...e, contact: undefined }))
    return true
  }

  const handleFinish = async () => {
    setIsSubmitting(true)
    completeOnboarding({
      name: name.trim(),
      contact: contact.trim(),
      contactType,
    })
    await new Promise((r) => setTimeout(r, 900))
    setIsSubmitting(false)
    setStep('complete')
  }

  const textPrimary = isMoonlit ? 'text-rice' : 'text-charcoal'
  const textSecondary = isMoonlit ? 'text-rice/70' : 'text-charcoal-soft'

  return (
    <div className="relative min-h-dvh flex flex-col">
      <LivingBackground />

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col px-6 py-10">
        {/* Header */}
        <motion.header
          className="mb-6 flex flex-col items-center text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <SakhiCompanion mood={sakhiMood} size="lg" className="mb-4" />
          <p className={`font-sans text-xs uppercase tracking-[0.2em] ${textSecondary}`}>
            {atmosphere.label}
          </p>
          <h1 className={`mt-1 font-serif text-4xl ${textPrimary}`}>
            Sehat Sakhi
          </h1>
          <p className={`mt-2 max-w-xs font-sans text-base leading-relaxed ${textSecondary}`}>
            Your trusted friend on the wellness journey
          </p>
        </motion.header>

        {step !== 'welcome' && step !== 'complete' && (
          <VineProgress current={stepIndex} total={stepOrder.length} />
        )}

        <AnimatePresence mode="wait">
          {/* Welcome */}
          {step === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.5 }}
              className="flex flex-1 flex-col"
            >
              <GlassCard className="flex flex-1 flex-col p-8">
                <div className="mb-6 flex justify-center">
                  <Sparkles className="h-8 w-8 text-gold" aria-hidden />
                </div>
                <h2 className={`text-center font-serif text-2xl ${textPrimary}`}>
                  Namaste, friend
                </h2>
                <p className={`mt-4 text-center font-sans text-base leading-relaxed ${textSecondary}`}>
                  I'm Sakhi — here to walk beside you through every step of your health journey.
                  No long forms. Just your name and a way to stay connected.
                </p>

                {/* Decorative blooming illustration */}
                <svg
                  className="mx-auto my-8 h-32 w-full max-w-[240px]"
                  viewBox="0 0 240 120"
                  aria-hidden
                >
                  <motion.path
                    d="M20 110 Q60 80 120 60 Q180 40 220 30"
                    stroke="#6B8F71"
                    strokeWidth="2"
                    fill="none"
                    strokeDasharray="4 4"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, ease: 'easeOut' }}
                  />
                  {[
                    { cx: 60, cy: 85, r: 8, color: '#E8A8B8' },
                    { cx: 120, cy: 60, r: 12, color: '#D4A574' },
                    { cx: 180, cy: 42, r: 10, color: '#E8A8B8' },
                    { cx: 220, cy: 30, r: 14, color: '#C4704B' },
                  ].map((flower, i) => (
                    <motion.g key={i}>
                      <motion.circle
                        cx={flower.cx}
                        cy={flower.cy}
                        r={flower.r}
                        fill={flower.color}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.8 + i * 0.3, duration: 0.5, type: 'spring' }}
                      />
                      {[0, 72, 144, 216, 288].map((angle) => (
                        <motion.ellipse
                          key={angle}
                          cx={flower.cx}
                          cy={flower.cy - flower.r * 0.5}
                          rx={flower.r * 0.4}
                          ry={flower.r * 0.9}
                          fill={flower.color}
                          opacity="0.7"
                          transform={`rotate(${angle} ${flower.cx} ${flower.cy})`}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 1 + i * 0.3, duration: 0.4 }}
                        />
                      ))}
                    </motion.g>
                  ))}
                </svg>

                <div className="mt-auto space-y-3">
                  <RippleButton fullWidth onClick={goNext}>
                    Begin your journey
                  </RippleButton>
                  <RippleButton
                    fullWidth
                    variant="ghost"
                    onClick={() => navigate('/login')}
                    className={isMoonlit ? 'text-rice/80' : ''}
                  >
                    I already have an account
                  </RippleButton>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Name */}
          {step === 'name' && (
            <motion.div
              key="name"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.5 }}
              className="flex flex-1 flex-col"
            >
              <GlassCard className="flex flex-1 flex-col p-8">
                <h2 className={`font-serif text-2xl ${textPrimary}`}>
                  What should I call you?
                </h2>
                <p className={`mt-2 font-sans text-base ${textSecondary}`}>
                  Just your first name — we'll keep things personal and warm.
                </p>

                <div className="my-8">
                  <OrganicInput
                    label="Your name"
                    placeholder="e.g. Priya"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    error={errors.name}
                    autoFocus
                    autoComplete="given-name"
                  />
                </div>

                <div className="mt-auto flex gap-3">
                  <RippleButton
                    variant="secondary"
                    onClick={() => setStep('welcome')}
                    className="flex-1"
                  >
                    Back
                  </RippleButton>
                  <RippleButton
                    className="flex-[2]"
                    onClick={() => {
                      if (validateName()) goNext()
                    }}
                  >
                    Continue
                  </RippleButton>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Contact */}
          {step === 'contact' && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.5 }}
              className="flex flex-1 flex-col"
            >
              <GlassCard className="flex flex-1 flex-col p-8">
                <h2 className={`font-serif text-2xl ${textPrimary}`}>
                  Stay connected, {name.split(' ')[0]}
                </h2>
                <p className={`mt-2 font-sans text-base ${textSecondary}`}>
                  One quick detail so Sakhi can gently remind and support you.
                </p>

                {/* Contact type toggle */}
                <div className="my-6 flex gap-3">
                  {(['phone', 'email'] as const).map((type) => {
                    const Icon = type === 'phone' ? Phone : Mail
                    const active = contactType === type
                    return (
                      <motion.button
                        key={type}
                        type="button"
                        onClick={() => {
                          setContactType(type)
                          setContact('')
                          setErrors((e) => ({ ...e, contact: undefined }))
                        }}
                        className={`
                          flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 py-4
                          font-sans text-sm font-medium capitalize transition-all min-h-[56px]
                          ${active
                            ? 'border-sage bg-sage/15 text-sage-dark'
                            : isMoonlit
                              ? 'border-sage/20 text-rice/60 hover:border-sage/40'
                              : 'border-lotus-soft/50 text-charcoal-soft hover:border-sage/30'
                          }
                        `}
                        whileTap={{ scale: 0.97 }}
                      >
                        <Icon className="h-5 w-5" />
                        {type}
                      </motion.button>
                    )
                  })}
                </div>

                <OrganicInput
                  label={contactType === 'phone' ? 'Phone number' : 'Email address'}
                  placeholder={
                    contactType === 'phone' ? '+91 98765 43210' : 'you@example.com'
                  }
                  type={contactType === 'phone' ? 'tel' : 'email'}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  error={errors.contact}
                  hint="We'll never share this. Only gentle reminders."
                  autoFocus
                  autoComplete={contactType === 'phone' ? 'tel' : 'email'}
                />

                <div className="mt-auto flex gap-3 pt-8">
                  <RippleButton
                    variant="secondary"
                    onClick={() => setStep('name')}
                    className="flex-1"
                  >
                    Back
                  </RippleButton>
                  <RippleButton
                    className="flex-[2]"
                    disabled={isSubmitting}
                    onClick={async () => {
                      if (validateContact()) await handleFinish()
                    }}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-3">
                        <BloomLoader size={28} />
                        Blooming…
                      </span>
                    ) : (
                      'Meet Sakhi'
                    )}
                  </RippleButton>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Complete */}
          {step === 'complete' && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-1 flex-col"
            >
              <GlassCard className="flex flex-1 flex-col items-center p-8 text-center">
                <SakhiCompanion mood="blooming" size="lg" className="mb-6" />

                <motion.h2
                  className={`font-serif text-3xl ${textPrimary}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  Welcome, {name.split(' ')[0]}
                </motion.h2>
                <motion.p
                  className={`mt-4 max-w-xs font-sans text-base leading-relaxed ${textSecondary}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  Sakhi is here with you — quietly supporting every step of your wellness journey.
                </motion.p>

                {/* Blooming flower loading complete animation */}
                <motion.svg
                  className="my-8 h-24 w-24"
                  viewBox="0 0 100 100"
                  aria-hidden
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                >
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                    <motion.ellipse
                      key={angle}
                      cx="50"
                      cy="30"
                      rx="8"
                      ry="20"
                      fill="#E8A8B8"
                      transform={`rotate(${angle} 50 50)`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.8 + i * 0.08, type: 'spring' }}
                    />
                  ))}
                  <circle cx="50" cy="50" r="12" fill="#D4A574" />
                </motion.svg>

                <RippleButton
                  fullWidth
                  className="mt-auto"
                  onClick={() => navigate('/home')}
                >
                  Enter your garden
                </RippleButton>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
