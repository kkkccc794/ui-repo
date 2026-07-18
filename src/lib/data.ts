export interface Medicine {
  id: string
  name: string
  dose: string
  time: 'Morning' | 'Afternoon' | 'Night'
  purpose: string
  simple: string
  taken: boolean
}

export interface Appointment {
  id: string
  doctor: string
  specialty: string
  when: string
  place: string
}

export interface HealthRecord {
  id: string
  type: 'visit' | 'prescription' | 'lab' | 'imaging' | 'note'
  title: string
  detail: string
  date: string
  status?: 'stable' | 'monitoring' | 'urgent'
}

export interface VisitPrepAnswer {
  question: string
  answer: 'yes' | 'no' | string
}

const MEDS_KEY = 'sehat-sakhi-meds'
const STREAK_KEY = 'sehat-sakhi-streak'
const PREP_KEY = 'sehat-sakhi-prep'

export const defaultMedicines: Medicine[] = [
  {
    id: 'm1',
    name: 'Dolo 650',
    dose: '1 tablet',
    time: 'Morning',
    purpose: 'Relieves fever and mild pain',
    simple: 'Helps if you feel hot or ache a little.',
    taken: false,
  },
  {
    id: 'm2',
    name: 'Metformin',
    dose: '500 mg',
    time: 'Morning',
    purpose: 'Helps manage blood sugar',
    simple: 'Helps keep your sugar steady with food.',
    taken: false,
  },
  {
    id: 'm3',
    name: 'Vitamin D3',
    dose: '1 capsule',
    time: 'Night',
    purpose: 'Supports bone and immunity health',
    simple: 'A nightly boost for strong bones.',
    taken: false,
  },
]

export const upcomingAppointment: Appointment = {
  id: 'a1',
  doctor: 'Dr. Ananya Rao',
  specialty: 'General Physician',
  when: 'Tomorrow · 10:00 AM',
  place: 'City Care Clinic',
}

export const healthRecords: HealthRecord[] = [
  {
    id: 'r1',
    type: 'visit',
    title: 'Clinic visit',
    detail: 'Dr. Rao · Follow-up',
    date: '12 Jul 2026',
    status: 'stable',
  },
  {
    id: 'r2',
    type: 'prescription',
    title: 'Prescription',
    detail: '3 medicines · Uploaded',
    date: '12 Jul 2026',
    status: 'stable',
  },
  {
    id: 'r3',
    type: 'lab',
    title: 'Blood report',
    detail: 'HbA1c · Fasting sugar',
    date: '5 Jul 2026',
    status: 'monitoring',
  },
  {
    id: 'r4',
    type: 'imaging',
    title: 'Chest X-ray',
    detail: 'For your doctor to review',
    date: '28 Jun 2026',
    status: 'monitoring',
  },
  {
    id: 'r5',
    type: 'note',
    title: 'Feeling better',
    detail: 'Less fatigue after morning walk',
    date: '18 Jul 2026',
    status: 'stable',
  },
]

export function getMedicines(): Medicine[] {
  const raw = localStorage.getItem(MEDS_KEY)
  if (!raw) return defaultMedicines.map((m) => ({ ...m }))
  try {
    return JSON.parse(raw) as Medicine[]
  } catch {
    return defaultMedicines.map((m) => ({ ...m }))
  }
}

export function saveMedicines(meds: Medicine[]): void {
  localStorage.setItem(MEDS_KEY, JSON.stringify(meds))
}

export function toggleMedicineTaken(id: string): Medicine[] {
  const meds = getMedicines().map((m) =>
    m.id === id ? { ...m, taken: !m.taken } : m,
  )
  saveMedicines(meds)
  if (meds.every((m) => m.time !== 'Morning' || m.taken)) {
    bumpStreakIfNeeded()
  }
  return meds
}

export function getStreak(): number {
  const raw = localStorage.getItem(STREAK_KEY)
  if (!raw) return 7
  try {
    const data = JSON.parse(raw) as { count: number }
    return data.count
  } catch {
    return 7
  }
}

function bumpStreakIfNeeded() {
  const today = new Date().toDateString()
  const raw = localStorage.getItem(STREAK_KEY)
  let count = 7
  let lastDate = ''
  if (raw) {
    try {
      const data = JSON.parse(raw) as { count: number; lastDate: string }
      count = data.count
      lastDate = data.lastDate
    } catch {
      /* ignore */
    }
  }
  if (lastDate !== today) {
    localStorage.setItem(
      STREAK_KEY,
      JSON.stringify({ count: count + 1, lastDate: today }),
    )
  }
}

export function savePrepAnswers(answers: VisitPrepAnswer[]): void {
  localStorage.setItem(PREP_KEY, JSON.stringify(answers))
}

export function getPrepAnswers(): VisitPrepAnswer[] {
  const raw = localStorage.getItem(PREP_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as VisitPrepAnswer[]
  } catch {
    return []
  }
}
