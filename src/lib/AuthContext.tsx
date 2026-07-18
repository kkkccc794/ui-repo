import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  clearUser,
  getUser,
  saveUser,
  sendOtp,
  verifyOtp,
  type UserProfile,
} from './auth'
import { clearClinicSession } from './session'

interface AuthContextValue {
  user: UserProfile | null
  isAuthenticated: boolean
  login: (contact: string, contactType: 'phone' | 'email', otp: string) => Promise<boolean>
  completeOnboarding: (profile: Omit<UserProfile, 'onboardedAt'>) => void
  logout: () => void
  requestOtp: (contact: string) => Promise<void>
  refresh: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => getUser())

  const refresh = useCallback(() => setUser(getUser()), [])

  const requestOtp = useCallback(async (contact: string) => {
    await sendOtp(contact)
  }, [])

  const login = useCallback(
    async (contact: string, contactType: 'phone' | 'email', otp: string) => {
      const result = await verifyOtp(contact, otp)
      if (!result.success) return false
      const existing = getUser()
      const profile: UserProfile = {
        name: existing?.name ?? 'Friend',
        contact,
        contactType,
        onboardedAt: existing?.onboardedAt ?? new Date().toISOString(),
      }
      saveUser(profile)
      setUser(profile)
      return true
    },
    [],
  )

  const completeOnboarding = useCallback(
    (profile: Omit<UserProfile, 'onboardedAt'>) => {
      const full: UserProfile = {
        ...profile,
        onboardedAt: new Date().toISOString(),
      }
      saveUser(full)
      setUser(full)
    },
    [],
  )

  const logout = useCallback(() => {
    clearUser()
    clearClinicSession()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      login,
      completeOnboarding,
      logout,
      requestOtp,
      refresh,
    }),
    [user, login, completeOnboarding, logout, requestOtp, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
