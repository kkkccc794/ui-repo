import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, Check, ChevronRight, Mic, Pill } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { RippleButton } from '../components/ui/RippleButton'
import { WellnessTree } from '../components/sakhi/WellnessTree'
import { useAuth } from '../lib/AuthContext'
import { useVoice } from '../lib/VoiceContext'
import {
  getMedicines,
  getStreak,
  toggleMedicineTaken,
  upcomingAppointment,
  type Medicine,
} from '../lib/data'
import { getQueueStatus, type QueueEntry } from '../lib/api'
import { getClinicSession } from '../lib/session'
import { documentTypeLabels, getDocuments } from '../lib/clinicData'
import { useTheme } from '../theme/ThemeProvider'

function severityToChip(entry: QueueEntry | null): {
  label: string
  kind: 'none' | 'watching' | 'escalated'
} {
  if (!entry) return { label: 'Waiting', kind: 'none' }
  if (entry.auto_escalated || entry.severity === 'red') {
    return { label: 'escalated', kind: 'escalated' }
  }
  if (entry.severity === 'amber') return { label: 'watching', kind: 'watching' }
  return { label: 'Stable', kind: 'none' }
}

export function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { openVoice } = useVoice()
  const { isMoonlit, atmosphere } = useTheme()
  const name = user?.name?.split(' ')[0] ?? 'Friend'
  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'

  const [meds, setMeds] = useState<Medicine[]>(() => getMedicines())
  const [bloomId, setBloomId] = useState<string | null>(null)
  const streak = useMemo(() => getStreak(), [meds])
  const morning = meds.filter((m) => m.time === 'Morning')
  const ribbon = getDocuments().slice(0, 5)
  const morningDone = morning.length > 0 && morning.every((m) => m.taken)

  const [livePaused, setLivePaused] = useState(false)
  const [bannerText, setBannerText] = useState('Live updates paused.')
  const [position, setPosition] = useState<number | null>(null)
  const [waitMinutes, setWaitMinutes] = useState(0)
  const [chip, setChip] = useState<{
    label: string
    kind: 'none' | 'watching' | 'escalated'
  }>({ label: 'Waiting', kind: 'none' })

  useEffect(() => {
    let cancelled = false

    const refresh = async () => {
      try {
        const status = await getQueueStatus()
        if (cancelled) return
        setLivePaused(!status.live)
        if (status.banner) setBannerText(status.banner)
        else if (!status.live) setBannerText('Live updates paused.')

        const session = getClinicSession()
        const entries = status.entries ?? []
        if (!session) {
          setPosition(null)
          setWaitMinutes(0)
          setChip({ label: 'Start intake', kind: 'none' })
          return
        }
        const idx = entries.findIndex((e) => e.session_id === session.sessionId)
        if (idx < 0) {
          setPosition(null)
          setWaitMinutes(0)
          setChip({
            label: session.complete ? 'Ready' : 'Waiting',
            kind: 'none',
          })
          return
        }
        const entry = entries[idx]
        setPosition(idx + 1)
        setWaitMinutes(Math.max(0, Math.round(entry.minutes_waited)))
        setChip(severityToChip(entry))
      } catch {
        if (!cancelled) {
          setLivePaused(true)
          setBannerText('Live updates paused.')
        }
      }
    }

    void refresh()
    const id = window.setInterval(() => void refresh(), 5000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [])

  const today = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  const onToggleMed = (id: string) => {
    const next = toggleMedicineTaken(id)
    setMeds(next)
    const justTaken = next.find((m) => m.id === id)?.taken
    if (justTaken) {
      setBloomId(id)
      window.setTimeout(() => setBloomId(null), 900)
    }
  }

  return (
    <AppShell
      title={`Hello, ${name}`}
      subtitle={`${today} · ${atmosphere.greeting}`}
      sakhiMood={morningDone ? 'happy' : 'idle'}
    >
      {livePaused && (
        <div
          className={`mb-4 rounded-2xl border px-4 py-3 font-sans text-sm ${
            isMoonlit
              ? 'border-gold/30 bg-charcoal/40 text-rice'
              : 'border-gold/40 bg-gold-soft/30 text-charcoal-soft'
          }`}
          role="status"
        >
          {bannerText.includes('paused') || bannerText.includes('Redis')
            ? 'Live updates paused.'
            : bannerText}
        </div>
      )}

      <GlassCard className="mb-4 p-5" delay={0.02}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className={`font-sans text-xs uppercase tracking-wider ${muted}`}>
              Live queue
            </p>
            <p className={`mt-1 font-serif text-3xl ${text}`}>
              {position != null ? `#${position}` : '—'}
            </p>
            <p className={`mt-1 font-sans text-sm ${muted}`}>
              {position != null
                ? `Est. wait · ${waitMinutes} min`
                : 'Complete intake to join the queue'}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1.5 font-sans text-xs font-medium capitalize ${
              chip.kind === 'escalated'
                ? 'bg-terracotta/15 text-terracotta'
                : chip.kind === 'watching'
                  ? 'bg-gold/20 text-charcoal-soft'
                  : 'bg-sage/15 text-sage-dark'
            }`}
          >
            {chip.label}
          </span>
        </div>
      </GlassCard>

      <GlassCard className="mb-4 p-5" delay={0.04}>
        <p className={`mb-3 font-serif text-xl ${text}`}>Quick actions</p>
        <div className="grid grid-cols-2 gap-3">
          <RippleButton onClick={() => navigate('/intake')}>
            Start Intake
          </RippleButton>
          <RippleButton variant="secondary" onClick={() => navigate('/scan')}>
            Scan a Document
          </RippleButton>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <RippleButton
            variant="ghost"
            className={`!min-h-[48px] !py-3 ${isMoonlit ? 'text-rice/80' : ''}`}
            onClick={() => navigate('/doctor-chat')}
          >
            Doctor chat
          </RippleButton>
          <RippleButton
            variant="ghost"
            className={`!min-h-[48px] !py-3 ${isMoonlit ? 'text-rice/80' : ''}`}
            onClick={() => navigate('/self-care')}
          >
            Self-care
          </RippleButton>
        </div>
      </GlassCard>

      <GlassCard className="mb-4 p-4" delay={0.05} float>
        <button
          type="button"
          className="flex w-full items-center gap-4 text-left"
          onClick={openVoice}
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sage/15 text-sage-dark">
            <Mic className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block font-serif text-lg ${text}`}>
              How are you feeling today?
            </span>
            <span className={`block font-sans text-sm ${muted}`}>
              Whisper to Sakhi — she is right here with you
            </span>
          </span>
          <ChevronRight className={`h-5 w-5 shrink-0 ${muted}`} />
        </button>
      </GlassCard>

      <GlassCard className="mb-4 overflow-hidden p-5" delay={0.1} float>
        <WellnessTree streak={streak} />
      </GlassCard>

      <GlassCard className="mb-4 p-5" delay={0.15}>
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lotus-soft/60 text-lotus-deep">
            <Calendar className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className={`font-sans text-xs uppercase tracking-wider ${muted}`}>
              Upcoming · {upcomingAppointment.specialty}
            </p>
            <p className={`font-serif text-xl ${text}`}>{upcomingAppointment.doctor}</p>
            <p className={`font-sans text-sm ${muted}`}>
              {upcomingAppointment.when}
            </p>
            <p className={`font-sans text-xs ${muted}`}>{upcomingAppointment.place}</p>
            <RippleButton
              className="mt-4 !min-h-[48px] !py-3"
              onClick={() => navigate('/prepare')}
            >
              Prepare visit
            </RippleButton>
          </div>
        </div>
      </GlassCard>

      <GlassCard className="mb-4 p-5" delay={0.2}>
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Pill className="h-4 w-4 text-terracotta" />
            <h2 className={`font-serif text-xl ${text}`}>Morning medicines</h2>
          </div>
          <Link
            to="/records"
            className="font-sans text-xs font-medium text-terracotta hover:underline"
          >
            All records
          </Link>
        </div>

        <ul className="flex flex-col gap-3">
          {morning.map((med) => (
            <li key={med.id} className="relative">
              <button
                type="button"
                onClick={() => onToggleMed(med.id)}
                className={`flex w-full min-h-[56px] items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                  med.taken
                    ? 'border-sage/40 bg-sage/10'
                    : isMoonlit
                      ? 'border-sage/20 bg-charcoal/25'
                      : 'border-lotus-soft/50 bg-rice-warm'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                    med.taken ? 'bg-sage text-white' : 'bg-white/70 text-charcoal-soft'
                  }`}
                >
                  {med.taken ? <Check className="h-4 w-4" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block font-sans text-sm font-medium ${text}`}>
                    {med.name}
                  </span>
                  <span className={`block font-sans text-xs ${muted}`}>
                    {med.dose} · {med.simple}
                  </span>
                </span>
                <span className={`font-sans text-xs ${muted}`}>
                  {med.taken ? 'Taken' : 'Tap if taken'}
                </span>
              </button>

              <AnimatePresence>
                {bloomId === med.id && (
                  <motion.span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.2 }}
                  >
                    <span className="rounded-full bg-lotus/30 px-3 py-1 font-sans text-xs text-lotus-deep backdrop-blur-sm">
                      Soft bloom
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
            </li>
          ))}
        </ul>
      </GlassCard>

      <div className="mb-2">
        <div className="mb-3 flex items-center justify-between">
          <h2 className={`font-serif text-xl ${text}`}>Health ribbon</h2>
          <Link to="/records" className="font-sans text-xs font-medium text-terracotta">
            View all
          </Link>
        </div>
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
          {ribbon.length === 0 ? (
            <p className={`px-1 font-sans text-sm ${muted}`}>
              Uploaded clinic documents will appear here.
            </p>
          ) : (
            ribbon.map((item, i) => (
              <motion.div
                key={item.id}
                className={`w-32 shrink-0 rounded-2xl border p-4 backdrop-blur-sm ${
                  isMoonlit
                    ? 'border-sage/20 bg-charcoal/40'
                    : 'border-white/60 bg-white/60'
                }`}
                style={{ boxShadow: 'inset 0 3px 0 #6B8F71' }}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.06 }}
                whileHover={{ y: -3 }}
              >
                <p className={`font-sans text-[10px] uppercase tracking-wider ${muted}`}>
                  {documentTypeLabels[item.type]}
                </p>
                <p className={`mt-1 font-serif text-base leading-snug ${text}`}>
                  {item.title}
                </p>
                <p className={`mt-1 font-sans text-[11px] ${muted}`}>{item.date}</p>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  )
}
