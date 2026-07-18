import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

interface VoiceContextValue {
  open: boolean
  openVoice: () => void
  closeVoice: () => void
}

const VoiceContext = createContext<VoiceContextValue | null>(null)

export function VoiceProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const openVoice = useCallback(() => setOpen(true), [])
  const closeVoice = useCallback(() => setOpen(false), [])

  const value = useMemo(
    () => ({ open, openVoice, closeVoice }),
    [open, openVoice, closeVoice],
  )

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>
}

export function useVoice() {
  const ctx = useContext(VoiceContext)
  if (!ctx) throw new Error('useVoice must be used within VoiceProvider')
  return ctx
}
