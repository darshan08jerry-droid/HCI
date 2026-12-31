import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertOctagon,
  Car,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import {
  AccessibilitySettings,
  CarBodyType,
  ParkingSlot,
  ParkingStatus,
} from '../../types/system'
import { VEHICLE_MODELS, VEHICLE_PRESET_COLORS } from '../../data/mockData'
import { StackParkingScene } from '../three/StackParkingScene'
import { AlertBanner, StatusBadge } from '../ui/GlassPrimitives'
import { BrailleText } from '../ui/BrailleDot'

interface StackParkingScreenProps {
  slots: ParkingSlot[]
  selectedSlotId: string | null
  activeSlotId: string | null
  activeOperation: 'IDLE' | 'RETRIEVING' | 'STORING'
  progress: number
  etaSec: number
  status: ParkingStatus
  obstructionDetected: boolean
  pendingVehicle: {
    color: string
    bodyType: CarBodyType
    plate: string
  } | null
  onSelectSlot: (slotId: string) => void
  onRetrieveVehicle: (slotId?: string) => void
  onParkVehicle: (plate: string, model: string, color: string, bodyType: CarBodyType) => void
  onEmergencyStop: () => void
  onResumeSystem: () => void
  onToggleObstructionTest: () => void
  settings: AccessibilitySettings
  isDark: boolean
  mobilePreview: boolean
}

