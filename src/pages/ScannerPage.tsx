import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Image as ImageIcon } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { RippleButton } from '../components/ui/RippleButton'
import { BloomLoader } from '../components/ui/BloomLoader'
import { VineProgress } from '../components/ui/VineProgress'
import { useTheme } from '../theme/ThemeProvider'
import {
  addDocument,
  documentTypeLabels,
  type DocumentType,
  type ExtractedField,
  type UploadedDocument,
} from '../lib/clinicData'
import { toBackendDocType, uploadDocument } from '../lib/api'
import { getClinicSession } from '../lib/session'

const types: DocumentType[] = ['prescription', 'blood_report', 'mri', 'xray']

type Phase = 'select' | 'uploading' | 'results'

export function ScannerPage() {
  const navigate = useNavigate()
  const { isMoonlit } = useTheme()
  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'

  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)

  const [docType, setDocType] = useState<DocumentType>('prescription')
  const [phase, setPhase] = useState<Phase>('select')
  const [progress, setProgress] = useState(0)
  const [fields, setFields] = useState<ExtractedField[]>([])
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState('')

  const runUpload = async (file: File) => {
    const session = getClinicSession()
    if (!session?.sessionId) {
      setError('Start intake first so this document can join your visit.')
      return
    }

    setError('')
    setFileName(file.name)
    setPhase('uploading')
    setProgress(10)

    const tick = window.setInterval(() => {
      setProgress((p) => (p >= 90 ? p : p + 10))
    }, 200)

    try {
      const res = await uploadDocument(
        session.sessionId,
        file,
        toBackendDocType(docType),
      )
      window.clearInterval(tick)
      setProgress(100)

      const extracted: ExtractedField[] =
        res.fields?.length > 0
          ? res.fields.map((f) => ({
              label: f.name,
              value: f.value || '—',
              confidence: f.low_confidence ? 'low' : 'high',
            }))
          : [
              {
                label: 'Status',
                value: 'pending — retry',
                confidence: 'low',
              },
              {
                label: 'File',
                value: file.name,
                confidence: 'high',
              },
            ]

      setFields(extracted)
      const doc: UploadedDocument = {
        id: res.id || `d-${Date.now()}`,
        type: docType,
        title: documentTypeLabels[docType],
        date: new Intl.DateTimeFormat('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).format(new Date()),
        fileName: res.filename || file.name,
        fields: extracted,
      }
      addDocument(doc)
      setPhase('results')
    } catch (e) {
      window.clearInterval(tick)
      setPhase('select')
      setError(
        e instanceof Error
          ? e.message
          : 'Upload failed. Is the backend running?',
      )
    }
  }

  const onFile = (file: File | undefined) => {
    if (file) void runUpload(file)
  }

  return (
    <AppShell
      title="Scan a document"
      subtitle="Capture or upload — Sakhi organises the fields."
      sakhiMood={phase === 'uploading' ? 'listening' : phase === 'results' ? 'blooming' : 'idle'}
      showVoice={false}
    >
      {error && (
        <p className="mb-3 font-sans text-sm text-terracotta">{error}</p>
      )}

      {phase === 'select' && (
        <>
          <GlassCard className="mb-4 p-5">
            <p className={`font-serif text-xl ${text}`}>Document type</p>
            <p className={`mt-1 mb-4 font-sans text-sm ${muted}`}>
              Choose what you are sharing.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {types.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDocType(t)}
                  className={`min-h-[52px] rounded-2xl border-2 px-3 py-3 font-sans text-sm font-medium transition-colors ${
                    docType === t
                      ? 'border-sage bg-sage/15 text-sage-dark'
                      : isMoonlit
                        ? 'border-sage/20 text-rice/70'
                        : 'border-lotus-soft/50 text-charcoal-soft'
                  }`}
                >
                  {documentTypeLabels[t]}
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="mb-4 p-5">
            <p className={`mb-4 font-serif text-xl ${text}`}>Add file</p>
            <div className="grid grid-cols-2 gap-3">
              <RippleButton
                variant="secondary"
                className="flex flex-col items-center gap-2 !py-5"
                onClick={() => cameraRef.current?.click()}
              >
                <Camera className="h-5 w-5" />
                Camera
              </RippleButton>
              <RippleButton
                className="flex flex-col items-center gap-2 !py-5"
                onClick={() => galleryRef.current?.click()}
              >
                <ImageIcon className="h-5 w-5" />
                Gallery
              </RippleButton>
            </div>
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            <input
              ref={galleryRef}
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
          </GlassCard>

          <RippleButton
            fullWidth
            variant="ghost"
            className={isMoonlit ? 'text-rice/80' : ''}
            onClick={() => navigate('/home')}
          >
            Cancel
          </RippleButton>
        </>
      )}

      {phase === 'uploading' && (
        <GlassCard className="p-8">
          <div className="flex flex-col items-center gap-4">
            <BloomLoader label="Uploading & reading…" />
            <p className={`font-sans text-sm ${muted}`}>{fileName}</p>
            <div className="w-full">
              <VineProgress current={Math.min(9, Math.floor(progress / 10))} total={10} />
            </div>
            <p className={`font-sans text-xs ${muted}`}>{progress}%</p>
          </div>
        </GlassCard>
      )}

      {phase === 'results' && (
        <GlassCard className="p-6">
          <p className={`font-sans text-xs uppercase tracking-wider ${muted}`}>
            {documentTypeLabels[docType]} · Extracted
          </p>
          <h2 className={`mt-1 font-serif text-2xl ${text}`}>Please review</h2>
          <p className="mt-3 rounded-2xl bg-sage/10 px-4 py-3 font-sans text-sm text-sage-dark">
            As recorded, not medical advice.
          </p>

          <ul className="mt-5 flex flex-col gap-3">
            {fields.map((f) => (
              <li
                key={f.label}
                className={`rounded-2xl px-4 py-3 ${
                  isMoonlit ? 'bg-charcoal/40' : 'bg-rice-warm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className={`font-sans text-xs uppercase tracking-wider ${muted}`}>
                    {f.label}
                  </p>
                  {f.confidence === 'low' && (
                    <span className="shrink-0 rounded-full bg-gold/20 px-2 py-0.5 font-sans text-[10px] font-medium text-charcoal-soft">
                      Please verify
                    </span>
                  )}
                </div>
                <p className={`mt-1 font-serif text-lg ${text}`}>{f.value}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid gap-3">
            <RippleButton fullWidth onClick={() => navigate('/records')}>
              View in My records
            </RippleButton>
            <RippleButton
              fullWidth
              variant="secondary"
              onClick={() => {
                setPhase('select')
                setProgress(0)
                setFields([])
                setFileName('')
              }}
            >
              Scan another
            </RippleButton>
          </div>
        </GlassCard>
      )}
    </AppShell>
  )
}
