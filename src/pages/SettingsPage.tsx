import { useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { RippleButton } from '../components/ui/RippleButton'
import { useAuth } from '../lib/AuthContext'
import { useTheme } from '../theme/ThemeProvider'
import { atmosphereThemes, type TimeOfDay } from '../theme/colors'
import { useNavigate } from 'react-router-dom'
import {
  getNotificationPrefs,
  saveNotificationPrefs,
  type NotificationPrefs,
} from '../lib/clinicData'

const times: TimeOfDay[] = ['sunrise', 'daylight', 'sunset', 'moonlit']

const notifLabels: { key: keyof NotificationPrefs; label: string }[] = [
  { key: 'visitReminders', label: 'Visit reminders' },
  { key: 'medicineReminders', label: 'Medicine reminders' },
  { key: 'doctorMessages', label: 'Doctor messages' },
  { key: 'queueUpdates', label: 'Queue updates' },
]

export function SettingsPage() {
  const { user, logout } = useAuth()
  const { timeOfDay, setTimeOfDay, clearOverride, isManual, isMoonlit, atmosphere } =
    useTheme()
  const navigate = useNavigate()
  const [prefs, setPrefs] = useState<NotificationPrefs>(() => getNotificationPrefs())

  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'

  const togglePref = (key: keyof NotificationPrefs) => {
    const next = { ...prefs, [key]: !prefs[key] }
    setPrefs(next)
    saveNotificationPrefs(next)
  }

  return (
    <AppShell
      title="Settings"
      subtitle="Make Sakhi feel like home."
      sakhiMood="idle"
      showVoice={false}
    >
      <GlassCard className="mb-4 p-5" float>
        <p className={`font-sans text-xs uppercase tracking-wider ${muted}`}>
          Account information
        </p>
        <p className={`mt-1 font-serif text-2xl ${text}`}>{user?.name ?? 'Friend'}</p>
        <p className={`mt-1 font-sans text-sm ${muted}`}>
          {user?.contactType === 'email' ? 'Email' : 'Phone'}: {user?.contact}
        </p>
      </GlassCard>

      <GlassCard className="mb-4 p-5" delay={0.05}>
        <p className={`font-serif text-xl ${text}`}>Notification preferences</p>
        <p className={`mt-1 mb-4 font-sans text-sm ${muted}`}>
          Choose what Sakhi may gently remind you about.
        </p>
        <ul className="flex flex-col gap-2">
          {notifLabels.map(({ key, label }) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => togglePref(key)}
                className={`flex w-full min-h-[52px] items-center justify-between rounded-2xl border px-4 py-3 text-left font-sans text-sm ${
                  prefs[key]
                    ? 'border-sage/40 bg-sage/10 text-sage-dark'
                    : isMoonlit
                      ? 'border-sage/20 text-rice/70'
                      : 'border-lotus-soft/50 text-charcoal-soft'
                }`}
              >
                <span>{label}</span>
                <span className="font-medium">{prefs[key] ? 'On' : 'Off'}</span>
              </button>
            </li>
          ))}
        </ul>
      </GlassCard>

      <GlassCard className="mb-4 p-5" delay={0.08}>
        <p className={`mb-3 font-serif text-xl ${text}`}>More</p>
        <div className="grid gap-2">
          <RippleButton
            variant="secondary"
            fullWidth
            className="!min-h-[48px] !py-3"
            onClick={() => navigate('/doctor-chat')}
          >
            Doctor chat
          </RippleButton>
          <RippleButton
            variant="secondary"
            fullWidth
            className="!min-h-[48px] !py-3"
            onClick={() => navigate('/self-care')}
          >
            Self-care notes
          </RippleButton>
          <RippleButton
            variant="secondary"
            fullWidth
            className="!min-h-[48px] !py-3"
            onClick={() => navigate('/intake')}
          >
            Conversational intake
          </RippleButton>
        </div>
      </GlassCard>

      <GlassCard className="mb-4 p-5" delay={0.1}>
        <p className={`font-serif text-xl ${text}`}>Atmosphere</p>
        <p className={`mt-1 mb-4 font-sans text-sm ${muted}`}>
          {isManual
            ? `Holding ${atmosphere.label} for you.`
            : 'Follows the sky — or choose a feeling.'}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {times.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTimeOfDay(t)}
              className={`min-h-[52px] rounded-2xl border-2 px-3 py-3 text-left font-sans text-sm font-medium capitalize transition-colors ${
                timeOfDay === t
                  ? 'border-sage bg-sage/15 text-sage-dark'
                  : isMoonlit
                    ? 'border-sage/20 text-rice/70'
                    : 'border-lotus-soft/50 text-charcoal-soft'
              }`}
            >
              <span className="block">{atmosphereThemes[t].label}</span>
              <span
                className={`mt-0.5 block text-[10px] font-normal normal-case tracking-normal ${
                  timeOfDay === t ? 'text-sage-dark/70' : muted
                }`}
              >
                {atmosphereThemes[t].greeting.split('—')[0].trim()}
              </span>
            </button>
          ))}
        </div>
        {isManual && (
          <button
            type="button"
            onClick={clearOverride}
            className={`mt-3 font-sans text-xs font-medium text-terracotta hover:underline`}
          >
            Return to sky time
          </button>
        )}
      </GlassCard>

      <GlassCard className="mb-4 p-5" delay={0.15}>
        <p className={`font-serif text-xl ${text}`}>About Sehat Sakhi</p>
        <p className={`mt-2 font-sans text-sm leading-relaxed ${muted}`}>
          Sakhi means a trusted friend. This garden is not a hospital dashboard — it is a quiet
          companion for your wellness journey, rooted in forest sage, lotus, and soft gold.
        </p>
      </GlassCard>

      <RippleButton
        fullWidth
        variant="secondary"
        onClick={() => {
          logout()
          navigate('/login')
        }}
      >
        Sign out
      </RippleButton>
    </AppShell>
  )
}
