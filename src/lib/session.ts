/** Active clinic visit session (from backend intake) */

const SESSION_KEY = 'sehat-sakhi-clinic-session'

export interface ClinicSession {
  sessionId: string
  patientId: string
  severity: 'green' | 'amber' | 'red'
  complete: boolean
  chiefComplaint?: string
  nodeId?: string | null
}

export function getClinicSession(): ClinicSession | null {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as ClinicSession
  } catch {
    return null
  }
}

export function saveClinicSession(session: ClinicSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function updateClinicSession(patch: Partial<ClinicSession>): ClinicSession | null {
  const current = getClinicSession()
  if (!current) return null
  const next = { ...current, ...patch }
  saveClinicSession(next)
  return next
}

export function clearClinicSession(): void {
  localStorage.removeItem(SESSION_KEY)
}
