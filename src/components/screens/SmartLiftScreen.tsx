import React from 'react'
import { motion } from 'framer-motion'
import {
  Accessibility,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Clock,
  DoorClosed,
  DoorOpen,
  Eye,
  HeartHandshake,
  Mic,
  PhoneCall,
  Scale,
  Type,
  Users,
} from 'lucide-react'
import {
  AccessibilitySettings,
  FLOOR_LIST,
  LiftDirection,
  LiftStatus,
  formatFloor,
  formatFloorLabel,
} from '../../types/system'
import { SmartLiftScene } from '../three/SmartLiftScene'
import { AlertBanner, StatusBadge } from '../ui/GlassPrimitives'
import { BrailleText } from '../ui/BrailleDot'

interface SmartLiftScreenProps {
  currentFloor: number
  visualFloor: number
  targetFloor: number
  direction: LiftDirection
  status: LiftStatus
  etaSec: number
  doorProgress: number
  loadKg: number
  maxLoadKg: number
  priorityMode: boolean
  onSelectFloor: (floor: number) => void
  onOpenDoors: () => void
  onCloseDoors: () => void
  onTriggerEmergency: () => void
  onClearEmergency: () => void
  onToggleOverloadTest: () => void
  onTogglePriority: () => void
  onToggleSetting: (key: keyof AccessibilitySettings) => void
  onOpenVoice: () => void
  settings: AccessibilitySettings
  isDark: boolean
  mobilePreview: boolean
}

