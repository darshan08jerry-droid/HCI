import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Mic, MicOff, Send, Sparkles, Volume2, X } from 'lucide-react'

interface VoiceCommandModalProps {
  open: boolean
  onClose: () => void
  onCommand: (raw: string) => void
  lastFeedback: string | null
  voiceGuidance: boolean
}

const SAMPLE_COMMANDS = [
  'Go to floor 12',
  'Go to Sky Terrace',
  'Take me to basement 1',
  'Open door',
  'Close door',
  'Enable wheelchair mode',
  'Toggle Braille mode',
  'Retrieve my car',
  'Park car',
  'Emergency stop',
]

export const VoiceCommandModal: React.FC<VoiceCommandModalProps> = ({
  open,
  onClose,
  onCommand,
  lastFeedback,
  voiceGuidance,
}) => {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [manualInput, setManualInput] = useState('')
  const [speechSupported, setSpeechSupported] = useState(false)
  const recognitionRef = useRef<{ stop: () => void } | null>(null)

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string
        interimResults: boolean
        maxAlternatives: number
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
        onerror: () => void
        onend: () => void
        start: () => void
        stop: () => void
      }
      webkitSpeechRecognition?: new () => {
        lang: string
        interimResults: boolean
        maxAlternatives: number
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
        onerror: () => void
        onend: () => void
        start: () => void
        stop: () => void
      }
    }
    setSpeechSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition))
  }, [])

  useEffect(() => {
    if (!open && recognitionRef.current) {
      recognitionRef.current.stop()
      setListening(false)
    }
  }, [open])

  const startListening = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string
        interimResults: boolean
        maxAlternatives: number
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
        onerror: () => void
        onend: () => void
        start: () => void
        stop: () => void
      }
      webkitSpeechRecognition?: new () => {
        lang: string
        interimResults: boolean
        maxAlternatives: number
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
        onerror: () => void
        onend: () => void
        start: () => void
        stop: () => void
      }
    }
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition
    if (!Rec) {
      setListening(true)
      setTranscript('Demo mode: tap a command below or type it')
      setTimeout(() => setListening(false), 1800)
      return
    }
    try {
      const recognition = new Rec()
      recognition.lang = 'en-US'
      recognition.interimResults = true
      recognition.maxAlternatives = 1
      recognition.onresult = (ev) => {
        const result = ev.results[0]?.[0]?.transcript ?? ''
        setTranscript(result)
        if (result) {
          onCommand(result)
        }
      }
      recognition.onerror = () => setListening(false)
      recognition.onend = () => setListening(false)
      recognitionRef.current = recognition
      setTranscript('Listening...')
      setListening(true)
      recognition.start()
    } catch {
      setListening(false)
    }
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setListening(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!manualInput.trim()) return
    setTranscript(manualInput.trim())
    onCommand(manualInput.trim())
    setManualInput('')
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-4 backdrop-blur-md sm:items-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 36, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong glow-edge relative w-full max-w-md rounded-3xl p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close voice command panel"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold">AETHER Voice Assistant</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {speechSupported
                    ? 'Microphone ready · Hands-free smart building control'
                    : 'Tap any voice phrase or type a command to simulate'}
                </p>
              </div>
            </div>

            {/* Interactive Microphone Orb */}
            <div className="my-5 flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center">
                {listening && (
                  <>
                    <span className="animate-pulse-ring absolute h-24 w-24 rounded-full border border-cyan-400/60" />
                    <span
                      className="animate-pulse-ring absolute h-32 w-32 rounded-full border border-blue-500/40"
                      style={{ animationDelay: '0.5s' }}
                    />
                  </>
                )}
                <button
                  type="button"
                  onClick={listening ? stopListening : startListening}
                  aria-label={listening ? 'Stop listening' : 'Start voice command'}
                  className={`relative flex h-20 w-20 items-center justify-center rounded-full border transition-all duration-300 ${
                    listening
                      ? 'scale-105 border-cyan-300 bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-[0_0_40px_rgba(34,211,238,0.65)]'
                      : 'border-cyan-400/40 bg-gradient-to-br from-blue-600/80 to-cyan-500/60 text-white shadow-[0_0_24px_rgba(59,130,246,0.35)] hover:scale-105'
                  }`}
                >
                  {listening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
                </button>
              </div>

              {/* Animated waveform bars */}
              <div className="mt-4 flex h-6 items-center gap-1">
                {[0.3, 0.7, 1, 0.6, 0.9, 0.4, 0.85, 0.55, 0.35].map((amp, i) => (
                  <motion.span
                    key={i}
                    className="w-1 rounded-full bg-gradient-to-t from-blue-500 to-cyan-300"
                    animate={
                      listening
                        ? { height: [6, 22 * amp + 4, 8] }
                        : { height: 5 }
                    }
                    transition={{
                      repeat: listening ? Infinity : 0,
                      duration: 0.65 + (i % 3) * 0.14,
                      delay: i * 0.05,
                    }}
                  />
                ))}
              </div>

              {transcript && (
                <p className="mt-2 text-center text-xs font-medium text-cyan-300">
                  &ldquo;{transcript}&rdquo;
                </p>
              )}

              {lastFeedback && (
                <div className="mt-2.5 flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-3 py-1 text-[11px] text-emerald-300">
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{lastFeedback}</span>
                  {voiceGuidance && <span className="opacity-70">· Spoken</span>}
                </div>
              )}
            </div>

            {/* Type-a-command input */}
            <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Try: 'Go to floor 15' or 'Retrieve my car'"
                className="flex-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-cyan-400/60"
              />
              <button
                type="submit"
                aria-label="Send voice command"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 text-slate-950 transition hover:brightness-110"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Voice Command Chips */}
            <p className="mb-2 text-[11px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
              Quick Voice Prompts
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => {
                    setTranscript(cmd)
                    onCommand(cmd)
                  }}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-cyan-400/50 hover:text-[var(--text-primary)]"
                >
                  &ldquo;{cmd}&rdquo;
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
