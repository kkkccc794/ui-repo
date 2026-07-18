import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  atmosphereThemes,
  getTimeOfDay,
  type AtmosphereTheme,
  type TimeOfDay,
} from './colors'

const OVERRIDE_KEY = 'sehat-sakhi-atmosphere'

interface ThemeContextValue {
  timeOfDay: TimeOfDay
  atmosphere: AtmosphereTheme
  setTimeOfDay: (time: TimeOfDay) => void
  clearOverride: () => void
  isManual: boolean
  isMoonlit: boolean
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function readOverride(): TimeOfDay | null {
  const raw = localStorage.getItem(OVERRIDE_KEY)
  if (raw === 'sunrise' || raw === 'daylight' || raw === 'sunset' || raw === 'moonlit') {
    return raw
  }
  return null
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [manual, setManual] = useState<TimeOfDay | null>(() => readOverride())
  const [autoTime, setAutoTime] = useState<TimeOfDay>(() => getTimeOfDay())

  useEffect(() => {
    const interval = setInterval(() => {
      setAutoTime(getTimeOfDay())
    }, 60_000)
    return () => clearInterval(interval)
  }, [])

  const setTimeOfDay = useCallback((time: TimeOfDay) => {
    setManual(time)
    localStorage.setItem(OVERRIDE_KEY, time)
  }, [])

  const clearOverride = useCallback(() => {
    setManual(null)
    localStorage.removeItem(OVERRIDE_KEY)
    setAutoTime(getTimeOfDay())
  }, [])

  const timeOfDay = manual ?? autoTime

  const value = useMemo(
    () => ({
      timeOfDay,
      atmosphere: atmosphereThemes[timeOfDay],
      setTimeOfDay,
      clearOverride,
      isManual: manual !== null,
      isMoonlit: timeOfDay === 'moonlit',
    }),
    [timeOfDay, setTimeOfDay, clearOverride, manual],
  )

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
