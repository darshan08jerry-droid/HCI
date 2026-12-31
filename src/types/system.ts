export type ScreenId = 'home' | 'lift' | 'parking'

export type LiftStatus = 'AVAILABLE' | 'MOVING' | 'ARRIVING' | 'DOOR OPEN' | 'EMERGENCY' | 'OVERLOAD'
export type LiftDirection = 'UP' | 'DOWN' | 'IDLE'

export type ParkingStatus =
  | 'IDLE'
  | 'STORING'
  | 'RETRIEVING'
  | 'OBSTRUCTION'
  | 'EMERGENCY_STOP'
  | 'COMPLETE'

export type CarBodyType = 'sedan' | 'suv' | 'coupe'

export interface ParkingSlot {
  id: string
  level: number // 1..4 (vertical rack level)
  column: number // 0..1 (left or right bay)
  occupied: boolean
  plate: string | null
  model: string | null
  color: string
  bodyType: CarBodyType
  parkedAt: string | null
  evCharging?: boolean
}

export interface NotificationItem {
  id: string
  title: string
  detail: string
  time: string
  kind: 'info' | 'success' | 'warning' | 'alert'
  read: boolean
}

export interface AccessibilitySettings {
  seniorMode: boolean // larger buttons & text
  wheelchairMode: boolean // extended door hold, low-panel comfort
  brailleMode: boolean // raised Braille tactile overlays
  highContrast: boolean // WCAG AAA contrast palette
  voiceGuidance: boolean // spoken status cues
  assistedDropOff: boolean // gentle deceleration & chime
}

export interface BuildingMetrics {
  powerKw: number
  temperatureC: number
  activeLifts: number
  totalLifts: number
  avgWaitSec: number
  occupancyPct: number
  airQuality: string
}

export const FLOOR_LIST: number[] = [
  -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
]

export function formatFloor(floor: number): string {
  if (floor < 0) return `B${Math.abs(floor)}`
  if (floor === 0) return 'G'
  return `${floor}`
}

export function formatFloorLabel(floor: number): string {
  if (floor === -2) return 'B2 · Sub-Vault'
  if (floor === -1) return 'B1 · Stack Bay'
  if (floor === 0) return 'G · Grand Lobby'
  if (floor === 1) return '1 · Mezzanine'
  if (floor === 5) return '5 · Innovation Hub'
  if (floor === 10) return '10 · Sky Atrium'
  if (floor === 15) return '15 · Executive'
  if (floor === 20) return '20 · Sky Terrace'
  return `Floor ${floor}`
}
