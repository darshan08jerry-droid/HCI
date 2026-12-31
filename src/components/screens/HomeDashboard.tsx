import React from 'react'
import { motion } from 'framer-motion'
import {
  Accessibility,
  ArrowRight,
  ArrowUpDown,
  Car,
  ChevronRight,
  HeartHandshake,
  Mic,
  ParkingSquare,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Zap,
} from 'lucide-react'
import {
  AccessibilitySettings,
  BuildingMetrics,
  LiftStatus,
  ParkingSlot,
  ScreenId,
  formatFloor,
} from '../../types/system'
import { MiniLiftPreview, MiniParkingPreview } from '../three/MiniPreviewScenes'
import { StatusBadge } from '../ui/GlassPrimitives'
import { BrailleText } from '../ui/BrailleDot'

interface HomeDashboardProps {
  onNavigate: (screen: ScreenId) => void
  onOpenVoice: () => void
  onOpenAccessibility: () => void
  onQuickCallLobby: () => void
  onQuickSummonCar: () => void
  onTogglePriority: () => void
  currentFloor: number
  liftStatus: LiftStatus
  parkingSlots: ParkingSlot[]
  metrics: BuildingMetrics
  settings: AccessibilitySettings
  mobilePreview: boolean
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  onNavigate,
  onOpenVoice,
  onOpenAccessibility,
  onQuickCallLobby,
  onQuickSummonCar,
  onTogglePriority,
  currentFloor,
  liftStatus,
  parkingSlots,
  metrics,
  settings,
  mobilePreview,
}) => {
  const occupiedCount = parkingSlots.filter((s) => s.occupied).length
  const availableCount = parkingSlots.length - occupiedCount
  const senior = settings.seniorMode

  return (
    <div className="space-y-5 pb-6">
      {/* Hero Welcome Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-card relative overflow-hidden rounded-3xl p-5 sm:p-6"
      >
        <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <StatusBadge label="Tower Core Online" tone="emerald" pulse />
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[var(--text-secondary)]">
                <Sparkles className="h-3 w-3 text-cyan-400" />
                AETHER OS v4.2
              </span>
            </div>
            <h1
              className={`font-display font-bold tracking-tight ${
                senior ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-3xl'
              }`}
            >
              Welcome back, <span className="bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">Aarav</span>
            </h1>
            <p className="mt-1 max-w-xl text-xs text-[var(--text-secondary)] sm:text-sm">
              Intelligent vertical transit &amp; automated stack parking unified in one accessible smart building command hub.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenVoice}
            className="flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-cyan-400/45 bg-gradient-to-r from-blue-600/90 to-cyan-500/80 px-4 py-2.5 text-xs font-bold text-white shadow-[0_0_24px_-4px_rgba(34,211,238,0.5)] transition hover:scale-[1.02] hover:brightness-110"
          >
            <Mic className="h-4 w-4" />
            <span>Voice Control</span>
            {settings.brailleMode && <BrailleText text="VC" className="ml-1 opacity-90" />}
          </button>
        </div>

        {/* Smart Building Telemetry Row */}
        <div
          className={`mt-5 grid gap-2.5 ${
            mobilePreview ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {[
            {
              icon: <ShieldCheck className="h-4 w-4 text-emerald-400" />,
              label: 'Lift Status',
              value: `${metrics.activeLifts}/${metrics.totalLifts} Active`,
              sub: `Avg wait ${metrics.avgWaitSec}s`,
            },
            {
              icon: <ParkingSquare className="h-4 w-4 text-cyan-400" />,
              label: 'Parking Bays',
              value: `${availableCount} Open`,
              sub: `${occupiedCount} of ${parkingSlots.length} occupied`,
            },
            {
              icon: <Zap className="h-4 w-4 text-amber-400" />,
              label: 'Power Load',
              value: `${metrics.powerKw} kW`,
              sub: 'Regen active',
            },
            {
              icon: <Thermometer className="h-4 w-4 text-sky-400" />,
              label: 'Lobby Climate',
              value: `${metrics.temperatureC}°C`,
              sub: metrics.airQuality,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)]/80 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                {stat.icon}
                {stat.label}
              </div>
              <p className="font-display mt-1 text-base font-bold tracking-tight">{stat.value}</p>
              <p className="text-[11px] text-[var(--text-secondary)]">{stat.sub}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Two Large Interactive 3D System Cards */}
      <section
        className={`grid gap-4 ${mobilePreview ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}
      >
        {/* CARD 1: SMART LIFT */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="glass-card group relative flex flex-col overflow-hidden rounded-3xl border border-sky-400/25 transition hover:border-cyan-400/60 hover:shadow-[0_0_40px_-10px_rgba(34,211,238,0.4)]"
        >
          <div className="relative h-52 w-full overflow-hidden bg-gradient-to-b from-slate-900/40 via-blue-950/30 to-transparent sm:h-60">
            <MiniLiftPreview />
            <div className="pointer-events-none absolute top-3.5 left-3.5 flex items-center gap-2">
              <StatusBadge
                label={liftStatus}
                tone={liftStatus === 'EMERGENCY' ? 'rose' : liftStatus === 'OVERLOAD' ? 'amber' : 'cyan'}
                pulse={liftStatus !== 'AVAILABLE'}
              />
            </div>
            <div className="pointer-events-none absolute top-3.5 right-3.5 rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-1 text-right backdrop-blur-md">
              <p className="text-[9px] font-semibold tracking-wider uppercase text-slate-400">Floor</p>
              <p className="font-display text-lg leading-none font-bold text-cyan-300">
                {formatFloor(currentFloor)}
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-5 pt-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight flex items-center gap-2">
                  Smart Lift
                  {settings.brailleMode && <BrailleText text="SL" active />}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  3D panoramic glass elevator · B2 to 20th Floor · Priority, Braille &amp; voice control
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
                <ArrowUpDown className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('lift')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 font-bold text-white shadow-lg shadow-blue-950/40 transition hover:brightness-110 ${
                  senior ? 'py-4 text-sm' : 'py-3 text-xs'
                }`}
              >
                Open Smart Lift
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={onQuickCallLobby}
                className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-3.5 font-semibold text-[var(--text-primary)] transition hover:border-cyan-400/50 ${
                  senior ? 'py-4 text-sm' : 'py-3 text-xs'
                }`}
              >
                Call G
              </button>
            </div>
          </div>
        </motion.div>

        {/* CARD 2: SMART STACK PARKING */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="glass-card group relative flex flex-col overflow-hidden rounded-3xl border border-cyan-400/25 transition hover:border-cyan-400/60 hover:shadow-[0_0_40px_-10px_rgba(34,211,238,0.4)]"
        >
          <div className="relative h-52 w-full overflow-hidden bg-gradient-to-b from-slate-900/40 via-cyan-950/25 to-transparent sm:h-60">
            <MiniParkingPreview />
            <div className="pointer-events-none absolute top-3.5 left-3.5">
              <StatusBadge label="Hydraulic Ready" tone="emerald" pulse />
            </div>
            <div className="pointer-events-none absolute top-3.5 right-3.5 rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-1 text-right backdrop-blur-md">
              <p className="text-[9px] font-semibold tracking-wider uppercase text-slate-400">Open</p>
              <p className="font-display text-lg leading-none font-bold text-emerald-300">
                {availableCount}/{parkingSlots.length}
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-5 pt-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight flex items-center gap-2">
                  Smart Stack Parking
                  {settings.brailleMode && <BrailleText text="SP" active />}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Automated hydraulic rack · Smart vehicle retrieval · Optical safety curtain
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400">
                <Car className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('parking')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 font-bold text-white shadow-lg shadow-cyan-950/40 transition hover:brightness-110 ${
                  senior ? 'py-4 text-sm' : 'py-3 text-xs'
                }`}
              >
                Manage Stack Parking
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={onQuickSummonCar}
                className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-3.5 font-semibold text-[var(--text-primary)] transition hover:border-cyan-400/50 ${
                  senior ? 'py-4 text-sm' : 'py-3 text-xs'
                }`}
              >
                Retrieve
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Quick Access & Inclusive Controls Bar */}
      <section className="glass-panel rounded-3xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-muted)]">
            Quick Access &amp; Inclusive Modes
          </h3>
          <button
            type="button"
            onClick={onOpenAccessibility}
            className="flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:underline"
          >
            All Accessibility Settings
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          className={`grid gap-2.5 ${
            mobilePreview ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'
          }`}
        >
          <button
            type="button"
            onClick={onQuickCallLobby}
            className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-3 text-left transition hover:border-cyan-400/50"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <ArrowUpDown className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold">Call to Lobby</p>
              <p className="text-[11px] text-[var(--text-secondary)]">Instant G dispatch</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onQuickSummonCar}
            className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-3 text-left transition hover:border-cyan-400/50"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <Car className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold">Summon EV-2049</p>
              <p className="text-[11px] text-[var(--text-secondary)]">Slot A1 · ~18s ETA</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onTogglePriority}
            className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
              settings.wheelchairMode || settings.assistedDropOff
                ? 'border-cyan-400/60 bg-cyan-500/15'
                : 'border-[var(--border-subtle)] bg-[var(--bg-chip)] hover:border-cyan-400/50'
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <HeartHandshake className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold">Priority Access</p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {settings.wheelchairMode ? 'Wheelchair ON' : 'Senior & ADA'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenAccessibility}
            className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-3 text-left transition hover:border-cyan-400/50"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Accessibility className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold">Braille &amp; Voice</p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {settings.brailleMode ? 'Braille Active' : 'Customize UX'}
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  )
}
