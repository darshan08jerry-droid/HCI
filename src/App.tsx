import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Accessibility,
  ArrowUpDown,
  Bell,
  Car,
  Home,
  Maximize2,
  Mic,
  Moon,
  Smartphone,
  Sun,
  User,
} from 'lucide-react'
import {
  AccessibilitySettings,
  CarBodyType,
  LiftDirection,
  LiftStatus,
  NotificationItem,
  ParkingSlot,
  ParkingStatus,
  ScreenId,
  formatFloor,
} from './types/system'
import { BUILDING_METRICS, INITIAL_NOTIFICATIONS, INITIAL_PARKING_SLOTS } from './data/mockData'
import { parseVoiceCommand, speak } from './utils/voice'
import { HomeDashboard } from './components/screens/HomeDashboard'
import { SmartLiftScreen } from './components/screens/SmartLiftScreen'
import { StackParkingScreen } from './components/screens/StackParkingScreen'
import { VoiceCommandModal } from './components/modals/VoiceCommandModal'
import { AccessibilityDrawer } from './components/modals/AccessibilityDrawer'
import { NotificationsDrawer } from './components/modals/NotificationsDrawer'
import { ProfileModal } from './components/modals/ProfileModal'

export function App() {
  // Navigation & Presentation State
  const [screen, setScreen] = useState<ScreenId>('home')
  const [isDark, setIsDark] = useState(true)
  const [mobilePreview, setMobilePreview] = useState(false)

  // Modals & Drawers
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [a11yOpen, setA11yOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Inclusive Accessibility Settings
  const [settings, setSettings] = useState<AccessibilitySettings>({
    seniorMode: false,
    wheelchairMode: false,
    brailleMode: false,
    highContrast: false,
    voiceGuidance: true,
    assistedDropOff: false,
  })

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS)
  const unreadCount = notifications.filter((n) => !n.read).length

  const pushNotification = useCallback(
    (title: string, detail: string, kind: NotificationItem['kind'] = 'info') => {
      const now = new Date()
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          title,
          detail,
          time: timeStr,
          kind,
          read: false,
        },
        ...prev.slice(0, 14),
      ])
    },
    [],
  )

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev))
    }, 3200)
  }, [])

  // ==========================
  // SMART LIFT STATE & PHYSICS
  // ==========================
  const [visualFloor, setVisualFloor] = useState(0)
  const [currentFloor, setCurrentFloor] = useState(0)
  const [targetFloor, setTargetFloor] = useState(0)
  const [liftDirection, setLiftDirection] = useState<LiftDirection>('IDLE')
  const [liftStatus, setLiftStatus] = useState<LiftStatus>('AVAILABLE')
  const [liftEtaSec, setLiftEtaSec] = useState(0)
  const [doorProgress, setDoorProgress] = useState(0)
  const [loadKg, setLoadKg] = useState(340)
  const maxLoadKg = 1000
  const [priorityMode, setPriorityMode] = useState(false)

  const doorTimerRef = useRef<number | null>(null)
  const liftAnimRef = useRef<number | null>(null)
  const visualFloorRef = useRef(0)
  visualFloorRef.current = visualFloor

  // Apply root theme & contrast classes
  useEffect(() => {
    const html = document.documentElement
    html.classList.toggle('theme-light', !isDark)
    html.classList.toggle('dark', isDark)
    html.classList.toggle('a11y-contrast', settings.highContrast)
    html.classList.toggle('a11y-large', settings.seniorMode)
  }, [isDark, settings.highContrast, settings.seniorMode])

  const openDoors = useCallback(
    (autoClose = true) => {
      if (liftStatus === 'MOVING') return
      setDoorProgress(1)
      setLiftStatus((prev) => (prev === 'EMERGENCY' || prev === 'OVERLOAD' ? prev : 'DOOR OPEN'))
      if (doorTimerRef.current) window.clearTimeout(doorTimerRef.current)
      if (autoClose) {
        const dwellMs = settings.wheelchairMode || settings.assistedDropOff ? 6000 : 3400
        doorTimerRef.current = window.setTimeout(() => {
          setDoorProgress(0)
          setLiftStatus((prev) => (prev === 'DOOR OPEN' ? 'AVAILABLE' : prev))
        }, dwellMs)
      }
    },
    [liftStatus, settings.wheelchairMode, settings.assistedDropOff],
  )

  const closeDoors = useCallback(() => {
    if (doorTimerRef.current) window.clearTimeout(doorTimerRef.current)
    setDoorProgress(0)
    setLiftStatus((prev) => (prev === 'DOOR OPEN' ? 'AVAILABLE' : prev))
  }, [])

  const selectFloor = useCallback(
    (floor: number) => {
      if (liftStatus === 'EMERGENCY') {
        showToast('Reset Emergency SOS before selecting a floor.')
        return
      }
      if (liftStatus === 'OVERLOAD') {
        showToast('Overload active! Reduce cabin load to depart.')
        speak('Cabin overload warning. Please reduce weight before departure.', settings.voiceGuidance)
        return
      }

      if (doorTimerRef.current) window.clearTimeout(doorTimerRef.current)
      setTargetFloor(floor)

      const startFloor = visualFloorRef.current
      if (Math.abs(floor - startFloor) < 0.05) {
        setCurrentFloor(floor)
        openDoors(true)
        speak(`Already on floor ${formatFloor(floor)}. Doors opening.`, settings.voiceGuidance)
        return
      }

      setDoorProgress(0)
      const dir: LiftDirection = floor > startFloor ? 'UP' : 'DOWN'
      setLiftDirection(dir)
      setLiftStatus('MOVING')

      const floorDelta = Math.abs(floor - startFloor)
      const speedFloorsPerSec = priorityMode || settings.assistedDropOff ? 2.1 : 3.0
      const durationMs = Math.max(1200, (floorDelta / speedFloorsPerSec) * 1000)
      const startedAt = performance.now()

      speak(
        `Doors closing. Heading ${dir.toLowerCase()} to floor ${formatFloor(floor)}.`,
        settings.voiceGuidance,
      )

      if (liftAnimRef.current) cancelAnimationFrame(liftAnimRef.current)

      const tick = (now: number) => {
        const elapsed = now - startedAt
        const rawT = Math.min(1, elapsed / durationMs)
        // Smooth easeInOutCubic
        const eased =
          rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2
        const nextVisual = startFloor + (floor - startFloor) * eased
        setVisualFloor(nextVisual)
        setCurrentFloor(Math.round(nextVisual))
        const remainingSec = Math.max(0, Math.ceil(((1 - rawT) * durationMs) / 1000))
        setLiftEtaSec(remainingSec)

        if (rawT > 0.84 && rawT < 1) {
          setLiftStatus('ARRIVING')
        }

        if (rawT < 1) {
          liftAnimRef.current = requestAnimationFrame(tick)
        } else {
          setVisualFloor(floor)
          setCurrentFloor(floor)
          setLiftDirection('IDLE')
          setLiftEtaSec(0)
          setLiftStatus('DOOR OPEN')
          setDoorProgress(1)
          showToast(`Arrived at Floor ${formatFloor(floor)}`)
          speak(
            settings.assistedDropOff
              ? `Arrived gently at floor ${formatFloor(floor)}. Extended boarding time enabled.`
              : `Arrived at floor ${formatFloor(floor)}. Doors opening.`,
            settings.voiceGuidance,
          )
          pushNotification(
            `Lift Arrived · Floor ${formatFloor(floor)}`,
            `Cabin A1 docked smoothly${priorityMode ? ' (Priority Mode)' : ''}.`,
            'success',
          )
          const dwellMs = settings.wheelchairMode || settings.assistedDropOff ? 6200 : 3600
          doorTimerRef.current = window.setTimeout(() => {
            setDoorProgress(0)
            setLiftStatus((prev) => (prev === 'DOOR OPEN' ? 'AVAILABLE' : prev))
          }, dwellMs)
        }
      }

      liftAnimRef.current = requestAnimationFrame(tick)
    },
    [
      liftStatus,
      openDoors,
      priorityMode,
      pushNotification,
      settings.assistedDropOff,
      settings.voiceGuidance,
      settings.wheelchairMode,
      showToast,
    ],
  )

  const triggerEmergency = useCallback(() => {
    if (liftAnimRef.current) cancelAnimationFrame(liftAnimRef.current)
    setLiftDirection('IDLE')
    setLiftStatus('EMERGENCY')
    setDoorProgress(0)
    showToast('Emergency SOS triggered — Security alerted')
    speak('Emergency assistance activated. Security has been notified.', settings.voiceGuidance)
    pushNotification(
      'Lift Emergency SOS',
      'Intercom connected to 24/7 Building Control Room.',
      'alert',
    )
  }, [pushNotification, settings.voiceGuidance, showToast])

  const clearEmergency = useCallback(() => {
    setLiftStatus('AVAILABLE')
    showToast('Emergency SOS reset — Lift ready')
    speak('Emergency status cleared. Lift is back in service.', settings.voiceGuidance)
  }, [settings.voiceGuidance, showToast])

  const toggleOverloadTest = useCallback(() => {
    if (liftStatus === 'OVERLOAD') {
      setLoadKg(340)
      setLiftStatus('AVAILABLE')
      showToast('Cabin load back within safe threshold')
    } else {
      if (liftAnimRef.current) cancelAnimationFrame(liftAnimRef.current)
      setLiftDirection('IDLE')
      setLoadKg(1140)
      setLiftStatus('OVERLOAD')
      showToast('Overload Warning: 1140 / 1000 kg')
      speak('Warning. Cabin overload detected.', settings.voiceGuidance)
      pushNotification(
        'Cabin Overload Warning',
        'Load sensor detected 1,140 kg exceeding 1,000 kg limit.',
        'warning',
      )
    }
  }, [liftStatus, pushNotification, settings.voiceGuidance, showToast])

  // =====================================
  // AUTOMATED STACK PARKING STATE & LOGIC
  // =====================================
  const [slots, setSlots] = useState<ParkingSlot[]>(INITIAL_PARKING_SLOTS)
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>('A1')
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null)
  const [activeOperation, setActiveOperation] = useState<'IDLE' | 'RETRIEVING' | 'STORING'>('IDLE')
  const [parkingProgress, setParkingProgress] = useState(0)
  const [parkingEtaSec, setParkingEtaSec] = useState(0)
  const [parkingStatus, setParkingStatus] = useState<ParkingStatus>('IDLE')
  const [obstructionDetected, setObstructionDetected] = useState(false)
  const [pendingVehicle, setPendingVehicle] = useState<{
    color: string
    bodyType: CarBodyType
    plate: string
    model: string
  } | null>(null)

  const parkAnimRef = useRef<number | null>(null)
  const parkProgressRef = useRef(0)
  parkProgressRef.current = parkingProgress

  const runParkingCycle = useCallback(
    (
      op: 'RETRIEVING' | 'STORING',
      slotId: string,
      startFromProgress: number,
      vehiclePayload?: { color: string; bodyType: CarBodyType; plate: string; model: string },
    ) => {
      const durationMs = 5200
      const startTime = performance.now() - startFromProgress * durationMs

      setActiveOperation(op)
      setActiveSlotId(slotId)
      setParkingStatus(op)

      const tick = (now: number) => {
        const elapsed = now - startTime
        const t = Math.min(1, elapsed / durationMs)
        setParkingProgress(t)
        setParkingEtaSec(Math.max(0, Math.ceil(((1 - t) * durationMs) / 1000)))

        if (t < 1) {
          parkAnimRef.current = requestAnimationFrame(tick)
        } else {
          // Commit slot state mutation on completion
          if (op === 'RETRIEVING') {
            setSlots((prev) =>
              prev.map((s) =>
                s.id === slotId
                  ? { ...s, occupied: false, plate: null, model: null, parkedAt: null, evCharging: false }
                  : s,
              ),
            )
            showToast(`Vehicle from Slot ${slotId} ready at Ground Exit`)
            speak(`Your vehicle from slot ${slotId} has arrived at the ground exit bay.`, settings.voiceGuidance)
            pushNotification(
              `Vehicle Retrieved · Slot ${slotId}`,
              'Delivered safely through LiDAR-verified Ground Exit.',
              'success',
            )
          } else if (op === 'STORING' && vehiclePayload) {
            const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            setSlots((prev) =>
              prev.map((s) =>
                s.id === slotId
                  ? {
                      ...s,
                      occupied: true,
                      plate: vehiclePayload.plate,
                      model: vehiclePayload.model,
                      color: vehiclePayload.color,
                      bodyType: vehiclePayload.bodyType,
                      parkedAt: nowStr,
                      evCharging: true,
                    }
                  : s,
              ),
            )
            setPendingVehicle(null)
            showToast(`Vehicle ${vehiclePayload.plate} stored in Slot ${slotId}`)
            speak(`Vehicle stored securely in automated bay ${slotId}.`, settings.voiceGuidance)
            pushNotification(
              `Vehicle Stored · Slot ${slotId}`,
              `${vehiclePayload.plate} locked in hydraulic bay with EV trickle charge.`,
              'success',
            )
          }

          setActiveOperation('IDLE')
          setActiveSlotId(null)
          setParkingProgress(0)
          setParkingEtaSec(0)
          setParkingStatus('COMPLETE')
          setTimeout(() => {
            setParkingStatus((prev) => (prev === 'COMPLETE' ? 'IDLE' : prev))
          }, 3000)
        }
      }

      if (parkAnimRef.current) cancelAnimationFrame(parkAnimRef.current)
      parkAnimRef.current = requestAnimationFrame(tick)
    },
    [pushNotification, settings.voiceGuidance, showToast],
  )

  const handleRetrieveVehicle = useCallback(
    (slotIdArg?: string) => {
      if (parkingStatus === 'EMERGENCY_STOP' || obstructionDetected) {
        showToast('Clear safety stop or obstruction first.')
        return
      }
      if (activeOperation !== 'IDLE') return
      const slot =
        slots.find((s) => s.id === slotIdArg && s.occupied) ||
        slots.find((s) => s.id === selectedSlotId && s.occupied) ||
        slots.find((s) => s.occupied)
      if (!slot) {
        showToast('No vehicles currently parked.')
        return
      }
      setSelectedSlotId(slot.id)
      speak(`Retrieving vehicle ${slot.plate ?? ''} from slot ${slot.id}.`, settings.voiceGuidance)
      runParkingCycle('RETRIEVING', slot.id, 0)
    },
    [
      activeOperation,
      obstructionDetected,
      parkingStatus,
      runParkingCycle,
      selectedSlotId,
      settings.voiceGuidance,
      showToast,
      slots,
    ],
  )

  const handleParkVehicle = useCallback(
    (plate: string, model: string, color: string, bodyType: CarBodyType) => {
      if (parkingStatus === 'EMERGENCY_STOP' || obstructionDetected) {
        showToast('Clear safety stop or obstruction first.')
        return
      }
      if (activeOperation !== 'IDLE') return
      const targetSlot =
        slots.find((s) => s.id === selectedSlotId && !s.occupied) || slots.find((s) => !s.occupied)
      if (!targetSlot) {
        showToast('Stack parking tower is currently at full capacity.')
        return
      }
      const payload = { plate, model, color, bodyType }
      setPendingVehicle(payload)
      setSelectedSlotId(targetSlot.id)
      speak(`Allocating slot ${targetSlot.id} for vehicle ${plate}.`, settings.voiceGuidance)
      runParkingCycle('STORING', targetSlot.id, 0, payload)
    },
    [
      activeOperation,
      obstructionDetected,
      parkingStatus,
      runParkingCycle,
      selectedSlotId,
      settings.voiceGuidance,
      showToast,
      slots,
    ],
  )

  const handleEmergencyStop = useCallback(() => {
    if (parkAnimRef.current) cancelAnimationFrame(parkAnimRef.current)
    setParkingStatus('EMERGENCY_STOP')
    showToast('Emergency Stop Engaged — Hydraulic valves locked')
    speak('Emergency stop engaged. Stack parking halted.', settings.voiceGuidance)
    pushNotification(
      'Stack Parking E-Stop',
      'Hydraulic platform halted immediately by operator command.',
      'alert',
    )
  }, [pushNotification, settings.voiceGuidance, showToast])

  const handleResumeParking = useCallback(() => {
    if (obstructionDetected) {
      showToast('Clear optical bay obstruction before resuming.')
      return
    }
    if (activeOperation !== 'IDLE' && activeSlotId) {
      runParkingCycle(
        activeOperation,
        activeSlotId,
        parkProgressRef.current,
        pendingVehicle ?? undefined,
      )
    } else {
      setParkingStatus('IDLE')
    }
    showToast('Stack parking system resumed')
  }, [activeOperation, activeSlotId, obstructionDetected, pendingVehicle, runParkingCycle, showToast])

  const handleToggleObstructionTest = useCallback(() => {
    setObstructionDetected((prev) => {
      const next = !prev
      if (next) {
        if (parkAnimRef.current) cancelAnimationFrame(parkAnimRef.current)
        setParkingStatus('OBSTRUCTION')
        showToast('LiDAR sensor tripped: Obstruction detected!')
        speak('Obstruction detected in exit bay. Platform paused.', settings.voiceGuidance)
        pushNotification(
          'Bay Obstruction Alert',
          'LiDAR safety curtain paused platform motion.',
          'warning',
        )
      } else {
        setParkingStatus('IDLE')
        if (activeOperation !== 'IDLE' && activeSlotId) {
          runParkingCycle(
            activeOperation,
            activeSlotId,
            parkProgressRef.current,
            pendingVehicle ?? undefined,
          )
        }
        showToast('Optical safety bay clear')
      }
      return next
    })
  }, [
    activeOperation,
    activeSlotId,
    pendingVehicle,
    pushNotification,
    runParkingCycle,
    settings.voiceGuidance,
    showToast,
  ])

  // Clean up animation frames on unmount
  useEffect(() => {
    return () => {
      if (liftAnimRef.current) cancelAnimationFrame(liftAnimRef.current)
      if (parkAnimRef.current) cancelAnimationFrame(parkAnimRef.current)
      if (doorTimerRef.current) window.clearTimeout(doorTimerRef.current)
    }
  }, [])

  // ==========================
  // VOICE COMMAND DISPATCHER
  // ==========================
  const handleVoiceCommand = useCallback(
    (raw: string) => {
      const parsed = parseVoiceCommand(raw)
      setVoiceFeedback(parsed.summary)
      speak(parsed.summary, settings.voiceGuidance)

      switch (parsed.action) {
        case 'GOTO_FLOOR':
          setScreen('lift')
          if (typeof parsed.floor === 'number') selectFloor(parsed.floor)
          break
        case 'DOOR_OPEN':
          setScreen('lift')
          openDoors(true)
          break
        case 'DOOR_CLOSE':
          setScreen('lift')
          closeDoors()
          break
        case 'EMERGENCY':
          setScreen('lift')
          triggerEmergency()
          break
        case 'STOP_PARKING':
          setScreen('parking')
          handleEmergencyStop()
          break
        case 'RETRIEVE_CAR':
          setScreen('parking')
          handleRetrieveVehicle()
          break
        case 'PARK_CAR':
          setScreen('parking')
          showToast('Enter plate details to auto-park your vehicle.')
          break
        case 'NAV_LIFT':
          setScreen('lift')
          break
        case 'NAV_PARKING':
          setScreen('parking')
          break
        case 'NAV_HOME':
          setScreen('home')
          break
        case 'WHEELCHAIR':
          setSettings((s) => ({ ...s, wheelchairMode: !s.wheelchairMode }))
          break
        case 'SENIOR':
          setSettings((s) => ({ ...s, seniorMode: !s.seniorMode }))
          break
        case 'BRAILLE':
          setSettings((s) => ({ ...s, brailleMode: !s.brailleMode }))
          break
        default:
          break
      }
    },
    [
      closeDoors,
      handleEmergencyStop,
      handleRetrieveVehicle,
      openDoors,
      selectFloor,
      settings.voiceGuidance,
      showToast,
      triggerEmergency,
    ],
  )

  const toggleSetting = useCallback((key: keyof AccessibilitySettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const togglePriority = useCallback(() => {
    setPriorityMode((prev) => {
      const next = !prev
      setSettings((s) => ({
        ...s,
        seniorMode: next ? true : s.seniorMode,
        wheelchairMode: next ? true : s.wheelchairMode,
        assistedDropOff: next ? true : s.assistedDropOff,
      }))
      showToast(next ? 'Priority ADA & Senior mode active' : 'Priority mode deactivated')
      return next
    })
  }, [showToast])

  // ==========================
  // SHARED APP CONTENT SHELL
  // ==========================
  const appContent = (
    <div
      className={`relative flex min-h-screen flex-col ${
        mobilePreview ? 'h-[820px] min-h-0 overflow-hidden' : ''
      }`}
    >
      {/* Subtle Top Smart Status Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-glass-strong)]/90 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-slate-950 shadow-[0_0_20px_-4px_rgba(34,211,238,0.65)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M12 3L4 21h3.5l4.5-10.5L16.5 21H20L12 3z" />
                <path d="M8.5 15h7" />
              </svg>
            </div>
            <div>
              <p className="font-display text-sm leading-none font-bold tracking-wider uppercase">
                AETHER
              </p>
              <p className="text-[10px] tracking-wide text-[var(--text-muted)]">
                Smart Lift &amp; Parking
              </p>
            </div>
          </button>

          {/* Desktop Screen Segmented Switch */}
          {!mobilePreview && (
            <nav className="hidden items-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] p-1 md:flex">
              {[
                { id: 'home' as ScreenId, label: 'Home Hub', icon: <Home className="h-3.5 w-3.5" /> },
                { id: 'lift' as ScreenId, label: 'Smart Lift', icon: <ArrowUpDown className="h-3.5 w-3.5" /> },
                { id: 'parking' as ScreenId, label: 'Stack Parking', icon: <Car className="h-3.5 w-3.5" /> },
              ].map((tab) => {
                const active = screen === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setScreen(tab.id)}
                    className={`relative flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                      active ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="topNavPill"
                        className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 shadow-[0_0_20px_-6px_rgba(34,211,238,0.65)]"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      />
                    )}
                    {tab.icon}
                    {tab.label}
                  </button>
                )
              })}
            </nav>
          )}

          {/* Header Utility Controls */}
          <div className="flex items-center gap-1.5">
            {/* Mobile Frame / Cockpit Toggle (hidden on real narrow mobile screens) */}
            <button
              type="button"
              onClick={() => setMobilePreview((p) => !p)}
              title={mobilePreview ? 'Expand Full Cockpit View' : 'Preview in Mobile Frame'}
              aria-label={mobilePreview ? 'Expand Full View' : 'Preview Mobile Frame'}
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] px-2.5 text-[11px] font-semibold text-[var(--text-secondary)] transition hover:border-cyan-400/50 hover:text-[var(--text-primary)] lg:inline-flex"
            >
              {mobilePreview ? <Maximize2 className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
              <span>{mobilePreview ? 'Expand' : 'Mobile'}</span>
            </button>

            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              aria-label="Open Voice Commands"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/12 text-cyan-400 transition hover:bg-cyan-500/22"
            >
              <Mic className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setA11yOpen(true)}
              aria-label="Accessibility Settings"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] transition hover:border-cyan-400/45 hover:text-[var(--text-primary)]"
            >
              <Accessibility className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Toggle light and dark theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] transition hover:border-cyan-400/45 hover:text-[var(--text-primary)]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Open Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-chip)] text-[var(--text-secondary)] transition hover:border-cyan-400/45 hover:text-[var(--text-primary)]"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-400 ring-2 ring-[var(--bg-primary)]" />
              )}
            </button>

            {!mobilePreview && (
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label="Open User Profile"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-gradient-to-br from-blue-600/30 to-cyan-500/20 text-cyan-300 transition hover:border-cyan-400/60"
              >
                <User className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Scrollable Stage */}
      <main
        className={`mx-auto w-full max-w-7xl flex-1 px-4 pt-4 sm:px-6 ${
          mobilePreview ? 'overflow-y-auto pb-24' : 'pb-24 md:pb-8'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {screen === 'home' && (
              <HomeDashboard
                onNavigate={setScreen}
                onOpenVoice={() => setVoiceOpen(true)}
                onOpenAccessibility={() => setA11yOpen(true)}
                onQuickCallLobby={() => {
                  setScreen('lift')
                  selectFloor(0)
                }}
                onQuickSummonCar={() => {
                  setScreen('parking')
                  handleRetrieveVehicle('A1')
                }}
                onTogglePriority={togglePriority}
                currentFloor={currentFloor}
                liftStatus={liftStatus}
                parkingSlots={slots}
                metrics={BUILDING_METRICS}
                settings={settings}
                mobilePreview={mobilePreview}
              />
            )}

            {screen === 'lift' && (
              <SmartLiftScreen
                currentFloor={currentFloor}
                visualFloor={visualFloor}
                targetFloor={targetFloor}
                direction={liftDirection}
                status={liftStatus}
                etaSec={liftEtaSec}
                doorProgress={doorProgress}
                loadKg={loadKg}
                maxLoadKg={maxLoadKg}
                priorityMode={priorityMode}
                onSelectFloor={selectFloor}
                onOpenDoors={() => openDoors(true)}
                onCloseDoors={closeDoors}
                onTriggerEmergency={triggerEmergency}
                onClearEmergency={clearEmergency}
                onToggleOverloadTest={toggleOverloadTest}
                onTogglePriority={togglePriority}
                onToggleSetting={toggleSetting}
                onOpenVoice={() => setVoiceOpen(true)}
                settings={settings}
                isDark={isDark}
                mobilePreview={mobilePreview}
              />
            )}

            {screen === 'parking' && (
              <StackParkingScreen
                slots={slots}
                selectedSlotId={selectedSlotId}
                activeSlotId={activeSlotId}
                activeOperation={activeOperation}
                progress={parkingProgress}
                etaSec={parkingEtaSec}
                status={parkingStatus}
                obstructionDetected={obstructionDetected}
                pendingVehicle={pendingVehicle}
                onSelectSlot={setSelectedSlotId}
                onRetrieveVehicle={handleRetrieveVehicle}
                onParkVehicle={handleParkVehicle}
                onEmergencyStop={handleEmergencyStop}
                onResumeSystem={handleResumeParking}
                onToggleObstructionTest={handleToggleObstructionTest}
                settings={settings}
                isDark={isDark}
                mobilePreview={mobilePreview}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Floating Mobile Navigation Dock */}
      <nav
        className={`${
          mobilePreview ? 'absolute inset-x-3 bottom-3' : 'fixed inset-x-4 bottom-4 md:hidden'
        } z-30`}
      >
        <div className="glass-strong mx-auto flex max-w-md items-center justify-around rounded-3xl border border-white/15 px-2 py-2 shadow-2xl">
          {[
            { id: 'home' as ScreenId, label: 'Home', icon: <Home className="h-5 w-5" /> },
            { id: 'lift' as ScreenId, label: 'Lift', icon: <ArrowUpDown className="h-5 w-5" /> },
            { id: 'parking' as ScreenId, label: 'Parking', icon: <Car className="h-5 w-5" /> },
          ].map((tab) => {
            const active = screen === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScreen(tab.id)}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-bold transition ${
                  active
                    ? 'bg-gradient-to-r from-blue-600/80 to-cyan-500/80 text-white shadow-lg'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            )
          })}
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-bold text-[var(--text-secondary)]"
          >
            <User className="h-5 w-5" />
            <span>Profile</span>
          </button>
        </div>
      </nav>

      {/* Toast Feedback Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className={`${
              mobilePreview ? 'absolute bottom-20 left-1/2 -translate-x-1/2' : 'fixed bottom-24 left-1/2 -translate-x-1/2 md:bottom-6'
            } z-40 rounded-full border border-cyan-400/50 bg-slate-950/90 px-4 py-2 text-xs font-semibold text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.35)] backdrop-blur-md whitespace-nowrap`}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )

  return (
    <div className="app-ambient-bg cyber-grid min-h-screen w-full transition-colors duration-300">
      {mobilePreview ? (
        <div className="flex min-h-screen flex-col items-center justify-center p-6">
          <div className="phone-frame relative w-[430px] max-w-full">
            {/* Dynamic Island Notch */}
            <div className="pointer-events-none absolute top-4 left-1/2 z-40 h-6 w-28 -translate-x-1/2 rounded-full bg-black shadow-inner" />
            <div className="phone-screen app-ambient-bg">{appContent}</div>
          </div>
          <p className="mt-4 text-xs text-[var(--text-muted)]">
            Interactive Mobile App Preview · Click <strong className="text-cyan-400">Expand</strong> for full widescreen cockpit
          </p>
        </div>
      ) : (
        appContent
      )}

      {/* Global Overlays */}
      <VoiceCommandModal
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        onCommand={handleVoiceCommand}
        lastFeedback={voiceFeedback}
        voiceGuidance={settings.voiceGuidance}
      />

      <AccessibilityDrawer
        open={a11yOpen}
        onClose={() => setA11yOpen(false)}
        settings={settings}
        onChange={setSettings}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      <NotificationsDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        items={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
        }
      />

      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        onNavigate={setScreen}
        onSummonDefaultCar={() => handleRetrieveVehicle('A1')}
        onGoHomeFloor={() => selectFloor(10)}
        settings={settings}
      />
    </div>
  )
}

export default App
