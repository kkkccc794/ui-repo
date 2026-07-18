import { AnimatePresence, motion } from 'framer-motion'
import { Mic, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTheme } from '../../theme/ThemeProvider'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { SakhiCompanion } from '../sakhi/SakhiCompanion'
import { useVoice } from '../../lib/VoiceContext'

export function VoiceBubble() {
  const { open, openVoice, closeVoice } = useVoice()
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const { isMoonlit } = useTheme()
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!open) {
      setListening(false)
      setTranscript('')
    }
  }, [open])

  const startListening = () => {
    setListening(true)
    setTranscript('')
    // Simulated voice capture — wire to Web Speech API / backend later
    window.setTimeout(() => {
      setTranscript('I feel a little tired, but better than yesterday.')
      setListening(false)
    }, 2200)
  }

  return (
    <>
      <motion.button
        type="button"
        aria-label="Talk to Sakhi"
        onClick={() => {
          openVoice()
          setTranscript('')
        }}
        className="group fixed bottom-24 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border-0 p-0 outline-none focus-visible:ring-2 focus-visible:ring-lotus/50"
        style={{
          background: 'transparent',
          boxShadow:
            '0 10px 28px rgba(196, 112, 75, 0.28), 0 4px 12px rgba(232, 168, 184, 0.22)',
        }}
        whileHover={reduced ? undefined : { scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        animate={reduced ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Breathing halo */}
        {!reduced && (
          <motion.span
            className="pointer-events-none absolute -inset-2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(232,168,184,0.45) 0%, rgba(212,165,116,0.2) 45%, transparent 70%)',
            }}
            animate={{
              scale: listening ? [1, 1.28, 1] : [1, 1.12, 1],
              opacity: listening ? [0.7, 1, 0.7] : [0.55, 0.9, 0.55],
            }}
            transition={{
              duration: listening ? 1.4 : 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            aria-hidden
          />
        )}

        {/* Listening ripple waves */}
        {!reduced &&
          listening &&
          [0, 0.45, 0.9].map((delay) => (
            <motion.span
              key={delay}
              className="pointer-events-none absolute inset-0 rounded-full border border-lotus/50"
              initial={{ scale: 1, opacity: 0.55 }}
              animate={{ scale: 1.85, opacity: 0 }}
              transition={{
                duration: 1.8,
                delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              aria-hidden
            />
          ))}

        {/* Rotating waveform ring */}
        <motion.svg
          className="pointer-events-none absolute inset-[-6px] h-[68px] w-[68px] transition-opacity duration-300 group-hover:opacity-100"
          viewBox="0 0 68 68"
          fill="none"
          aria-hidden
          style={{ opacity: listening ? 1 : 0.85 }}
          animate={
            reduced
              ? undefined
              : {
                  rotate: 360,
                  scale: listening ? [1, 1.06, 1] : 1,
                }
          }
          transition={{
            rotate: {
              duration: listening ? 8 : 18,
              repeat: Infinity,
              ease: 'linear',
            },
            scale: {
              duration: 1.2,
              repeat: Infinity,
              ease: 'easeInOut',
            },
          }}
        >
          <circle
            cx="34"
            cy="34"
            r="30"
            stroke="url(#sakhi-wave-ring)"
            strokeWidth="1.25"
            strokeDasharray={listening ? '2 3 4 3 2 5' : '3 5 2 7 4 5'}
            strokeLinecap="round"
            opacity="0.8"
          />
          <defs>
            <linearGradient id="sakhi-wave-ring" x1="0" y1="0" x2="68" y2="68">
              <stop stopColor="#E8A8B8" />
              <stop offset="0.5" stopColor="#C4704B" />
              <stop offset="1" stopColor="#D4A574" />
            </linearGradient>
          </defs>
        </motion.svg>

        {/* Glass gradient orb */}
        <span
          className="relative z-10 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full transition-[filter] duration-300 group-hover:brightness-110"
          style={{
            background:
              'linear-gradient(145deg, #F5D4DE 0%, #E8A8B8 28%, #D9926F 62%, #D4A574 100%)',
            boxShadow:
              'inset 0 1px 1px rgba(255,255,255,0.65), inset 0 -6px 14px rgba(196,112,75,0.28), 0 0 0 1px rgba(255,255,255,0.35)',
          }}
        >
          {/* Crystal glass sheen */}
          <span
            className="pointer-events-none absolute inset-[2px] rounded-full"
            style={{
              background:
                'linear-gradient(160deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 38%, rgba(255,255,255,0) 55%)',
            }}
            aria-hidden
          />
          {/* Soft depth capsule behind mic */}
          <span
            className="pointer-events-none absolute inset-[10px] rounded-full backdrop-blur-[2px]"
            style={{
              background: 'rgba(255, 248, 240, 0.22)',
              boxShadow:
                'inset 0 1px 2px rgba(255,255,255,0.5), inset 0 -2px 4px rgba(196,112,75,0.15)',
            }}
            aria-hidden
          />
          <Mic
            className="relative z-10 h-6 w-6 text-white drop-shadow-[0_1px_2px_rgba(42,40,38,0.25)]"
            strokeWidth={2}
          />
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-end justify-center bg-charcoal/40 px-4 pb-8 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeVoice}
          >
            <motion.div
              role="dialog"
              aria-label="Voice with Sakhi"
              className="w-full max-w-md rounded-3xl border p-6"
              style={{
                background: isMoonlit
                  ? 'rgba(42,40,38,0.95)'
                  : 'rgba(247,241,232,0.97)',
                borderColor: isMoonlit
                  ? 'rgba(143,175,148,0.3)'
                  : 'rgba(232,168,184,0.4)',
              }}
              initial={{ y: 48, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 28, opacity: 0, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <SakhiCompanion
                    mood={listening ? 'listening' : transcript ? 'happy' : 'idle'}
                    size="sm"
                  />
                  <div>
                    <p
                      className={`font-serif text-xl ${isMoonlit ? 'text-rice' : 'text-charcoal'}`}
                    >
                      Talk to Sakhi
                    </p>
                    <p
                      className={`font-sans text-sm ${isMoonlit ? 'text-rice/60' : 'text-charcoal-soft'}`}
                    >
                      {listening
                        ? 'Listening…'
                        : transcript
                          ? 'I heard you'
                          : 'Tap the bubble and speak'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  className={`rounded-full p-2 ${isMoonlit ? 'text-rice/70' : 'text-charcoal-soft'}`}
                  onClick={closeVoice}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative mx-auto my-8 flex h-36 w-36 items-center justify-center">
                {!reduced && listening && (
                  <>
                    <motion.span
                      className="absolute inset-0 rounded-full bg-lotus/30"
                      animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0.15, 0.5] }}
                      transition={{ duration: 1.6, repeat: Infinity }}
                    />
                    <motion.span
                      className="absolute inset-4 rounded-full bg-sage/25"
                      animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0.2, 0.6] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    />
                  </>
                )}
                <button
                  type="button"
                  onClick={startListening}
                  disabled={listening}
                  className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-sage text-white shadow-lg disabled:opacity-70"
                >
                  <Mic className="h-8 w-8" />
                </button>
              </div>

              {transcript && (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl px-4 py-3 text-center font-sans text-base leading-relaxed ${
                    isMoonlit ? 'bg-charcoal/50 text-rice' : 'bg-white/80 text-charcoal'
                  }`}
                >
                  “{transcript}”
                </motion.p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
