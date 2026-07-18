import { useEffect, useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { BloomLoader } from '../components/ui/BloomLoader'
import { useTheme } from '../theme/ThemeProvider'
import { getSelfCareNote } from '../lib/api'
import { getClinicSession } from '../lib/session'

export function SelfCarePage() {
  const { isMoonlit } = useTheme()
  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'

  const [loading, setLoading] = useState(true)
  const [body, setBody] = useState<string | null>(null)
  const [noteId, setNoteId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const session = getClinicSession()
      if (!session?.sessionId) {
        if (!cancelled) {
          setBody(null)
          setLoading(false)
        }
        return
      }
      try {
        const note = await getSelfCareNote(session.sessionId)
        if (cancelled) return
        if (note?.sent_to_patient) {
          setNoteId(note.id)
          setBody(note.final_text || note.draft_text)
        } else {
          setBody(null)
        }
      } catch {
        if (!cancelled) setBody(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <AppShell
      title="Self-care notes"
      subtitle="Only notes your doctor has approved."
      sakhiMood="happy"
      showVoice={false}
    >
      {loading ? (
        <GlassCard className="flex justify-center p-10">
          <BloomLoader label="Checking notes…" />
        </GlassCard>
      ) : body ? (
        <div className="flex flex-col gap-3">
          <GlassCard className="p-5">
            <p className={`font-sans text-xs uppercase tracking-wider ${muted}`}>
              Doctor-approved · {noteId?.slice(0, 8)}
            </p>
            <h2 className={`mt-1 font-serif text-xl ${text}`}>Your self-care note</h2>
            <p className={`mt-3 font-sans text-sm leading-relaxed ${muted}`}>{body}</p>
            <p className="mt-4 rounded-2xl bg-sage/10 px-4 py-3 font-sans text-sm text-sage-dark">
              General guidance, not a prescription.
            </p>
          </GlassCard>
        </div>
      ) : (
        <GlassCard className="p-6">
          <h2 className={`font-serif text-xl ${text}`}>Nothing here yet</h2>
          <p className={`mt-2 font-sans text-sm leading-relaxed ${muted}`}>
            When your doctor approves a self-care note, it will appear here gently.
          </p>
          <p className="mt-4 rounded-2xl bg-sage/10 px-4 py-3 font-sans text-sm text-sage-dark">
            General guidance, not a prescription.
          </p>
        </GlassCard>
      )}
    </AppShell>
  )
}
