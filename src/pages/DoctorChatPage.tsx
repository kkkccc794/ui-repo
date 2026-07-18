import { useEffect, useRef, useState } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { RippleButton } from '../components/ui/RippleButton'
import { OrganicInput } from '../components/ui/OrganicInput'
import { useTheme } from '../theme/ThemeProvider'
import {
  appendChatMessage,
  doctorProfile,
  getChatMessages,
  saveChatMessages,
  type ChatMessage,
} from '../lib/clinicData'

export function DoctorChatPage() {
  const { isMoonlit } = useTheme()
  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'

  const [messages, setMessages] = useState<ChatMessage[]>(() => getChatMessages())
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    const value = draft.trim()
    if (!value || sending) return
    setSending(true)
    setDraft('')
    setMessages(appendChatMessage(value))
    // No doctor-chat API on backend — keep UI, avoid fake clinical replies
    await new Promise((r) => setTimeout(r, 600))
    const reply: ChatMessage = {
      id: `c-sys-${Date.now()}`,
      sender: 'doctor',
      text: 'Live doctor chat isn’t connected yet. Please use Conversational intake for visit prep — your doctor will review that briefing.',
      at: new Date().toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
      }),
    }
    const next = [...getChatMessages(), reply]
    saveChatMessages(next)
    setMessages(next)
    setSending(false)
  }

  return (
    <AppShell
      title="Doctor chat"
      subtitle={doctorProfile.specialty}
      sakhiMood="listening"
      showVoice={false}
      showSakhi={false}
      action={
        <div className="flex items-center gap-3">
          {doctorProfile.photoUrl ? (
            <img
              src={doctorProfile.photoUrl}
              alt={doctorProfile.name}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <span
              className="flex h-12 w-12 items-center justify-center rounded-full bg-sage/20 font-serif text-sm text-sage-dark"
              aria-hidden
            >
              {doctorProfile.initials}
            </span>
          )}
          <div className="min-w-0 text-right">
            <p className={`font-serif text-base leading-tight ${text}`}>
              {doctorProfile.name}
            </p>
            <p className={`font-sans text-[10px] ${muted}`}>Online</p>
          </div>
        </div>
      }
    >
      <GlassCard className="mb-4 flex max-h-[55vh] flex-col overflow-hidden p-4">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'patient' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  m.sender === 'patient'
                    ? 'bg-terracotta text-white'
                    : isMoonlit
                      ? 'bg-charcoal/40 text-rice'
                      : 'bg-rice-warm text-charcoal'
                }`}
              >
                <p className="font-sans text-sm leading-relaxed">{m.text}</p>
                <p
                  className={`mt-1 font-sans text-[10px] ${
                    m.sender === 'patient' ? 'text-white/70' : muted
                  }`}
                >
                  {m.at}
                </p>
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div
                className={`rounded-2xl px-4 py-3 font-sans text-sm ${
                  isMoonlit ? 'bg-charcoal/40 text-rice/70' : 'bg-rice-warm text-charcoal-soft'
                }`}
              >
                Doctor is typing…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </GlassCard>

      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          void send()
        }}
      >
        <OrganicInput
          label="Message"
          placeholder="Write to your doctor…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={sending}
        />
        <RippleButton type="submit" fullWidth disabled={sending || !draft.trim()}>
          Send
        </RippleButton>
      </form>
    </AppShell>
  )
}
