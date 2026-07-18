/** API client for Sehat Sakhi ↔ FastAPI backend */

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export function getApiBase(): string {
  return API_BASE.replace(/\/$/, '')
}

function correlationId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `cid-${Date.now()}`
}

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export interface IntakeStartResponse {
  session_id: string
  patient_id: string
  correlation_id: string
  greeting: string
  question: string | null
  node_id: string | null
  complete: boolean
  severity: 'green' | 'amber' | 'red'
}

export interface IntakeAnswerResponse {
  session_id: string
  acknowledgement: string | null
  question: string | null
  node_id: string | null
  complete: boolean
  severity: 'green' | 'amber' | 'red'
}

export interface QueueEntry {
  session_id: string
  patient_id: string
  patient_name: string
  age: number | null
  gender: string | null
  chief_complaint: string
  document_count: number
  severity: 'green' | 'amber' | 'red'
  priority_score: number
  auto_escalated: boolean
  minutes_waited: number
}

export interface QueueStatus {
  live: boolean
  banner: string | null
  entries: QueueEntry[]
}

export interface ApiExtractedField {
  name: string
  value: string
  confidence: number
  low_confidence: boolean
}

export interface UploadedDocumentOut {
  id: string
  session_id: string
  doc_type: string
  filename: string
  fields: ApiExtractedField[]
  low_confidence_count: number
  source: string
}

export interface SelfCareNoteOut {
  id: string
  session_id: string
  draft_text: string | null
  final_text: string | null
  approval_status: string
  sent_to_patient: boolean
}

export async function startIntake(input: {
  patient_name: string
  chief_complaint: string
  age?: number | null
  gender?: string | null
  phone?: string | null
}): Promise<IntakeStartResponse> {
  const res = await fetch(`${getApiBase()}/api/intake/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Correlation-ID': correlationId(),
    },
    body: JSON.stringify({
      patient_name: input.patient_name,
      chief_complaint: input.chief_complaint,
      age: input.age ?? null,
      gender: input.gender ?? null,
      phone: input.phone ?? null,
      abha_id: null,
    }),
  })
  return parseJson<IntakeStartResponse>(res)
}

export async function answerIntake(
  sessionId: string,
  nodeId: string,
  answer: string,
): Promise<IntakeAnswerResponse> {
  const res = await fetch(`${getApiBase()}/api/intake/answer`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Correlation-ID': correlationId(),
    },
    body: JSON.stringify({
      session_id: sessionId,
      node_id: nodeId,
      answer,
    }),
  })
  return parseJson<IntakeAnswerResponse>(res)
}

export async function getQueueStatus(): Promise<QueueStatus> {
  const res = await fetch(`${getApiBase()}/api/queue/status`)
  return parseJson<QueueStatus>(res)
}

export async function uploadDocument(
  sessionId: string,
  file: File,
  docType: string,
): Promise<UploadedDocumentOut> {
  const form = new FormData()
  form.append('session_id', sessionId)
  form.append('doc_type', docType)
  form.append('file', file, file.name)
  const res = await fetch(`${getApiBase()}/api/documents/upload`, {
    method: 'POST',
    headers: { 'X-Correlation-ID': correlationId() },
    body: form,
  })
  return parseJson<UploadedDocumentOut>(res)
}

export async function getSelfCareNote(
  sessionId: string,
): Promise<SelfCareNoteOut | null> {
  const res = await fetch(`${getApiBase()}/api/self-care/session/${sessionId}`)
  if (!res.ok) return null
  const data = (await res.json()) as SelfCareNoteOut | null
  return data
}

export async function healthCheck(): Promise<boolean> {
  try {
    const res = await fetch(`${getApiBase()}/health`)
    return res.ok
  } catch {
    return false
  }
}

/** Map UI document types → backend doc_type */
export function toBackendDocType(
  type: 'prescription' | 'blood_report' | 'mri' | 'xray',
): string {
  if (type === 'blood_report') return 'lab'
  if (type === 'mri' || type === 'xray') return 'imaging'
  return 'prescription'
}
