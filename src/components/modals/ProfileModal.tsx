import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Car, CheckCircle2, Shield, Sparkles, User, X } from 'lucide-react'
import { AccessibilitySettings, ScreenId } from '../../types/system'

interface ProfileModalProps {
  open: boolean
  onClose: () => void
  onNavigate: (screen: ScreenId) => void
  onSummonDefaultCar: () => void
  onGoHomeFloor: () => void
  settings: AccessibilitySettings
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  onClose,
  onNavigate,
  onSummonDefaultCar,
  onGoHomeFloor,
  settings,
}) => {
  const activeCount = Object.values(settings).filter(Boolean).length

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong glow-edge relative w-full max-w-sm rounded-3xl p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile"
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-chip)] text-[var(--text-secondary)]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.4)]">
                <User className="h-7 w-7" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold">Aarav Sharma</h2>
                <p className="text-xs text-[var(--text-secondary)]">Resident Pass · Unit 10-A</p>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" /> Biometric Verified
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-3">
                <p className="text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                  Saved Vehicle
                </p>
                <p className="font-mono-tech mt-1 text-sm font-bold text-cyan-300">EV-2049-X</p>
                <p className="text-[11px] text-[var(--text-secondary)]">Aether S Plaid · A1</p>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-3">
                <p className="text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                  Home Floor
                </p>
                <p className="font-display mt-1 text-sm font-bold">Floor 10</p>
                <p className="text-[11px] text-[var(--text-secondary)]">Sky Atrium Wing</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-3.5 py-2.5 text-xs">
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Shield className="h-4 w-4 text-sky-400" />
                Active Accessibility Presets
              </span>
              <span className="font-mono-tech font-bold text-cyan-300">{activeCount}</span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onNavigate('lift')
                  onGoHomeFloor()
                }}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-900/40 transition hover:brightness-110"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Call Lift · F10
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onNavigate('parking')
                  onSummonDefaultCar()
                }}
                className="flex items-center justify-center gap-2 rounded-2xl border border-cyan-400/45 bg-cyan-500/15 px-3 py-2.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                <Car className="h-3.5 w-3.5" />
                Summon Car
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
