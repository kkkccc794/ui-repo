/** Clinic / visit features — separate from existing wellness data */

export type EscalationStatus = 'none' | 'watching' | 'escalated'
export type DocumentType = 'prescription' | 'blood_report' | 'mri' | 'xray'

export interface QueueState {
  position: number
  estimatedWaitMinutes: number
  escalation: EscalationStatus
  liveUpdatesPaused: boolean
}

export interface ExtractedField {
  label: string
  value: string
  confidence: 'high' | 'low'
}

export interface UploadedDocument {
  id: string
  type: DocumentType
  title: string
  date: string
  fileName: string
  fields: ExtractedField[]
}

export interface SelfCareNote {
  id: string
  title: string
  body: string
  doctor: string
  approvedAt: string
}

export interface ChatMessage {
  id: string
  sender: 'doctor' | 'patient'
  text: string
  at: string
}

export interface DoctorProfile {
  name: string
  specialty: string
  /** Initials avatar when no photo URL */
  initials: string
  photoUrl?: string
}

export interface NotificationPrefs {
  visitReminders: boolean
  medicineReminders: boolean
  doctorMessages: boolean
  queueUpdates: boolean
}

const DOCS_KEY = 'sehat-sakhi-documents'
const CHAT_KEY = 'sehat-sakhi-doctor-chat'
const NOTIF_KEY = 'sehat-sakhi-notifications'
const INTAKE_KEY = 'sehat-sakhi-intake'

export const defaultQueue: QueueState = {
  position: 4,
  estimatedWaitMinutes: 18,
  escalation: 'watching',
  liveUpdatesPaused: true,
}

export const doctorProfile: DoctorProfile = {
  name: 'Dr. Ananya Rao',
  specialty: 'General Physician',
  initials: 'AR',
}

export const intakeQuestions = [
  'What brings you in today?',
  'How long have you had these symptoms?',
  'On a scale of 1–10, how uncomfortable do you feel?',
  'Any medicines taken for this already?',
  'Anything else your doctor should know?',
]

export const defaultSelfCareNotes: SelfCareNote[] = [
  {
    id: 'sc1',
    title: 'Hydration reminder',
    body: 'Sip water regularly through the day, especially with morning medicines.',
    doctor: 'Dr. Ananya Rao',
    approvedAt: '12 Jul 2026',
  },
  {
    id: 'sc2',
    title: 'Gentle walking',
    body: 'A short 10–15 minute walk after meals may help with energy and sugar balance.',
    doctor: 'Dr. Ananya Rao',
    approvedAt: '12 Jul 2026',
  },
  {
    id: 'sc3',
    title: 'Rest when tired',
    body: 'If fatigue returns, pause and rest. Note when it happens for your next visit.',
    doctor: 'Dr. Ananya Rao',
    approvedAt: '5 Jul 2026',
  },
]

export const defaultChatMessages: ChatMessage[] = [
  {
    id: 'c1',
    sender: 'doctor',
    text: 'Namaste. I’ve reviewed your latest blood report — we can discuss it at your visit.',
    at: '10:12 AM',
  },
  {
    id: 'c2',
    sender: 'patient',
    text: 'Thank you, doctor. Should I continue the same medicines?',
    at: '10:18 AM',
  },
  {
    id: 'c3',
    sender: 'doctor',
    text: 'Yes for now. Bring any questions to the appointment — Sakhi can help you prepare.',
    at: '10:21 AM',
  },
]

export const defaultDocuments: UploadedDocument[] = [
  {
    id: 'd1',
    type: 'blood_report',
    title: 'Fasting blood sugar',
    date: '5 Jul 2026',
    fileName: 'blood-report-jul.pdf',
    fields: [
      { label: 'Test', value: 'Fasting plasma glucose', confidence: 'high' },
      { label: 'Result', value: '112 mg/dL', confidence: 'high' },
      { label: 'Reference', value: '70–99 mg/dL', confidence: 'low' },
      { label: 'Lab', value: 'City Care Diagnostics', confidence: 'high' },
    ],
  },
  {
    id: 'd2',
    type: 'prescription',
    title: 'Clinic prescription',
    date: '12 Jul 2026',
    fileName: 'rx-rao.jpg',
    fields: [
      { label: 'Medicine', value: 'Metformin 500 mg', confidence: 'high' },
      { label: 'Dose', value: '1 tablet morning', confidence: 'high' },
      { label: 'Duration', value: '30 days', confidence: 'low' },
      { label: 'Doctor', value: 'Dr. Ananya Rao', confidence: 'high' },
    ],
  },
]

