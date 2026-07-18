import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { RippleButton } from '../components/ui/RippleButton'
import { OrganicInput } from '../components/ui/OrganicInput'
import { VineProgress } from '../components/ui/VineProgress'
import { useTheme } from '../theme/ThemeProvider'
import { useAuth } from '../lib/AuthContext'
import { answerIntake, startIntake } from '../lib/api'
import {
  getClinicSession,
  saveClinicSession,
  updateClinicSession,
} from '../lib/session'

type Bubble =
  | { id: string; role: 'sakhi'; text: string }
  | { id: string; role: 'user'; text: string }

/** Same registration steps as repo patient-app — rendered in existing chat UI */
const REG_STEPS = [
  {
    key: 'age',
    prompt: 'Nice to meet you. How old are you?',
  },
  {
    key: 'gender',
    prompt:
      'And how do you describe your gender? (male / female / other — whatever you prefer)',
  },
  {
    key: 'phone',
    prompt:
      "What's a phone number we can reach you on? You can type 'skip' if you'd rather not share.",
  },
  {
    key: 'complaint',
    prompt:
      "Thanks — now, what brings you in today? Describe it in your own words.",
  },
] as const

type RegKey = (typeof REG_STEPS)[number]['key']

export function IntakePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { isMoonlit } = useTheme()
  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'

  const [regStep, setRegStep] = useState(0)
  const [profile, setProfile] = useState<{
    age?: string
    gender?: string
    phone?: string | null
  }>({})
  const [answers, setAnswers] = useState<{ question: string; answer: string }[]>(
    [],
  )
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [nodeId, setNodeId] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [phase, setPhase] = useState<'reg' | 'triage'>('reg')
  const [currentQuestion, setCurrentQuestion] = useState('')
  const [step, setStep] = useState(0)
  const bottomRef = useRef<HTMLDivElement>(null)
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    const existing = getClinicSession()
    if (existing?.complete) {
      setSessionId(existing.sessionId)
      setDone(true)
      setPhase('triage')
      setBubbles([
        {
          id: 'done',
          role: 'sakhi',
          text: 'Your intake is already complete for this visit.',
        },
      ])
      return
    }
    const firstName = user?.name?.split(' ')[0] ?? 'friend'
    const welcome = `Welcome, ${firstName}. I'll get you registered and make sure the doctor has everything ready.`
    const first = REG_STEPS[0].prompt
    setBubbles([
      { id: 'w0', role: 'sakhi', text: welcome },
      { id: 'q0', role: 'sakhi', text: first },
    ])
    setCurrentQuestion(first)
    setPhase('reg')
    setRegStep(0)
  }, [user?.name])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [bubbles, thinking])

  const progressTotal =
    phase === 'reg'
      ? REG_STEPS.length + 2
      : Math.max(REG_STEPS.length + 2, step + 2)

  const submit = async () => {
    const value = input.trim()
    if (!value || thinking || done) return
    setError('')
    setInput('')
    setBubbles((prev) => [
      ...prev,
      { id: `a-${Date.now()}`, role: 'user', text: value },
    ])
    setAnswers((prev) => [...prev, { question: currentQuestion, answer: value }])
    setThinking(true)

    try {
      if (phase === 'reg') {
        await handleRegistration(value)
      } else {
        if (!sessionId || !nodeId) {
          throw new Error('Missing intake session. Please start again.')
        }
        const res = await answerIntake(sessionId, nodeId, value)
        updateClinicSession({
          severity: res.severity,
          complete: res.complete,
          nodeId: res.node_id,
        })
        setNodeId(res.node_id)
        setStep((s) => s + 1)

        if (res.complete || !res.question) {
          setDone(true)
          setBubbles((prev) => [
            ...prev,
            {
              id: `c-${Date.now()}`,
              role: 'sakhi',
              text: "Thank you — that's everything I need. You're in the queue now. You can upload prescriptions or reports from Home while you wait.",
            },
          ])
        } else {
          setCurrentQuestion(res.question)
          setBubbles((prev) => [
            ...prev,
            {
              id: `q-${Date.now()}`,
              role: 'sakhi',
              text: res.question as string,
            },
          ])
        }
      }
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Something went wrong. Please try again.'
      setError(message)
      setBubbles((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'sakhi',
          text: "I couldn't reach the clinic server just now. Please try that again.",
        },
      ])
    } finally {
      setThinking(false)
    }
  }

  async function handleRegistration(value: string) {
    const stepDef = REG_STEPS[regStep]
    const key = stepDef.key as RegKey
    const updated = { ...profile }

    if (key === 'phone' && value.toLowerCase() === 'skip') {
      updated.phone = null
    } else if (key !== 'complaint') {
      updated[key] = value
    }
    setProfile(updated)

    if (key === 'complaint') {
      const phoneFromProfile =
        updated.phone ??
        (user?.contactType === 'phone' ? user.contact : null)
      const res = await startIntake({
        patient_name: user?.name ?? 'Friend',
        chief_complaint: value,
        age: updated.age ? Number(updated.age) : null,
        gender: updated.gender ?? null,
        phone: phoneFromProfile,
      })
      saveClinicSession({
        sessionId: res.session_id,
        patientId: res.patient_id,
        severity: res.severity,
        complete: res.complete,
        chiefComplaint: value,
        nodeId: res.node_id,
      })
      setSessionId(res.session_id)
      setNodeId(res.node_id)
      setPhase('triage')
      setStep(REG_STEPS.length)
      setRegStep(REG_STEPS.length)

      const lines: Bubble[] = [
        { id: `g-${Date.now()}`, role: 'sakhi', text: res.greeting },
      ]
      if (res.complete || !res.question) {
        setDone(true)
        updateClinicSession({ complete: true })
        lines.push({
          id: `c-${Date.now()}`,
          role: 'sakhi',
          text: "You're checked in and in the queue — details are on Home.",
        })
      } else {
        setCurrentQuestion(res.question)
        lines.push({
          id: `q-${Date.now()}`,
          role: 'sakhi',
          text: res.question,
        })
      }
      setBubbles((prev) => [...prev, ...lines])
      return
    }

    const next = REG_STEPS[regStep + 1]
    setRegStep(regStep + 1)
    setStep(regStep + 1)
    setCurrentQuestion(next.prompt)
    setBubbles((prev) => [
      ...prev,
      { id: `q-${Date.now()}`, role: 'sakhi', text: next.prompt },
    ])
  }

  const previousAnswer =
    answers.length > 0 ? answers[answers.length - 1] : null

  const restart = () => {
    setAnswers([])
    setStep(0)
    setRegStep(0)
    setProfile({})
    setDone(false)
    setError('')
    setNodeId(null)
    setSessionId(null)
    setPhase('reg')
    const first = REG_STEPS[0].prompt
    setCurrentQuestion(first)
    const firstName = user?.name?.split(' ')[0] ?? 'friend'
    setBubbles([
      {
        id: 'w0',
        role: 'sakhi',
        text: `Welcome, ${firstName}. I'll get you registered and make sure the doctor has everything ready.`,
      },
      { id: 'q0', role: 'sakhi', text: first },
    ])
  }

  return (
    <AppShell
      title="Conversational intake"
      subtitle="One gentle question at a time."
      sakhiMood={thinking ? 'listening' : done ? 'blooming' : 'happy'}
      showVoice={false}
    >
      {!done && <VineProgress current={step} total={progressTotal} />}

      {previousAnswer && !done && (
        <GlassCard className="mb-4 p-4" delay={0.05}>
          <p className={`font-sans text-[10px] uppercase tracking-wider ${muted}`}>
            Previous answer
          </p>
          <p className={`mt-1 font-sans text-xs ${muted}`}>{previousAnswer.question}</p>
          <p className={`mt-1 font-serif text-lg ${text}`}>{previousAnswer.answer}</p>
        </GlassCard>
      )}

      <GlassCard className="mb-4 flex max-h-[52vh] flex-col overflow-hidden p-4">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {bubbles.map((b) => (
            <div
              key={b.id}
              className={`flex ${b.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 font-sans text-sm leading-relaxed ${
                  b.role === 'user'
                    ? 'bg-terracotta text-white'
                    : isMoonlit
                      ? 'bg-charcoal/40 text-rice'
                      : 'bg-rice-warm text-charcoal'
                }`}
              >
                {b.text}
              </div>
            </div>
          ))}

          {thinking && (
            <div className="flex justify-start">
              <div
                className={`rounded-2xl px-4 py-3 font-sans text-sm ${
                  isMoonlit ? 'bg-charcoal/40 text-rice/70' : 'bg-rice-warm text-charcoal-soft'
                }`}
                role="status"
              >
                Sakhi is thinking…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </GlassCard>

      {error && (
        <p className="mb-3 font-sans text-sm text-terracotta">{error}</p>
      )}

      {done ? (
        <GlassCard className="p-6">
          <h2 className={`text-center font-serif text-2xl ${text}`}>Intake complete</h2>
          <p className={`mt-2 text-center font-sans text-sm ${muted}`}>
            Your answers are saved for your visit.
          </p>
          <div className="mt-6 grid gap-3">
            <RippleButton fullWidth onClick={() => navigate('/home')}>
              Back to home
            </RippleButton>
            <RippleButton fullWidth variant="secondary" onClick={restart}>
              Start again
            </RippleButton>
          </div>
        </GlassCard>
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
        >
          <OrganicInput
            label="Your answer"
            placeholder="Type a short reply…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={thinking}
          />
          <RippleButton type="submit" fullWidth disabled={thinking || !input.trim()}>
            Send
          </RippleButton>
          <RippleButton
            type="button"
            fullWidth
            variant="ghost"
            className={isMoonlit ? 'text-rice/80' : ''}
            onClick={() => navigate('/home')}
          >
            Save for later
          </RippleButton>
        </form>
      )}
    </AppShell>
  )
}
