import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Accessibility,
  Contrast,
  Eye,
  HeartHandshake,
  Moon,
  Sun,
  Type,
  Volume2,
  X,
} from 'lucide-react'
import { AccessibilitySettings } from '../../types/system'

interface AccessibilityDrawerProps {
  open: boolean
  onClose: () => void
  settings: AccessibilitySettings
  onChange: (next: AccessibilitySettings) => void
  isDark: boolean
  onToggleTheme: () => void
}

export const AccessibilityDrawer: React.FC<AccessibilityDrawerProps> = ({
  open,
  onClose,
  settings,
  onChange,
  isDark,
  onToggleTheme,
}) => {
  const toggle = (key: keyof AccessibilitySettings) => {
    onChange({ ...settings, [key]: !settings[key] })
  }

  const options: Array<{
    key: keyof AccessibilitySettings
    label: string
    desc: string
    icon: React.ReactNode
  }> = [
    {
      key: 'seniorMode',
      label: 'Senior Friendly · Large Controls',
      desc: 'Enlarges buttons, keypad targets, and typography across all screens.',
      icon: <Type className="h-5 w-5" />,
    },
    {
      key: 'wheelchairMode',
      label: 'Wheelchair Access Mode',
      desc: 'Extends door hold duration, highlights ramp edge, and prioritizes lower bay routing.',
      icon: <Accessibility className="h-5 w-5" />,
    },
    {
      key: 'brailleMode',
      label: 'Braille Tactile Indicators',
      desc: 'Displays raised 6-dot Braille overlays on floor buttons, doors, and parking slots.',
      icon: <Eye className="h-5 w-5" />,
    },
    {
      key: 'voiceGuidance',
      label: 'Voice Guidance & Speech',
      desc: 'Announces lift movement, arrival floors, and parking status aloud.',
      icon: <Volume2 className="h-5 w-5" />,
    },
    {
      key: 'assistedDropOff',
      label: 'Assisted Drop-Off',
      desc: 'Engages smooth deceleration, extra boarding time, and lobby concierge ping.',
      icon: <HeartHandshake className="h-5 w-5" />,
    },
    {
      key: 'highContrast',
      label: 'High-Contrast Visual Mode',
      desc: 'Boosts borders and foreground contrast to WCAG AAA clarity.',
      icon: <Contrast className="h-5 w-5" />,
    },
  ]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong flex h-full w-full max-w-sm flex-col border-l border-[var(--border-subtle)] p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400">
                  <Accessibility className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold">Universal Access</h2>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Tailored for every passenger &amp; driver
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close accessibility settings"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-chip)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Theme switcher */}
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-3.5">
              <div className="flex items-center gap-3">
                {isDark ? (
                  <Moon className="h-5 w-5 text-sky-400" />
                ) : (
                  <Sun className="h-5 w-5 text-amber-500" />
                )}
                <div>
                  <p className="text-sm font-semibold">{isDark ? 'Obsidian Dark Theme' : 'Architectural Light'}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">Switch ambient UI mode</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
              >
                {isDark ? 'Light' : 'Dark'}
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
              {options.map((opt) => {
                const active = settings[opt.key]
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => toggle(opt.key)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? 'border-cyan-400/60 bg-cyan-500/14 shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-chip)] hover:border-slate-400/40'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        active ? 'bg-cyan-400 text-slate-950' : 'bg-slate-500/15 text-[var(--text-secondary)]'
                      }`}
                    >
                      {opt.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">{opt.label}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            active
                              ? 'bg-cyan-400/25 text-cyan-300'
                              : 'bg-slate-500/20 text-[var(--text-muted)]'
                          }`}
                        >
                          {active ? 'ON' : 'OFF'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{opt.desc}</p>
                    </div>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                onChange({
                  seniorMode: false,
                  wheelchairMode: false,
                  brailleMode: false,
                  highContrast: false,
                  voiceGuidance: false,
                  assistedDropOff: false,
                })
              }
              className="mt-4 w-full rounded-2xl border border-[var(--border-subtle)] py-2.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-slate-400/40 hover:text-[var(--text-primary)]"
            >
              Reset All to Default
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
