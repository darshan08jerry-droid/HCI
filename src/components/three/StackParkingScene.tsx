import React, { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { CarBodyType, ParkingSlot, ParkingStatus } from '../../types/system'
import { RealisticCar } from './RealisticCar'
import { SceneErrorBoundary } from '../ui/GlassPrimitives'

interface StackParkingSceneProps {
  slots: ParkingSlot[]
  selectedSlotId: string | null
  activeSlotId: string | null
  activeOperation: 'IDLE' | 'RETRIEVING' | 'STORING'
  progress: number // 0..1 animation progress
  status: ParkingStatus
  obstructionDetected: boolean
  pendingVehicle: {
    color: string
    bodyType: CarBodyType
    plate: string
  } | null
  onSelectSlot: (slotId: string) => void
  isDark: boolean
}

const LEVELS = [1, 2, 3, 4]
const LEVEL_HEIGHT = 1.28
const BAY_X_OFFSET = 2.05 // Column A = -2.05, Column B = +2.05
const GROUND_Y = 0.08

function levelToY(level: number): number {
  return GROUND_Y + (level - 1) * LEVEL_HEIGHT + 0.08
}

/**
 * Computes animated position of the central hydraulic elevator carriage
 * and the moving vehicle during retrieval / storage choreography.
 */
function computeKinematics(
  activeOperation: 'IDLE' | 'RETRIEVING' | 'STORING',
  targetSlot: ParkingSlot | undefined,
  progress: number,
) {
  let liftY = levelToY(1)
  let shuttleX = 0
  let carOnLift = false
  let carPos: [number, number, number] = [0, GROUND_Y + 0.08, 0]

  if (!targetSlot || activeOperation === 'IDLE') {
    return { liftY, shuttleX, carOnLift, carPos }
  }

  const slotY = levelToY(targetSlot.level)
  const slotX = targetSlot.column === 0 ? -BAY_X_OFFSET : BAY_X_OFFSET
  const exitZ = 2.55

  if (activeOperation === 'RETRIEVING') {
    if (progress < 0.28) {
      // Phase 1: Lift rises empty to target floor
      const k = progress / 0.28
      liftY = THREE.MathUtils.lerp(levelToY(1), slotY, THREE.MathUtils.smoothstep(k, 0, 1))
      shuttleX = 0
    } else if (progress < 0.48) {
      // Phase 2: Shuttle extends into bay & grabs car
      const k = (progress - 0.28) / 0.2
      liftY = slotY
      shuttleX = THREE.MathUtils.lerp(0, slotX * 0.65, Math.sin(k * Math.PI))
      carOnLift = k > 0.45
      if (carOnLift) {
        const pull = (k - 0.45) / 0.55
        carPos = [THREE.MathUtils.lerp(slotX, 0, pull), slotY + 0.08, 0]
      }
    } else if (progress < 0.78) {
      // Phase 3: Hydraulic lift lowers car to ground exit level
      const k = (progress - 0.48) / 0.3
      liftY = THREE.MathUtils.lerp(slotY, levelToY(1), THREE.MathUtils.smoothstep(k, 0, 1))
      carOnLift = true
      carPos = [0, liftY + 0.08, 0]
    } else {
      // Phase 4: Car glides out to Ground Exit Zone
      const k = (progress - 0.78) / 0.22
      liftY = levelToY(1)
      carOnLift = true
      carPos = [0, liftY + 0.08, THREE.MathUtils.lerp(0, exitZ, THREE.MathUtils.smoothstep(k, 0, 1))]
    }
  } else if (activeOperation === 'STORING') {
    if (progress < 0.22) {
      // Phase 1: Car enters from ground entry pad onto lift
      const k = progress / 0.22
      liftY = levelToY(1)
      carOnLift = true
      carPos = [0, liftY + 0.08, THREE.MathUtils.lerp(exitZ, 0, THREE.MathUtils.smoothstep(k, 0, 1))]
    } else if (progress < 0.64) {
      // Phase 2: Hydraulic lift elevates car to allocated slot
      const k = (progress - 0.22) / 0.42
      liftY = THREE.MathUtils.lerp(levelToY(1), slotY, THREE.MathUtils.smoothstep(k, 0, 1))
      carOnLift = true
      carPos = [0, liftY + 0.08, 0]
    } else if (progress < 0.85) {
      // Phase 3: Shuttle slides car cleanly into target rack bay
      const k = (progress - 0.64) / 0.21
      liftY = slotY
      shuttleX = THREE.MathUtils.lerp(0, slotX * 0.65, Math.sin(k * Math.PI))
      carOnLift = true
      carPos = [THREE.MathUtils.lerp(0, slotX, THREE.MathUtils.smoothstep(k, 0, 1)), slotY + 0.08, 0]
    } else {
      // Phase 4: Empty lift descends back to ready ground position
      const k = (progress - 0.85) / 0.15
      liftY = THREE.MathUtils.lerp(slotY, levelToY(1), k)
      carOnLift = true
      carPos = [slotX, slotY + 0.08, 0]
    }
  }

  return { liftY, shuttleX, carOnLift, carPos }
}

const StackTowerRig: React.FC<StackParkingSceneProps> = ({
  slots,
  selectedSlotId,
  activeSlotId,
  activeOperation,
  progress,
  status,
  obstructionDetected,
  pendingVehicle,
  onSelectSlot,
  isDark,
}) => {
  const activeSlot = useMemo(
    () => slots.find((s) => s.id === activeSlotId),
    [slots, activeSlotId],
  )

  const { liftY, shuttleX, carOnLift, carPos } = computeKinematics(
    activeOperation,
    activeSlot,
    progress,
  )

  const pistonRef = useRef<THREE.Mesh>(null)
  const laserMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const stopBeaconRef = useRef<THREE.MeshStandardMaterial>(null)

  const isHalted = status === 'EMERGENCY_STOP' || obstructionDetected
  const accentColor = isHalted
    ? '#ef4444'
    : activeOperation === 'RETRIEVING'
      ? '#22d3ee'
      : activeOperation === 'STORING'
        ? '#10b981'
        : '#38bdf8'

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (pistonRef.current) {
      const h = Math.max(0.2, liftY)
      pistonRef.current.scale.y = h
      pistonRef.current.position.y = h / 2
    }
    if (laserMatRef.current) {
      laserMatRef.current.opacity = isHalted ? 0.55 + Math.sin(t * 12) * 0.35 : 0.22 + Math.sin(t * 3) * 0.08
    }
    if (stopBeaconRef.current) {
      stopBeaconRef.current.emissiveIntensity = isHalted ? 2.5 + Math.sin(t * 10) * 1.4 : 1.5
    }
  })

  const steelColor = isDark ? '#334155' : '#64748b'
  const deckColor = isDark ? '#0b162a' : '#dbe7f5'
  const towerHeight = LEVELS.length * LEVEL_HEIGHT + 0.55

  return (
    <group position={[0, -2.0, 0]}>
      {/* Main architectural ground foundation */}
      <mesh position={[0, 0, 0.3]} receiveShadow>
        <boxGeometry args={[8.4, 0.14, 7.2]} />
        <meshStandardMaterial color={deckColor} metalness={0.35} roughness={0.48} />
      </mesh>

      {/* Ground entry / exit guide runway */}
      <group position={[0, 0.08, 2.2]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.6, 0.02, 2.7]} />
          <meshStandardMaterial color={isDark ? '#0f172a' : '#cbd5e1'} metalness={0.4} roughness={0.4} />
        </mesh>
        {/* Glowing directional side strips */}
        {[-0.78, 0.78].map((sx) => (
          <mesh key={sx} position={[sx, 0.02, 0]}>
            <boxGeometry args={[0.045, 0.02, 2.6]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Optical LiDAR safety laser curtain gate */}
        <mesh position={[-0.9, 0.6, 0.85]}>
          <boxGeometry args={[0.08, 1.2, 0.08]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.9, 0.6, 0.85]}>
          <boxGeometry args={[0.08, 1.2, 0.08]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.56, 0.85]}>
          <planeGeometry args={[1.74, 0.88]} />
          <meshBasicMaterial
            ref={laserMatRef}
            color={isHalted ? '#ef4444' : '#22d3ee'}
            transparent
            opacity={0.24}
            side={THREE.DoubleSide}
          />
        </mesh>

        <Html position={[0, 1.32, 0.85]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
          <div
            className={`rounded-md border px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase backdrop-blur-md whitespace-nowrap ${
              isHalted
                ? 'border-rose-400/80 bg-rose-950/90 text-rose-200'
                : 'border-cyan-400/50 bg-slate-950/80 text-cyan-200'
            }`}
          >
            {isHalted
              ? obstructionDetected
                ? 'Obstruction Detected'
                : 'Emergency Stop'
              : 'Exit / Entry Bay'}
          </div>
        </Html>
      </group>

      {/* Main steel structural frame columns */}
      {[-3.05, -1.05, 1.05, 3.05].map((cx) =>
        [-1.08, 1.08].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, towerHeight / 2, cz]} castShadow>
            <boxGeometry args={[0.14, towerHeight, 0.14]} />
            <meshStandardMaterial color={steelColor} metalness={0.85} roughness={0.28} />
          </mesh>
        )),
      )}

      {/* Crown roof truss with smart status lightbar */}
      <mesh position={[0, towerHeight + 0.08, 0]} castShadow>
        <boxGeometry args={[6.4, 0.18, 2.4]} />
        <meshStandardMaterial color={isDark ? '#0f172a' : '#475569'} metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, towerHeight + 0.18, 1.18]}>
        <boxGeometry args={[6.0, 0.06, 0.06]} />
        <meshStandardMaterial
          ref={stopBeaconRef}
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* Central hydraulic telescoping piston shaft */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.24, 0.28, 0.28, 20]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh ref={pistonRef} position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.11, 0.13, 1, 20]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.12} />
      </mesh>

      {/* Central animated elevator lift carriage */}
      <group position={[0, liftY, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.64, 0.11, 2.02]} />
          <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Sliding shuttle tray */}
        <mesh position={[shuttleX, 0.07, 0]}>
          <boxGeometry args={[1.45, 0.045, 1.88]} />
          <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.22} />
        </mesh>
        {/* Glowing lift platform LED perimeter */}
        <mesh position={[0, 0.02, 1.02]}>
          <boxGeometry args={[1.6, 0.04, 0.04]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.02, -1.02]}>
          <boxGeometry args={[1.6, 0.04, 0.04]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Animated moving car during RETRIEVING or STORING */}
      {carOnLift && activeSlot && (
        <RealisticCar
          position={carPos}
          color={
            activeOperation === 'STORING' && pendingVehicle
              ? pendingVehicle.color
              : activeSlot.color
          }
          bodyType={
            activeOperation === 'STORING' && pendingVehicle
              ? pendingVehicle.bodyType
              : activeSlot.bodyType
          }
          highlight
          scale={0.88}
        />
      )}

      {/* Parking Bay Platforms + Stationary Cars + Interactive Slot Badges */}
      {slots.map((slot) => {
        const x = slot.column === 0 ? -BAY_X_OFFSET : BAY_X_OFFSET
        const y = levelToY(slot.level)
        const isSelected = selectedSlotId === slot.id
        const isActive = activeSlotId === slot.id
        const hideStaticCar =
          isActive &&
          ((activeOperation === 'RETRIEVING' && progress >= 0.37) ||
            (activeOperation === 'STORING' && progress < 1))

        const statusLedColor = isActive
          ? accentColor
          : isSelected
            ? '#22d3ee'
            : slot.occupied
              ? '#3b82f6'
              : '#10b981'

        return (
          <group
            key={slot.id}
            position={[x, y, 0]}
            onClick={(e) => {
              e.stopPropagation()
              onSelectSlot(slot.id)
            }}
          >
            {/* Steel slot pallet deck */}
            <mesh receiveShadow castShadow>
              <boxGeometry args={[1.76, 0.1, 2.02]} />
              <meshStandardMaterial
                color={isSelected || isActive ? '#1e3a5f' : isDark ? '#0f172a' : '#cbd5e1'}
                metalness={0.78}
                roughness={0.28}
              />
            </mesh>

            {/* Front LED slot indicator bar */}
            <mesh position={[0, 0.02, 1.02]}>
              <boxGeometry args={[1.64, 0.045, 0.04]} />
              <meshStandardMaterial
                color={statusLedColor}
                emissive={statusLedColor}
                emissiveIntensity={isSelected || isActive ? 2.4 : 1.3}
                toneMapped={false}
              />
            </mesh>

            {/* Empty bay glowing floor outline */}
            {!slot.occupied && !isActive && (
              <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.15, 1.65]} />
                <meshBasicMaterial color="#10b981" transparent opacity={0.14} />
              </mesh>
            )}

            {/* Car model inside occupied slot */}
            {slot.occupied && !hideStaticCar && (
              <RealisticCar
                position={[0, 0.06, 0]}
                color={slot.color}
                bodyType={slot.bodyType}
                highlight={isSelected}
                evCharging={slot.evCharging}
                scale={0.86}
              />
            )}

            {/* Floating clickable slot ID tag */}
            <Html position={[slot.column === 0 ? -0.96 : 0.96, 0.56, 1.08]} center distanceFactor={11}>
              <button
                type="button"
                onClick={() => onSelectSlot(slot.id)}
                className={`cursor-pointer rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider backdrop-blur-md transition ${
                  isSelected || isActive
                    ? 'scale-110 border-cyan-300 bg-cyan-500/35 text-white shadow-[0_0_14px_rgba(34,211,238,0.55)]'
                    : slot.occupied
                      ? 'border-blue-400/50 bg-slate-950/80 text-blue-200 hover:border-cyan-400'
                      : 'border-emerald-400/55 bg-emerald-950/75 text-emerald-200 hover:border-emerald-300'
                }`}
              >
                {slot.id}
              </button>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

export const StackParkingScene: React.FC<StackParkingSceneProps> = (props) => {
  return (
    <SceneErrorBoundary fallbackLabel="3D Automated Stack Parking">
      <div className="relative h-full w-full">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [5.4, 2.8, 8.6], fov: 40, near: 0.1, far: 100 }}
          gl={{ antialias: true, alpha: true }}
        >
          <color attach="background" args={[props.isDark ? '#030816' : '#dce8f7']} />
          <fog attach="fog" args={[props.isDark ? '#030816' : '#dce8f7', 14, 30]} />

          <ambientLight intensity={props.isDark ? 0.45 : 0.8} />
          <directionalLight position={[7, 11, 8]} intensity={props.isDark ? 1.9 : 2.1} castShadow color="#f0f9ff" />
          <directionalLight position={[-6, 5, -4]} intensity={0.8} color="#38bdf8" />
          <spotLight position={[0, 12, 6]} angle={0.5} penumbra={0.6} intensity={1.1} color="#22d3ee" />

          <Environment resolution={128}>
            <Lightformer intensity={2.2} position={[0, 7, 4]} scale={[10, 2, 1]} color="#e0f2fe" />
            <Lightformer intensity={1.4} position={[-6, 3, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} color="#38bdf8" />
            <Lightformer intensity={1.2} position={[6, 3, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 4, 1]} color="#bae6fd" />
          </Environment>

          <StackTowerRig {...props} />

          <ContactShadows
            position={[0, -2.06, 0.3]}
            opacity={0.45}
            scale={14}
            blur={2.4}
            far={7}
            color="#020617"
          />

          <OrbitControls
            enablePan={false}
            minDistance={5.2}
            maxDistance={13.5}
            minPolarAngle={Math.PI * 0.2}
            maxPolarAngle={Math.PI * 0.48}
            autoRotate={props.activeOperation === 'IDLE'}
            autoRotateSpeed={0.3}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  )
}
