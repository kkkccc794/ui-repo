import { useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { RippleButton } from '../components/ui/RippleButton'
import { VineProgress } from '../components/ui/VineProgress'
import { BloomLoader } from '../components/ui/BloomLoader'
import { savePrepAnswers, getPrepAnswers, type VisitPrepAnswer } from '../lib/data'
import { useTheme } from '../theme/ThemeProvider'
import { motion } from 'framer-motion'

const questions = [
  {
    q: 'Any new symptoms since your last visit?',
    hint: 'One thing at a time — yes or no is enough.',
  },
  {
    q: 'Have you been taking your medicines regularly?',
    hint: 'Be honest — Sakhi won’t judge.',
  },
  {
    q: 'Any side effects you noticed?',
    hint: 'Even small changes matter for your doctor.',
  },
  {
    q: 'Anything you want your doctor to know?',
    hint: 'We’ll save this as a gentle note.',
  },
]

export function PreparePage() {
  const { isMoonlit } = useTheme()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<VisitPrepAnswer[]>(() => getPrepAnswers())
  const [done, setDone] = useState(() => getPrepAnswers().length >= questions.length)
  const [saving, setSaving] = useState(false)

  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'
  const current = questions[step]

  const record = async (answer: 'yes' | 'no') => {
    const next = [
      ...answers.filter((a) => a.question !== current.q),
      { question: current.q, answer },
    ]
    setAnswers(next)

    if (step < questions.length - 1) {
      setStep((s) => s + 1)
      return
    }

    setSaving(true)
    savePrepAnswers(next)
    await new Promise((r) => setTimeout(r, 1000))
    setSaving(false)
    setDone(true)
  }

  return (
    <AppShell
      title="Prepare visit"
      subtitle="A calm walk-through before you see your doctor."
      sakhiMood={done ? 'blooming' : 'listening'}
    >
      {!done && !saving && (
        <VineProgress current={step} total={questions.length} />
      )}

      <GlassCard className="p-7" float={!done && !saving}>
        {saving ? (
          <div className="flex flex-col items-center py-12">
            <BloomLoader label="Gathering your notes…" />
          </div>
        ) : done ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h2 className={`text-center font-serif text-2xl ${text}`}>You’re ready</h2>
            <p className={`mt-3 text-center font-sans text-sm leading-relaxed ${muted}`}>
              Sakhi saved these gentle notes for your doctor.
            </p>
            <ul className="mt-6 flex flex-col gap-3">
              {answers.map((a) => (
                <li
                  key={a.question}
                  className={`rounded-2xl px-4 py-3 ${
                    isMoonlit ? 'bg-charcoal/40' : 'bg-rice-warm'
                  }`}
                >
                  <p className={`font-sans text-sm ${text}`}>{a.question}</p>
                  <p className={`mt-1 font-sans text-xs capitalize ${muted}`}>
                    Answer: {a.answer}
                  </p>
                </li>
              ))}
            </ul>
            <RippleButton
              fullWidth
              className="mt-8"
              onClick={() => {
                setDone(false)
                setStep(0)
                setAnswers([])
                savePrepAnswers([])
              }}
            >
              Start again
            </RippleButton>
          </motion.div>
        ) : (
          <div>
            <p className={`font-sans text-xs uppercase tracking-wider ${muted}`}>
              Question {step + 1} of {questions.length}
            </p>
            <h2 className={`mt-2 font-serif text-2xl leading-snug ${text}`}>
              {current.q}
            </h2>
            <p className={`mt-3 font-sans text-sm ${muted}`}>{current.hint}</p>

            <div className="mt-8 grid grid-cols-2 gap-3">
              <RippleButton variant="secondary" onClick={() => void record('no')}>
                No
              </RippleButton>
              <RippleButton onClick={() => void record('yes')}>Yes</RippleButton>
            </div>
          </div>
        )}
      </GlassCard>
    </AppShell>
  )
}
