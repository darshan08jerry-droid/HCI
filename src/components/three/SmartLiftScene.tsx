import React, { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Html, Lightformer, OrbitControls, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { LiftDirection, LiftStatus, formatFloor } from '../../types/system'
import { SceneErrorBoundary } from '../ui/GlassPrimitives'

interface SmartLiftSceneProps {
  visualFloor: number // smoothly interpolated float between -2 and 20
  targetFloor: number
  doorProgress: number // 0 = closed, 1 = open
  direction: LiftDirection
  status: LiftStatus
  wheelchairMode: boolean
  isDark: boolean
}

const FLOOR_MIN = -2
const FLOOR_MAX = 20
const FLOOR_HEIGHT = 0.42
const BASE_Y = -((FLOOR_MAX - FLOOR_MIN) * FLOOR_HEIGHT) / 2

function floorToY(f: number): number {
  return BASE_Y + (f - FLOOR_MIN) * FLOOR_HEIGHT
}

const ElevatorRig: React.FC<SmartLiftSceneProps> = ({
  visualFloor,
  targetFloor,
  doorProgress,
  direction,
  status,
  wheelchairMode,
  isDark,
}) => {
  const cabinGroupRef = useRef<THREE.Group>(null)
  const counterweightRef = useRef<THREE.Group>(null)
  const leftDoorRef = useRef<THREE.Mesh>(null)
  const rightDoorRef = useRef<THREE.Mesh>(null)
  const beaconRef = useRef<THREE.MeshStandardMaterial>(null)
  const cable1Ref = useRef<THREE.Mesh>(null)
  const cable2Ref = useRef<THREE.Mesh>(null)
  const topY = floorToY(FLOOR_MAX) + 1.35

  const floors = useMemo(() => {
    const arr: number[] = []
    for (let f = FLOOR_MIN; f <= FLOOR_MAX; f++) arr.push(f)
    return arr
  }, [])

  const isEmergency = status === 'EMERGENCY'
  const isOverload = status === 'OVERLOAD'
  const accentColor = isEmergency
    ? '#ef4444'
    : isOverload
      ? '#f59e0b'
      : status === 'ARRIVING' || status === 'DOOR OPEN'
        ? '#10b981'
        : '#22d3ee'

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    const targetY = floorToY(visualFloor)
    const cwY = floorToY(FLOOR_MAX - (visualFloor - FLOOR_MIN))

    if (cabinGroupRef.current) {
      cabinGroupRef.current.position.y = THREE.MathUtils.lerp(
        cabinGroupRef.current.position.y,
        targetY,
        0.18,
      )
    }

    if (counterweightRef.current) {
      counterweightRef.current.position.y = THREE.MathUtils.lerp(
        counterweightRef.current.position.y,
        cwY,
        0.18,
      )
    }

    // Dynamic cables stretching from crown pulley to cabin top
    const currentCabinTop = (cabinGroupRef.current?.position.y ?? targetY) + 1.15
    const cableLen = Math.max(0.2, topY - currentCabinTop)
    const cableMidY = currentCabinTop + cableLen / 2
    if (cable1Ref.current) {
      cable1Ref.current.scale.y = cableLen
      cable1Ref.current.position.y = cableMidY
    }
    if (cable2Ref.current) {
      cable2Ref.current.scale.y = cableLen
      cable2Ref.current.position.y = cableMidY
    }

    // Bi-parting glass doors slide outward smoothly
    const openOffset = 0.56 * doorProgress
    if (leftDoorRef.current) {
      leftDoorRef.current.position.x = THREE.MathUtils.lerp(
        leftDoorRef.current.position.x,
        -0.31 - openOffset,
        0.2,
      )
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = THREE.MathUtils.lerp(
        rightDoorRef.current.position.x,
        0.31 + openOffset,
        0.2,
      )
    }

    // Emergency/overload pulse
    if (beaconRef.current) {
      beaconRef.current.emissiveIntensity = isEmergency
        ? 2.2 + Math.sin(t * 10) * 1.4
        : isOverload
          ? 2.0 + Math.sin(t * 7) * 0.9
          : 2.0 + Math.sin(t * 2.5) * 0.35
    }
  })

  // Gently frame the moving cabin vertically in the scene
  const shaftShiftRef = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!shaftShiftRef.current) return
    const desiredShift = -floorToY(visualFloor) * 0.52
    shaftShiftRef.current.position.y = THREE.MathUtils.lerp(
      shaftShiftRef.current.position.y,
      desiredShift,
      0.06,
    )
  })

  const frameColor = isDark ? '#334155' : '#94a3b8'
  const buildingColor = isDark ? '#0b162c' : '#cbd5e1'
  const slabLineColor = isDark ? '#1e293b' : '#94a3b8'

  return (
    <group ref={shaftShiftRef}>
      {/* Ground lobby platform */}
      <mesh position={[0, floorToY(0) - 0.06, 0]} receiveShadow>
        <boxGeometry args={[10, 0.12, 8]} />
        <meshStandardMaterial
          color={isDark ? '#071124' : '#dbe7f5'}
          metalness={0.45}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, floorToY(0) + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.65, 1.85, 64]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.45} />
      </mesh>

      {/* Left & Right futuristic glass office wings */}
      {[-3.25, 3.25].map((xPos, i) => (
        <group key={i} position={[xPos, (floorToY(FLOOR_MAX) + floorToY(FLOOR_MIN)) / 2 + 0.5, -0.5]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[3.4, (FLOOR_MAX - FLOOR_MIN) * FLOOR_HEIGHT + 2.2, 2.2]} />
            <meshPhysicalMaterial
              color={buildingColor}
              metalness={0.55}
              roughness={0.28}
              transparent
              opacity={isDark ? 0.85 : 0.72}
            />
          </mesh>
          {/* Glowing vertical facade ribs */}
          {[-1.2, 0, 1.2].map((rx) => (
            <mesh key={rx} position={[rx, 0, 1.12]}>
              <boxGeometry args={[0.04, (FLOOR_MAX - FLOOR_MIN) * FLOOR_HEIGHT + 2.1, 0.03]} />
              <meshStandardMaterial
                color={isDark ? '#1e3a5f' : '#64748b'}
                emissive={isDark ? '#0ea5e9' : '#38bdf8'}
                emissiveIntensity={0.22}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Floor slab guide lines & key floor labels */}
      {floors.map((f) => {
        const y = floorToY(f)
        const isCurrent = Math.round(visualFloor) === f
        const isTarget = targetFloor === f
        const isMajor = f === -2 || f === -1 || f === 0 || f === 5 || f === 10 || f === 15 || f === 20
        return (
          <group key={f} position={[0, y, 0]}>
            {/* Horizontal building slab strip */}
            <mesh position={[0, 0, -0.6]}>
              <boxGeometry args={[9.9, isMajor ? 0.045 : 0.02, 2.5]} />
              <meshStandardMaterial
                color={isTarget ? accentColor : isCurrent ? '#38bdf8' : slabLineColor}
                emissive={isTarget ? accentColor : isCurrent ? '#0284c7' : '#000000'}
                emissiveIntensity={isTarget ? 1.8 : isCurrent ? 1.1 : 0}
                toneMapped={false}
              />
            </mesh>

            {/* Shaft front-side floor ring highlight for target floor */}
            {(isTarget || isCurrent) && (
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[2.05, 0.03, 1.9]} />
                <meshStandardMaterial
                  color={isTarget ? accentColor : '#38bdf8'}
                  emissive={isTarget ? accentColor : '#0284c7'}
                  emissiveIntensity={isTarget ? 2.2 : 0.9}
                  transparent
                  opacity={0.45}
                  toneMapped={false}
                />
              </mesh>
            )}

            {/* Minimal glowing floor label markers on major floors */}
            {(isMajor || isTarget || isCurrent) && (
              <Html
                position={[-1.45, 0.06, 0.95]}
                center
                distanceFactor={11}
                style={{ pointerEvents: 'none' }}
              >
                <div
                  className={`rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider backdrop-blur-sm transition ${
                    isTarget
                      ? 'border-cyan-400/80 bg-cyan-500/30 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.5)]'
                      : isCurrent
                        ? 'border-sky-400/60 bg-sky-500/20 text-white'
                        : 'border-white/15 bg-slate-950/65 text-slate-300'
                  }`}
                >
                  {formatFloor(f)}
                </div>
              </Html>
            )}
          </group>
        )
      })}

      {/* Transparent glass elevator shaft enclosure */}
      <mesh position={[0, (floorToY(FLOOR_MAX) + floorToY(FLOOR_MIN)) / 2 + 0.5, 0]}>
        <boxGeometry args={[1.95, (FLOOR_MAX - FLOOR_MIN) * FLOOR_HEIGHT + 2.2, 1.75]} />
        <meshPhysicalMaterial
          color={isDark ? '#0ea5e9' : '#bae6fd'}
          transparent
          opacity={isDark ? 0.08 : 0.14}
          roughness={0.05}
          metalness={0.1}
          depthWrite={false}
        />
      </mesh>

      {/* Four vertical metallic structural shaft columns */}
      {[
        [-0.98, -0.88],
        [0.98, -0.88],
        [-0.98, 0.88],
        [0.98, 0.88],
      ].map(([cx, cz], idx) => (
        <mesh
          key={idx}
          position={[cx, (floorToY(FLOOR_MAX) + floorToY(FLOOR_MIN)) / 2 + 0.5, cz]}
        >
          <boxGeometry args={[0.1, (FLOOR_MAX - FLOOR_MIN) * FLOOR_HEIGHT + 2.4, 0.1]} />
          <meshStandardMaterial color={frameColor} metalness={0.85} roughness={0.22} />
        </mesh>
      ))}

      {/* Inner chrome guide rails */}
      {[-0.82, 0.82].map((rx, idx) => (
        <mesh
          key={idx}
          position={[rx, (floorToY(FLOOR_MAX) + floorToY(FLOOR_MIN)) / 2 + 0.5, -0.15]}
        >
          <boxGeometry args={[0.045, (FLOOR_MAX - FLOOR_MIN) * FLOOR_HEIGHT + 2.1, 0.08]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
        </mesh>
      ))}

      {/* Crown machine room dome / pulley assembly */}
      <group position={[0, topY + 0.25, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2.3, 0.5, 2.1]} />
          <meshStandardMaterial color={isDark ? '#0f172a' : '#475569'} metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <boxGeometry args={[2.0, 0.06, 1.8]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Dynamic suspension cables */}
      <mesh ref={cable1Ref} position={[-0.22, 0, -0.15]}>
        <cylinderGeometry args={[0.015, 0.015, 1, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh ref={cable2Ref} position={[0.22, 0, -0.15]}>
        <cylinderGeometry args={[0.015, 0.015, 1, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Animated Counterweight moving in opposite direction */}
      <group ref={counterweightRef} position={[0, floorToY(10), -0.66]}>
        <mesh>
          <boxGeometry args={[0.9, 1.1, 0.14]} />
          <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[0.7, 0.08, 0.02]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.4} />
        </mesh>
      </group>

      {/* ===== THE PANORAMIC SMART ELEVATOR CABIN ===== */}
      <group ref={cabinGroupRef} position={[0, floorToY(visualFloor), 0]}>
        {/* Cabin floor deck */}
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 0.12, 1.32]} />
          <meshStandardMaterial color="#1e293b" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Illuminated interior marble floor pad */}
        <mesh position={[0, 0.125, 0]}>
          <boxGeometry args={[1.34, 0.02, 1.18]} />
          <meshStandardMaterial
            color={wheelchairMode ? '#0ea5e9' : '#e2e8f0'}
            metalness={0.35}
            roughness={0.2}
            emissive={wheelchairMode ? '#0284c7' : '#38bdf8'}
            emissiveIntensity={wheelchairMode ? 0.55 : 0.12}
          />
        </mesh>

        {/* Wheelchair accessible ramp lip indicator */}
        {wheelchairMode && (
          <mesh position={[0, 0.04, 0.78]} rotation={[0.18, 0, 0]}>
            <boxGeometry args={[1.24, 0.03, 0.34]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#22d3ee"
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Back brushed metallic wall + glowing vertical mirror panel */}
        <mesh position={[0, 0.68, -0.62]} castShadow>
          <boxGeometry args={[1.44, 1.12, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.68, -0.57]}>
          <boxGeometry args={[0.92, 0.88, 0.02]} />
          <meshPhysicalMaterial color="#1e3a5f" metalness={0.9} roughness={0.08} clearcoat={1} />
        </mesh>

        {/* Interior handrail */}
        <mesh position={[0, 0.48, -0.49]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 1.15, 12]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.12} />
        </mesh>

        {/* Interior touch COP panel */}
        <mesh position={[0.56, 0.66, -0.55]}>
          <boxGeometry args={[0.16, 0.44, 0.02]} />
          <meshStandardMaterial color="#020617" emissive="#22d3ee" emissiveIntensity={0.65} />
        </mesh>

        {/* Side panoramic glass walls */}
        <mesh position={[-0.7, 0.68, 0]}>
          <boxGeometry args={[0.04, 1.12, 1.2]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.28}
            roughness={0.05}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0.7, 0.68, 0]}>
          <boxGeometry args={[0.04, 1.12, 1.2]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.28}
            roughness={0.05}
            metalness={0.2}
          />
        </mesh>

        {/* Sliding Bi-Parting Front Glass Doors */}
        <mesh ref={leftDoorRef} position={[-0.31, 0.66, 0.63]}>
          <boxGeometry args={[0.6, 1.08, 0.045]} />
          <meshPhysicalMaterial
            color={isDark ? '#7dd3fc' : '#0284c7'}
            transparent
            opacity={0.38}
            metalness={0.25}
            roughness={0.08}
          />
        </mesh>
        <mesh ref={rightDoorRef} position={[0.31, 0.66, 0.63]}>
          <boxGeometry args={[0.6, 1.08, 0.045]} />
          <meshPhysicalMaterial
            color={isDark ? '#7dd3fc' : '#0284c7'}
            transparent
            opacity={0.38}
            metalness={0.25}
            roughness={0.08}
          />
        </mesh>

        {/* Metallic corner mullions */}
        {[
          [-0.7, -0.62],
          [0.7, -0.62],
          [-0.7, 0.62],
          [0.7, 0.62],
        ].map(([mx, mz], idx) => (
          <mesh key={idx} position={[mx, 0.68, mz]}>
            <boxGeometry args={[0.07, 1.18, 0.07]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}

        {/* Cabin roof dome */}
        <mesh position={[0, 1.28, 0]} castShadow>
          <boxGeometry args={[1.52, 0.14, 1.36]} />
          <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Glowing LED crown strip around roof */}
        <mesh position={[0, 1.28, 0]}>
          <boxGeometry args={[1.56, 0.05, 1.4]} />
          <meshStandardMaterial
            ref={beaconRef}
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>

        {/* Baseboard glowing strip */}
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[1.52, 0.035, 1.36]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {/* Interior warm-cool ceiling glow */}
        <pointLight position={[0, 1.05, 0]} color={isEmergency ? '#ff4444' : '#e0f2fe'} intensity={2.4} distance={4.5} />

        {/* Holographic cabin telemetry tag */}
        <Html position={[1.15, 0.95, 0.45]} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
          <div
            className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[10px] font-bold backdrop-blur-md whitespace-nowrap ${
              isEmergency
                ? 'border-rose-400/70 bg-rose-950/85 text-rose-200'
                : isOverload
                  ? 'border-amber-400/70 bg-amber-950/85 text-amber-200'
                  : 'border-cyan-400/60 bg-slate-950/80 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.28)]'
            }`}
          >
            <span>{formatFloor(Math.round(visualFloor))}</span>
            <span className="text-[9px] opacity-80">
              {direction === 'UP' ? '▲' : direction === 'DOWN' ? '▼' : '●'}
            </span>
          </div>
        </Html>
      </group>
    </group>
  )
}

export const SmartLiftScene: React.FC<SmartLiftSceneProps> = (props) => {
  return (
    <SceneErrorBoundary fallbackLabel="3D Smart Lift Shaft">
      <div className="relative h-full w-full">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [4.2, 1.1, 7.2], fov: 38, near: 0.1, far: 100 }}
          gl={{ antialias: true, alpha: true }}
        >
          <color attach="background" args={[props.isDark ? '#030816' : '#dce8f7']} />
          <fog attach="fog" args={[props.isDark ? '#030816' : '#dce8f7', 12, 28]} />

          <ambientLight intensity={props.isDark ? 0.42 : 0.78} />
          <directionalLight position={[6, 10, 8]} intensity={props.isDark ? 1.8 : 2.1} castShadow color="#e0f2fe" />
          <directionalLight position={[-6, 4, -4]} intensity={0.7} color="#38bdf8" />
          <spotLight position={[0, 12, 6]} angle={0.45} penumbra={0.6} intensity={1.1} color="#22d3ee" />

          <Environment resolution={128}>
            <Lightformer intensity={2} position={[0, 6, 4]} scale={[8, 2, 1]} color="#bae6fd" />
            <Lightformer intensity={1.5} position={[-6, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} color="#38bdf8" />
            <Lightformer intensity={1.2} position={[6, 3, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 4, 1]} color="#ffffff" />
          </Environment>

          <ElevatorRig {...props} />

          <ContactShadows
            position={[0, -4.6, 0]}
            opacity={0.4}
            scale={14}
            blur={2.5}
            far={8}
            color="#020617"
          />

          <OrbitControls
            enablePan={false}
            minDistance={4.8}
            maxDistance={12.5}
            minPolarAngle={Math.PI * 0.25}
            maxPolarAngle={Math.PI * 0.62}
            autoRotate={props.status === 'AVAILABLE'}
            autoRotateSpeed={0.35}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  )
}
