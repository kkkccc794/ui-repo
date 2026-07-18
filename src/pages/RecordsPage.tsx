import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FileText } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { GlassCard } from '../components/ui/GlassCard'
import { RippleButton } from '../components/ui/RippleButton'
import {
  documentTypeLabels,
  getDocuments,
  type DocumentType,
  type UploadedDocument,
} from '../lib/clinicData'
import { useTheme } from '../theme/ThemeProvider'

const filters = ['all', 'prescription', 'blood_report', 'mri', 'xray'] as const

export function RecordsPage() {
  const { isMoonlit } = useTheme()
  const [filter, setFilter] = useState<(typeof filters)[number]>('all')
  const [selectedDoc, setSelectedDoc] = useState<UploadedDocument | null>(null)
  const [tick, setTick] = useState(0)
  const uploaded = useMemo(() => {
    void tick
    return getDocuments()
  }, [tick, selectedDoc])

  const text = isMoonlit ? 'text-rice' : 'text-charcoal'
  const muted = isMoonlit ? 'text-rice/65' : 'text-charcoal-soft'

  const list =
    filter === 'all' ? uploaded : uploaded.filter((d) => d.type === filter)

  const filterLabel = (f: (typeof filters)[number]) =>
    f === 'all' ? 'all' : documentTypeLabels[f as DocumentType]

  return (
    <AppShell
      title="My records"
      subtitle="Your health story, gently organised."
      sakhiMood="happy"
    >
      <div className="mb-5 flex items-center justify-between gap-2">
        <h2 className={`font-serif text-lg ${text}`}>Uploaded documents</h2>
        <Link to="/scan" className="font-sans text-xs font-medium text-terracotta">
          Scan new
        </Link>
      </div>

      <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 font-sans text-xs font-medium capitalize transition-colors ${
              filter === f
                ? 'bg-sage text-white'
                : isMoonlit
                  ? 'bg-charcoal/40 text-rice/70'
                  : 'bg-white/70 text-charcoal-soft'
            }`}
          >
            {filterLabel(f)}
          </button>
        ))}
      </div>

      {list.length > 0 && (
        <div className="mb-5">
          <h2 className={`mb-3 font-serif text-lg ${text}`}>Health ribbon</h2>
          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
            {list.map((item) => (
              <button
                key={`ribbon-${item.id}`}
                type="button"
                onClick={() => setSelectedDoc(item)}
                className={`w-28 shrink-0 rounded-2xl border p-3 text-left backdrop-blur-sm transition-transform hover:-translate-y-0.5 ${
                  isMoonlit
                    ? 'border-sage/20 bg-charcoal/45'
                    : 'border-white/50 bg-white/55'
                }`}
                style={{ boxShadow: 'inset 0 3px 0 #6B8F71' }}
              >
                <p className={`font-sans text-[10px] uppercase tracking-wider ${muted}`}>
                  {documentTypeLabels[item.type]}
                </p>
                <p className={`mt-1 line-clamp-2 font-serif text-sm ${text}`}>
                  {item.title}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mb-5 flex flex-col gap-3">
        {list.length === 0 ? (
          <GlassCard className="p-6">
            <p className={`font-serif text-xl ${text}`}>No uploads yet</p>
            <p className={`mt-2 font-sans text-sm ${muted}`}>
              Scan a prescription or report — it will appear here from the clinic backend,
              not as sample data.
            </p>
            <Link
              to="/scan"
              className="mt-4 inline-block font-sans text-sm font-medium text-terracotta"
            >
              Scan a document
            </Link>
          </GlassCard>
        ) : (
          list.map((doc, i) => (
            <GlassCard key={doc.id} className="p-4" delay={0.03 * i}>
              <button
                type="button"
                className="flex w-full items-center gap-4 text-left"
                onClick={() => setSelectedDoc(doc)}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sage/15 text-sage-dark">
                  <FileText className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block font-serif text-lg ${text}`}>{doc.title}</span>
                  <span className={`block font-sans text-sm ${muted}`}>
                    {documentTypeLabels[doc.type]} · {doc.fileName}
                  </span>
                  <span className={`block font-sans text-xs ${muted}`}>{doc.date}</span>
                </span>
              </button>
            </GlassCard>
          ))
        )}
      </div>

      <AnimatePresence>
        {selectedDoc && (
          <motion.div
            className="fixed inset-0 z-[55] flex items-end bg-charcoal/40 p-4 backdrop-blur-sm sm:items-center sm:justify-center"
            onClick={() => {
              setSelectedDoc(null)
              setTick((t) => t + 1)
            }}
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-label={selectedDoc.title}
              className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl border border-lotus-soft/40 bg-rice p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            >
              <p className="font-sans text-xs uppercase tracking-wider text-charcoal-soft">
                {documentTypeLabels[selectedDoc.type]} · {selectedDoc.date}
              </p>
              <h3 className="mt-1 font-serif text-2xl text-charcoal">
                {selectedDoc.title}
              </h3>
              <p className="mt-2 font-sans text-sm text-charcoal-soft">
                {selectedDoc.fileName}
              </p>
              <p className="mt-4 rounded-2xl bg-sage/10 px-4 py-3 font-sans text-sm text-sage-dark">
                As recorded, not medical advice.
              </p>
              <ul className="mt-4 flex flex-col gap-3">
                {selectedDoc.fields.map((f) => (
                  <li key={f.label} className="rounded-2xl bg-rice-warm px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-sans text-xs uppercase tracking-wider text-charcoal-soft">
                        {f.label}
                      </p>
                      {f.confidence === 'low' && (
                        <span className="shrink-0 rounded-full bg-gold/20 px-2 py-0.5 font-sans text-[10px] font-medium text-charcoal-soft">
                          Please verify
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-serif text-lg text-charcoal">{f.value}</p>
                  </li>
                ))}
              </ul>
              <RippleButton
                fullWidth
                className="mt-6"
                onClick={() => setSelectedDoc(null)}
              >
                Close
              </RippleButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  )
}
