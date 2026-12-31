import React, { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { RealisticCar } from './RealisticCar'
import { SceneErrorBoundary } from '../ui/GlassPrimitives'

const MiniLiftModel: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null)
  const carRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (rootRef.current) {
      rootRef.current.rotation.y = Math.sin(t * 0.45) * 0.35 + 0.45
    }
    if (carRef.current) {
      carRef.current.position.y = Math.sin(t * 0.9) * 1.15
    }
  })

  return (
    <group ref={rootRef}>
      {/* Sleek tower wings */}
      {[-1.1, 1.1].map((x) => (
        <mesh key={x} position={[x, 0, -0.35]}>
          <boxGeometry args={[0.9, 3.8, 0.9]} />
          <meshPhysicalMaterial color="#0b162b" metalness={0.65} roughness={0.25} />
        </mesh>
      ))}
      {/* Glass shaft columns */}
      {[
        [-0.58, -0.58],
        [0.58, -0.58],
        [-0.58, 0.58],
        [0.58, 0.58],
      ].map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, 0, cz]}>
          <boxGeometry args={[0.06, 3.9, 0.06]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
      {/* Horizontal glowing slab rings */}
      {[-1.4, -0.7, 0, 0.7, 1.4].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[1.22, 0.025, 1.22]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.65} transparent opacity={0.45} />
        </mesh>
      ))}
      {/* Moving glowing elevator cabin */}
      <group ref={carRef}>
        <mesh>
          <boxGeometry args={[0.92, 0.72, 0.92]} />
          <meshPhysicalMaterial
            color="#0ea5e9"
            transparent
            opacity={0.38}
            metalness={0.4}
            roughness={0.08}
          />
        </mesh>
        <mesh position={[0, 0.37, 0]}>
          <boxGeometry args={[0.98, 0.06, 0.98]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={2.4} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.37, 0]}>
          <boxGeometry args={[0.98, 0.06, 0.98]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={2.0} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

export const MiniLiftPreview: React.FC = () => (
  <SceneErrorBoundary fallbackLabel="Lift 3D">
    <Canvas dpr={[1, 1.5]} camera={{ position: [2.6, 0.9, 4.9], fov: 36 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color="#e0f2fe" />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 4, 3]} scale={[6, 2, 1]} color="#bae6fd" />
      </Environment>
      <MiniLiftModel />
    </Canvas>
  </SceneErrorBoundary>
)

const MiniParkingModel: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null)
  const liftRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (rootRef.current) {
      rootRef.current.rotation.y = Math.sin(t * 0.4) * 0.4 - 0.35
    }
    if (liftRef.current) {
      liftRef.current.position.y = Math.sin(t * 0.85) * 0.85
    }
  })

  return (
    <group ref={rootRef} position={[0, -0.2, 0]}>
      {/* Vertical steel columns */}
      {[-1.9, -0.65, 0.65, 1.9].map((cx) => (
        <mesh key={cx} position={[cx, 0, -0.65]}>
          <boxGeometry args={[0.08, 2.8, 0.08]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
      {/* Platforms & miniature EV cars */}
      {[
        { x: -1.28, y: -0.9, color: '#cbd5e1', type: 'sedan' as const },
        { x: 1.28, y: -0.9, color: '#2563eb', type: 'suv' as const },
        { x: -1.28, y: 0.05, color: '#0ea5e9', type: 'coupe' as const },
        { x: 1.28, y: 0.95, color: '#e2e8f0', type: 'sedan' as const },
      ].map((item, i) => (
        <group key={i} position={[item.x, item.y, 0]}>
          <mesh>
            <boxGeometry args={[1.1, 0.08, 1.35]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.02, 0.68]}>
            <boxGeometry args={[1.0, 0.03, 0.03]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <RealisticCar position={[0, 0.05, 0]} color={item.color} bodyType={item.type} scale={0.58} />
        </group>
      ))}

      {/* Central moving lift tray */}
      <group ref={liftRef}>
        <mesh>
          <boxGeometry args={[1.12, 0.09, 1.35]} />
          <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.02, 0.68]}>
          <boxGeometry args={[1.06, 0.04, 0.04]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={2.5} toneMapped={false} />
        </mesh>
        <RealisticCar position={[0, 0.05, 0]} color="#38bdf8" bodyType="coupe" highlight scale={0.58} />
      </group>
    </group>
  )
}

export const MiniParkingPreview: React.FC = () => (
  <SceneErrorBoundary fallbackLabel="Parking 3D">
    <Canvas dpr={[1, 1.5]} camera={{ position: [3.4, 1.8, 5.2], fov: 36 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.65} />
      <directionalLight position={[5, 6, 5]} intensity={1.8} color="#f0f9ff" />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 4, 3]} scale={[6, 2, 1]} color="#bae6fd" />
      </Environment>
      <MiniParkingModel />
    </Canvas>
  </SceneErrorBoundary>
)