export const documentTypeLabels: Record<DocumentType, string> = {
  prescription: 'Prescription',
  blood_report: 'Blood Report',
  mri: 'MRI',
  xray: 'X-ray',
}

export function getDocuments(): UploadedDocument[] {
  const raw = localStorage.getItem(DOCS_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as UploadedDocument[]
  } catch {
    return []
  }
}

export function saveDocuments(docs: UploadedDocument[]): void {
  localStorage.setItem(DOCS_KEY, JSON.stringify(docs))
}

export function addDocument(doc: UploadedDocument): UploadedDocument[] {
  const next = [doc, ...getDocuments()]
  saveDocuments(next)
  return next
}

export function getChatMessages(): ChatMessage[] {
  const raw = localStorage.getItem(CHAT_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as ChatMessage[]
  } catch {
    return []
  }
}

export function saveChatMessages(messages: ChatMessage[]): void {
  localStorage.setItem(CHAT_KEY, JSON.stringify(messages))
}

export function appendChatMessage(text: string): ChatMessage[] {
  const msg: ChatMessage = {
    id: `c-${Date.now()}`,
    sender: 'patient',
    text,
    at: new Date().toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    }),
  }
  const next = [...getChatMessages(), msg]
  saveChatMessages(next)
  return next
}

export function getNotificationPrefs(): NotificationPrefs {
  const raw = localStorage.getItem(NOTIF_KEY)
  if (!raw) {
    return {
      visitReminders: true,
      medicineReminders: true,
      doctorMessages: true,
      queueUpdates: true,
    }
  }
  try {
    return JSON.parse(raw) as NotificationPrefs
  } catch {
    return {
      visitReminders: true,
      medicineReminders: true,
      doctorMessages: true,
      queueUpdates: true,
    }
  }
}

export function saveNotificationPrefs(prefs: NotificationPrefs): void {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(prefs))
}

export interface IntakeAnswer {
  question: string
  answer: string
}

export function getIntakeAnswers(): IntakeAnswer[] {
  const raw = localStorage.getItem(INTAKE_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as IntakeAnswer[]
  } catch {
    return []
  }
}

export function saveIntakeAnswers(answers: IntakeAnswer[]): void {
  localStorage.setItem(INTAKE_KEY, JSON.stringify(answers))
}

/** Mock extraction after upload */
export function mockExtractFields(type: DocumentType, fileName: string): ExtractedField[] {
  const base: Record<DocumentType, ExtractedField[]> = {
    prescription: [
      { label: 'Medicine', value: 'Detected medicine name', confidence: 'high' },
      { label: 'Dose', value: 'As written on script', confidence: 'low' },
      { label: 'Frequency', value: 'Once daily', confidence: 'low' },
      { label: 'File', value: fileName, confidence: 'high' },
    ],
    blood_report: [
      { label: 'Test panel', value: 'Routine blood work', confidence: 'high' },
      { label: 'Key value', value: 'See lab sheet', confidence: 'low' },
      { label: 'Date on report', value: 'As printed', confidence: 'low' },
      { label: 'File', value: fileName, confidence: 'high' },
    ],
    mri: [
      { label: 'Study', value: 'MRI study', confidence: 'high' },
      { label: 'Region', value: 'As labeled', confidence: 'low' },
      { label: 'Facility', value: 'Imaging centre', confidence: 'low' },
      { label: 'File', value: fileName, confidence: 'high' },
    ],
    xray: [
      { label: 'Study', value: 'X-ray', confidence: 'high' },
      { label: 'View', value: 'As captured', confidence: 'low' },
      { label: 'Laterality', value: 'Please verify', confidence: 'low' },
      { label: 'File', value: fileName, confidence: 'high' },
    ],
  }
  return base[type]
}