export const StackParkingScreen: React.FC<StackParkingScreenProps> = ({
  slots,
  selectedSlotId,
  activeSlotId,
  activeOperation,
  progress,
  etaSec,
  status,
  obstructionDetected,
  pendingVehicle,
  onSelectSlot,
  onRetrieveVehicle,
  onParkVehicle,
  onEmergencyStop,
  onResumeSystem,
  onToggleObstructionTest,
  settings,
  isDark,
  mobilePreview,
}) => {
  const [plateInput, setPlateInput] = useState('')
  const [modelInput, setModelInput] = useState(VEHICLE_MODELS[0])
  const [colorInput, setColorInput] = useState(VEHICLE_PRESET_COLORS[1].value)
  const [bodyTypeInput, setBodyTypeInput] = useState<CarBodyType>('sedan')
  const [modeTab, setModeTab] = useState<'retrieve' | 'entry'>('retrieve')

  const senior = settings.seniorMode
  const selectedSlot = slots.find((s) => s.id === selectedSlotId) ?? null
  const occupiedCount = slots.filter((s) => s.occupied).length
  const availableCount = slots.length - occupiedCount
  const isHalted = status === 'EMERGENCY_STOP' || obstructionDetected

  const statusTone = isHalted
    ? 'rose'
    : activeOperation === 'RETRIEVING'
      ? 'cyan'
      : activeOperation === 'STORING'
        ? 'emerald'
        : 'emerald'

  const statusLabel =
    status === 'EMERGENCY_STOP'
      ? 'Emergency Stop'
      : obstructionDetected
        ? 'Obstruction'
        : activeOperation === 'RETRIEVING'
          ? 'Retrieving'
          : activeOperation === 'STORING'
            ? 'Storing'
            : status === 'COMPLETE'
              ? 'Ready at Exit'
              : 'System Ready'

  const progressPhaseLabel = (() => {
    if (activeOperation === 'RETRIEVING') {
      if (progress < 0.28) return 'Elevating hydraulic carriage to bay...'
      if (progress < 0.48) return 'Extending shuttle & securing vehicle...'
      if (progress < 0.78) return 'Lowering platform to Ground Exit...'
      return 'Delivering vehicle through optical bay...'
    }
    if (activeOperation === 'STORING') {
      if (progress < 0.22) return 'Scanning & receiving vehicle on platform...'
      if (progress < 0.64) return 'Ascending hydraulic stack shaft...'
      if (progress < 0.85) return 'Sliding car into allocated slot...'
      return 'Returning lift carriage to standby...'
    }
    return 'All hydraulic locks & sensors nominal'
  })()

  const handleSmartLookupAndRetrieve = () => {
    if (plateInput.trim()) {
      const match = slots.find(
        (s) =>
          s.occupied &&
          s.plate?.toLowerCase().replace(/[\s-]/g, '') ===
            plateInput.toLowerCase().replace(/[\s-]/g, ''),
      )
      if (match) {
        onSelectSlot(match.id)
        onRetrieveVehicle(match.id)
        return
      }
    }
    if (selectedSlot?.occupied) {
      onRetrieveVehicle(selectedSlot.id)
    } else {
      const firstOccupied = slots.find((s) => s.occupied)
      if (firstOccupied) onRetrieveVehicle(firstOccupied.id)
    }
  }

  const handleParkSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const plate = plateInput.trim().toUpperCase() || `AE-${Math.floor(1000 + Math.random() * 9000)}`
    onParkVehicle(plate, modelInput, colorInput, bodyTypeInput)
    setPlateInput('')
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Safety Alerts */}
      {status === 'EMERGENCY_STOP' && (
        <AlertBanner
          title="Emergency Stop Engaged"
          description="All hydraulic valves locked and carriage motion halted instantly for safety."
          actionLabel="Resume System"
          onAction={onResumeSystem}
        />
      )}
      {obstructionDetected && (
        <AlertBanner
          title="Optical Sensor Obstruction Detected"
          description="LiDAR curtain tripped at Ground Entry Bay. Clear the exit path to resume motion."
          actionLabel="Clear Sensor"
          onAction={onToggleObstructionTest}
        />
      )}

      <div
        className={`grid gap-4 ${
          mobilePreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
        }`}
      >
        {/* LEFT / TOP: 3D MECHANICAL STACK PARKING STAGE */}
        <div
          className={`glass-card relative overflow-hidden rounded-3xl ${
            mobilePreview ? 'h-[360px]' : 'h-[380px] lg:col-span-7 lg:h-[680px]'
          }`}
        >
          <StackParkingScene
            slots={slots}
            selectedSlotId={selectedSlotId}
            activeSlotId={activeSlotId}
            activeOperation={activeOperation}
            progress={progress}
            status={status}
            obstructionDetected={obstructionDetected}
            pendingVehicle={pendingVehicle}
            onSelectSlot={onSelectSlot}
            isDark={isDark}
          />

          {/* Top Floating HUD */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4">
            <div className="glass-strong rounded-2xl px-3.5 py-2">
              <p className="text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                Automated Tower Capacity
              </p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="font-display text-2xl font-bold text-emerald-300">
                  {availableCount}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  available · {occupiedCount} occupied
                </span>
              </div>
            </div>

            <StatusBadge
              label={statusLabel}
              tone={statusTone}
              pulse={activeOperation !== 'IDLE' || isHalted}
            />
          </div>

          {/* Bottom Live Operation Progress Overlay */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
            <div className="glass-strong rounded-2xl p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                  {isHalted ? (
                    <ShieldAlert className="h-4 w-4 text-rose-400" />
                  ) : activeOperation !== 'IDLE' ? (
                    <ScanLine className="h-4 w-4 text-cyan-400" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  )}
                  <span className="truncate">{progressPhaseLabel}</span>
                </span>
                <span className="font-mono-tech shrink-0 text-[11px] font-bold text-cyan-300">
                  {activeOperation !== 'IDLE'
                    ? `${Math.round(progress * 100)}% · ${etaSec}s`
                    : 'ETA ~18s'}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800/80">
                <motion.div
                  className={`h-full rounded-full ${
                    isHalted
                      ? 'bg-rose-500'
                      : activeOperation === 'STORING'
                        ? 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                        : 'bg-gradient-to-r from-blue-500 to-cyan-300'
                  }`}
                  animate={{ width: activeOperation === 'IDLE' ? '100%' : `${progress * 100}%` }}
                  transition={{ duration: 0.12 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT / BOTTOM: PARKING MANAGEMENT CONSOLE */}
        <div className={`flex flex-col gap-3.5 ${mobilePreview ? '' : 'lg:col-span-5'}`}>
          {/* Mode Switch: Exit / Retrieve vs Entry / Store */}
          <div className="glass-panel rounded-3xl p-4">
            <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--bg-chip)] p-1">
              <button
                type="button"
                onClick={() => setModeTab('retrieve')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                  modeTab === 'retrieve'
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <LogOut className="h-3.5 w-3.5" />
                Retrieve Vehicle
              </button>
              <button
                type="button"
                onClick={() => setModeTab('entry')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                  modeTab === 'entry'
                    ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-md'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Park New Car
              </button>
            </div>

            {modeTab === 'retrieve' ? (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                    Vehicle Registration Number
                  </label>
                  <input
                    type="text"
                    value={plateInput}
                    onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                    placeholder={selectedSlot?.plate ?? 'e.g. EV-2049-X'}
                    className="font-mono-tech w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-cyan-400/60"
                  />
                </div>

                {selectedSlot && (
                  <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-3.5 py-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech rounded-md bg-cyan-500/20 px-1.5 py-0.5 text-xs font-bold text-cyan-300">
                          Slot {selectedSlot.id}
                        </span>
                        <span className="text-xs font-bold">
                          {selectedSlot.occupied ? selectedSlot.model : 'Available Bay'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                        {selectedSlot.occupied
                          ? `${selectedSlot.plate} · Parked ${selectedSlot.parkedAt}`
                          : `Level ${selectedSlot.level} · Ready for auto-allocation`}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="flex items-center gap-1 font-mono-tech text-xs font-bold text-cyan-300">
                        <Clock className="h-3 w-3" /> ~{10 + selectedSlot.level * 3}s
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">ETA</span>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={activeOperation !== 'IDLE' || isHalted || occupiedCount === 0}
                  onClick={handleSmartLookupAndRetrieve}
                  className={`flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-400 font-bold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.65)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-45 ${
                    senior ? 'py-4 text-sm' : 'py-3 text-xs'
                  }`}
                >
                  <Car className="h-4 w-4" />
                  Smart Retrieve Vehicle
                  {settings.brailleMode && <BrailleText text="RV" />}
                </button>
              </div>
            ) : (
              <form onSubmit={handleParkSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                      Plate Number
                    </label>
                    <input
                      type="text"
                      value={plateInput}
                      onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                      placeholder="EV-9910-Z"
                      className="font-mono-tech w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                      Vehicle Model
                    </label>
                    <select
                      value={modelInput}
                      onChange={(e) => setModelInput(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)]"
                    >
                      {VEHICLE_MODELS.map((m) => (
                        <option key={m} value={m} className="bg-slate-900 text-white">
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {VEHICLE_PRESET_COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setColorInput(c.value)}
                        aria-label={c.name}
                        title={c.name}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          colorInput === c.value ? 'scale-110 border-cyan-300' : 'border-white/20'
                        }`}
                        style={{ backgroundColor: c.value }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-1">
                    {(['sedan', 'suv', 'coupe'] as CarBodyType[]).map((bt) => (
                      <button
                        key={bt}
                        type="button"
                        onClick={() => setBodyTypeInput(bt)}
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${
                          bodyTypeInput === bt
                            ? 'bg-cyan-400 text-slate-950'
                            : 'bg-[var(--bg-chip)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {bt}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={activeOperation !== 'IDLE' || isHalted || availableCount === 0}
                  className={`flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-400 font-bold text-slate-950 shadow-lg transition hover:brightness-110 active:scale-[0.98] disabled:opacity-45 ${
                    senior ? 'py-4 text-sm' : 'py-3 text-xs'
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  {availableCount === 0 ? 'Stack Tower Full' : 'Auto-Allocate & Park Vehicle'}
                </button>
              </form>
            )}
          </div>

          {/* Slot Allocation Matrix */}
          <div className="glass-panel rounded-3xl p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider uppercase text-[var(--text-muted)]">
                Vertical Stack Slot Map
              </h3>
              <div className="flex items-center gap-3 text-[10px] text-[var(--text-secondary)]">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> Free
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-blue-400" /> Occupied
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[...slots]
                .sort((a, b) => b.level - a.level || a.column - b.column)
                .map((slot) => {
                  const selected = selectedSlotId === slot.id
                  const active = activeSlotId === slot.id
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => onSelectSlot(slot.id)}
                      className={`flex items-center justify-between rounded-2xl border p-2.5 text-left transition active:scale-[0.98] ${
                        active
                          ? 'border-cyan-300 bg-cyan-500/25 shadow-[0_0_20px_-6px_rgba(34,211,238,0.6)]'
                          : selected
                            ? 'border-cyan-400/70 bg-cyan-500/15'
                            : slot.occupied
                              ? 'border-blue-500/25 bg-[var(--bg-chip)] hover:border-blue-400/50'
                              : 'border-emerald-500/30 bg-emerald-500/8 hover:border-emerald-400/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono-tech text-xs font-bold">{slot.id}</span>
                          {settings.brailleMode && <BrailleText text={slot.id} active={selected} />}
                          {slot.evCharging && <Zap className="h-3 w-3 text-emerald-400" />}
                        </div>
                        <p className="mt-0.5 truncate font-mono-tech text-[10px] text-[var(--text-secondary)]">
                          {slot.occupied ? slot.plate : 'Available'}
                        </p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                          slot.occupied
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {slot.occupied ? (
                          <Car className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </button>
                  )
                })}
            </div>
          </div>

          {/* Safety Sensors & Emergency Stop */}
          <div className="glass-panel rounded-3xl p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onToggleObstructionTest}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 font-semibold transition active:scale-95 ${
                  senior ? 'py-3.5 text-sm' : 'py-2.5 text-xs'
                } ${
                  obstructionDetected
                    ? 'border-amber-300 bg-amber-500/25 text-amber-200'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] hover:border-amber-400/50 hover:text-[var(--text-primary)]'
                }`}
              >
                <ScanLine className="h-4 w-4" />
                {obstructionDetected ? 'Clear Sensor' : 'Sensor Check'}
              </button>

              <button
                type="button"
                onClick={status === 'EMERGENCY_STOP' ? onResumeSystem : onEmergencyStop}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 font-bold transition active:scale-95 ${
                  senior ? 'py-3.5 text-sm' : 'py-2.5 text-xs'
                } ${
                  status === 'EMERGENCY_STOP'
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                    : 'border-rose-500/55 bg-rose-500/20 text-rose-200 shadow-[0_0_20px_-8px_rgba(239,68,68,0.6)] hover:bg-rose-500/35'
                }`}
              >
                {status === 'EMERGENCY_STOP' ? (
                  <>
                    <RotateCcw className="h-4 w-4" />
                    Resume
                  </>
                ) : (
                  <>
                    <AlertOctagon className="h-4 w-4" />
                    E-Stop
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
