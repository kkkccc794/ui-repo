export interface UserProfile {
  name: string
  contact: string
  contactType: 'phone' | 'email'
  onboardedAt: string
}

const STORAGE_KEY = 'sehat-sakhi-user'

export function saveUser(profile: UserProfile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
}

export function getUser(): UserProfile | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as UserProfile
  } catch {
    return null
  }
}

export function clearUser(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function isOnboarded(): boolean {
  return getUser() !== null
}

/** Placeholder for future OTP / API auth */
export async function sendOtp(contact: string): Promise<{ success: boolean }> {
  await new Promise((r) => setTimeout(r, 800))
  console.info('[Sehat Sakhi] OTP sent to', contact)
  return { success: true }
}

export async function verifyOtp(
  _contact: string,
  _code: string,
): Promise<{ success: boolean }> {
  await new Promise((r) => setTimeout(r, 600))
  return { success: true }
}