export const SmartLiftScreen: React.FC<SmartLiftScreenProps> = ({
  currentFloor,
  visualFloor,
  targetFloor,
  direction,
  status,
  etaSec,
  doorProgress,
  loadKg,
  maxLoadKg,
  priorityMode,
  onSelectFloor,
  onOpenDoors,
  onCloseDoors,
  onTriggerEmergency,
  onClearEmergency,
  onToggleOverloadTest,
  onTogglePriority,
  onToggleSetting,
  onOpenVoice,
  settings,
  isDark,
  mobilePreview,
}) => {
  const isEmergency = status === 'EMERGENCY'
  const isOverload = status === 'OVERLOAD'
  const senior = settings.seniorMode
  const loadPct = Math.min(100, Math.round((loadKg / maxLoadKg) * 100))

  const statusTone = isEmergency
    ? 'rose'
    : isOverload
      ? 'amber'
      : status === 'ARRIVING' || status === 'DOOR OPEN'
        ? 'emerald'
        : 'cyan'

  // Floor rows ordered top-down visually like a premium modern elevator panel
  const displayFloors = [...FLOOR_LIST].reverse()

  return (
    <div className="space-y-4 pb-6">
      {/* Contextual Alert Banners */}
      {isEmergency && (
        <AlertBanner
          title="Emergency Assistance Activated"
          description="Cabin locked safely. Two-way intercom connected to Building Security & Rescue."
          actionLabel="Reset SOS"
          onAction={onClearEmergency}
        />
      )}
      {isOverload && (
        <AlertBanner
          title="Cabin Overload Warning"
          description={`Load ${loadKg} kg exceeds safe rated capacity (${maxLoadKg} kg). Please reduce weight to depart.`}
          actionLabel="Clear Test"
          onAction={onToggleOverloadTest}
        />
      )}

      <div
        className={`grid gap-4 ${
          mobilePreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* LEFT / TOP: LARGE 3D GLASS ELEVATOR SHAFT */}
        <div
          className={`glass-card relative overflow-hidden rounded-3xl ${
            mobilePreview ? 'h-[360px]' : 'h-[380px] lg:col-span-7 lg:h-[670px]'
          }`}
        >
          <SmartLiftScene
            visualFloor={visualFloor}
            targetFloor={targetFloor}
            doorProgress={doorProgress}
            direction={direction}
            status={status}
            wheelchairMode={settings.wheelchairMode}
            isDark={isDark}
          />

          {/* Floating HUD Header inside 3D Viewport */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
            <div className="glass-strong rounded-2xl px-3.5 py-2.5">
              <p className="text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                Current Floor
              </p>
              <div className="mt-0.5 flex items-center gap-2.5">
                <span className="font-display text-3xl leading-none font-bold text-cyan-300">
                  {formatFloor(currentFloor)}
                </span>
                <div className="flex flex-col">
                  <span
                    className={`flex items-center gap-0.5 text-xs font-bold ${
                      direction === 'UP'
                        ? 'text-emerald-400'
                        : direction === 'DOWN'
                          ? 'text-sky-400'
                          : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {direction === 'UP' && <ArrowUp className="h-3.5 w-3.5" />}
                    {direction === 'DOWN' && <ArrowDown className="h-3.5 w-3.5" />}
                    {direction}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[var(--text-secondary)]">
                    To {formatFloor(targetFloor)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <StatusBadge
                label={status}
                tone={statusTone}
                pulse={status === 'MOVING' || isEmergency || isOverload}
              />
              {priorityMode && (
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-emerald-300 backdrop-blur-md">
                  Priority Active
                </span>
              )}
            </div>
          </div>

          {/* Floating Bottom Telemetry Strip */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 p-4">
            <div className="glass-strong flex items-center gap-3 rounded-2xl px-3.5 py-2 text-xs">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-cyan-400" />
                <span className="text-[var(--text-secondary)]">ETA</span>
                <span className="font-mono-tech font-bold text-[var(--text-primary)]">
                  {status === 'MOVING' || status === 'ARRIVING' ? `${etaSec}s` : 'Ready'}
                </span>
              </div>
              <span className="h-3.5 w-px bg-white/15" />
              <div className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-sky-400" />
                <span className="font-mono-tech font-bold text-[var(--text-primary)]">{loadKg}</span>
                <span className="text-[10px] text-[var(--text-muted)]">/{maxLoadKg} kg</span>
              </div>
            </div>

            <span className="pointer-events-none hidden rounded-full border border-white/15 bg-slate-950/60 px-2.5 py-1 text-[10px] text-slate-300 backdrop-blur-md sm:inline-block">
              Drag to orbit 3D shaft · Scroll to zoom
            </span>
          </div>
        </div>

        {/* RIGHT / BOTTOM: ELEVATOR CONTROL DECK */}
        <div
          className={`flex flex-col gap-3.5 ${
            mobilePreview ? '' : 'lg:col-span-5'
          }`}
        >
          {/* Destination & Load Capacity Summary */}
          <div className="glass-panel rounded-3xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                  Cabin A1 · Destination
                </p>
                <p className="font-display text-base font-bold">{formatFloorLabel(targetFloor)}</p>
              </div>
              <button
                type="button"
                onClick={onOpenVoice}
                className="flex items-center gap-1.5 rounded-2xl border border-cyan-400/45 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500/25"
              >
                <Mic className="h-3.5 w-3.5" />
                Voice
              </button>
            </div>

            {/* Load gauge */}
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                  <Scale className="h-3.5 w-3.5 text-sky-400" />
                  Cabin Load Sensor
                </span>
                <button
                  type="button"
                  onClick={onToggleOverloadTest}
                  className="font-mono-tech text-[10px] font-semibold text-cyan-400 hover:underline"
                >
                  {isOverload ? 'Reset Load' : `Test Overload (${loadPct}%)`}
                </button>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/80">
                <motion.div
                  className={`h-full rounded-full ${
                    isOverload
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                      : loadPct > 75
                        ? 'bg-amber-400'
                        : 'bg-gradient-to-r from-blue-500 to-cyan-400'
                  }`}
                  animate={{ width: `${loadPct}%` }}
                  transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                />
              </div>
            </div>
          </div>

          {/* Floor Selection Matrix (B2 to 20) */}
          <div className="glass-panel rounded-3xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-muted)]">
                Select Floor (B2 – 20)
              </h3>
              {settings.brailleMode && (
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                  <Eye className="h-3 w-3" /> Braille Tactile ON
                </span>
              )}
            </div>

            <div
              className={`grid gap-2 ${
                senior ? 'grid-cols-4' : 'grid-cols-5 sm:grid-cols-6'
              }`}
            >
              {displayFloors.map((floor) => {
                const isCurrent = currentFloor === floor
                const isTarget = targetFloor === floor
                const label = formatFloor(floor)
                return (
                  <button
                    key={floor}
                    type="button"
                    disabled={isEmergency}
                    onClick={() => onSelectFloor(floor)}
                    aria-label={`Floor ${label}`}
                    className={`relative flex flex-col items-center justify-center rounded-2xl border font-display font-bold transition-all active:scale-95 disabled:opacity-45 ${
                      senior ? 'min-h-[60px] text-lg' : 'min-h-[46px] text-sm'
                    } ${
                      isTarget && isCurrent
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200 shadow-[0_0_18px_-4px_rgba(16,185,129,0.65)]'
                        : isTarget
                          ? 'border-cyan-300 bg-gradient-to-br from-blue-600/85 to-cyan-500/80 text-white shadow-[0_0_20px_-4px_rgba(34,211,238,0.65)]'
                          : isCurrent
                            ? 'border-sky-400/60 bg-sky-500/15 text-sky-200'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-primary)] hover:border-cyan-400/50 hover:bg-cyan-500/10'
                    }`}
                  >
                    <span>{label}</span>
                    {settings.brailleMode && (
                      <BrailleText text={label} active={isTarget || isCurrent} className="mt-0.5" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Door Open / Door Close / Emergency Assistance */}
          <div className="glass-panel rounded-3xl p-4">
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={onOpenDoors}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] font-semibold transition hover:border-cyan-400/55 active:scale-95 ${
                  senior ? 'py-4 text-sm' : 'py-3 text-xs'
                }`}
              >
                <DoorOpen className={senior ? 'h-6 w-6 text-cyan-400' : 'h-5 w-5 text-cyan-400'} />
                <span>Open</span>
                {settings.brailleMode && <BrailleText text="OP" />}
              </button>

              <button
                type="button"
                onClick={onCloseDoors}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] font-semibold transition hover:border-cyan-400/55 active:scale-95 ${
                  senior ? 'py-4 text-sm' : 'py-3 text-xs'
                }`}
              >
                <DoorClosed className={senior ? 'h-6 w-6 text-sky-400' : 'h-5 w-5 text-sky-400'} />
                <span>Close</span>
                {settings.brailleMode && <BrailleText text="CL" />}
              </button>

              <button
                type="button"
                onClick={isEmergency ? onClearEmergency : onTriggerEmergency}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border font-bold transition active:scale-95 ${
                  senior ? 'py-4 text-sm' : 'py-3 text-xs'
                } ${
                  isEmergency
                    ? 'border-rose-300 bg-rose-600 text-white shadow-[0_0_24px_rgba(239,68,68,0.7)]'
                    : 'border-rose-500/45 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                }`}
              >
                {isEmergency ? (
                  <AlertTriangle className={senior ? 'h-6 w-6' : 'h-5 w-5'} />
                ) : (
                  <PhoneCall className={senior ? 'h-6 w-6' : 'h-5 w-5'} />
                )}
                <span>{isEmergency ? 'Reset' : 'SOS'}</span>
                {settings.brailleMode && <BrailleText text="SOS" />}
              </button>
            </div>
          </div>

          {/* Inclusive Accessibility Modes Grid */}
          <div className="glass-panel rounded-3xl p-4">
            <h3 className="mb-2.5 text-xs font-bold tracking-wider uppercase text-[var(--text-muted)]">
              Passenger Assistance Modes
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  label: 'Wheelchair',
                  sub: 'Wide hold & ramp',
                  icon: <Accessibility className="h-4 w-4" />,
                  active: settings.wheelchairMode,
                  onClick: () => onToggleSetting('wheelchairMode'),
                },
                {
                  label: 'Senior / Priority',
                  sub: 'Large tactile UI',
                  icon: <Type className="h-4 w-4" />,
                  active: priorityMode || settings.seniorMode,
                  onClick: onTogglePriority,
                },
                {
                  label: 'Assisted Drop-Off',
                  sub: 'Gentle braking',
                  icon: <HeartHandshake className="h-4 w-4" />,
                  active: settings.assistedDropOff,
                  onClick: () => onToggleSetting('assistedDropOff'),
                },
                {
                  label: 'Braille Indicators',
                  sub: 'Raised dot cues',
                  icon: <Eye className="h-4 w-4" />,
                  active: settings.brailleMode,
                  onClick: () => onToggleSetting('brailleMode'),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                    item.active
                      ? 'border-cyan-400/60 bg-cyan-500/18 text-[var(--text-primary)] shadow-[0_0_20px_-8px_rgba(34,211,238,0.5)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] hover:border-cyan-400/40'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      item.active ? 'bg-cyan-400 text-slate-950' : 'bg-slate-500/20 text-[var(--text-secondary)]'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                      {item.label}
                    </p>
                    <p className="truncate text-[10px] text-[var(--text-secondary)]">{item.sub}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
