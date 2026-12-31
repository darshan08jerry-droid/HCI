import React from 'react'
import { CarBodyType } from '../../types/system'

interface RealisticCarProps {
  color?: string
  bodyType?: CarBodyType
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
  highlight?: boolean
  evCharging?: boolean
}

/**
 * Procedural futuristic EV sculpture with metallic paint, tinted canopy,
 * full-width LED headlight/taillight bars, alloy wheels, and optional highlight aura.
 */
export const RealisticCar: React.FC<RealisticCarProps> = ({
  color = '#cbd5e1',
  bodyType = 'sedan',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  highlight = false,
  evCharging = false,
}) => {
  const isSuv = bodyType === 'suv'
  const isCoupe = bodyType === 'coupe'

  const bodyLen = isSuv ? 1.72 : isCoupe ? 1.66 : 1.7
  const bodyHeight = isSuv ? 0.34 : isCoupe ? 0.25 : 0.28
  const bodyWidth = isSuv ? 0.8 : 0.76
  const cabinLen = isSuv ? 1.12 : isCoupe ? 0.76 : 0.92
  const cabinHeight = isSuv ? 0.27 : isCoupe ? 0.2 : 0.22
  const cabinOffsetZ = isSuv ? -0.06 : isCoupe ? -0.14 : -0.04
  const wheelY = 0.14
  const wheelX = bodyWidth / 2 - 0.02
  const wheelZFront = bodyLen / 2 - 0.34
  const wheelZBack = -bodyLen / 2 + 0.34

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Undercarriage shadow pad */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[bodyWidth + 0.18, bodyLen + 0.18]} />
        <meshBasicMaterial
          color={highlight ? '#22d3ee' : '#020617'}
          transparent
          opacity={highlight ? 0.4 : 0.55}
        />
      </mesh>

      {/* Main lower chassis skirt */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[bodyWidth + 0.02, 0.09, bodyLen - 0.04]} />
        <meshStandardMaterial color="#0b1220" metalness={0.5} roughness={0.45} />
      </mesh>

      {/* Sculpted painted body */}
      <mesh position={[0, 0.22 + bodyHeight / 2 - 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[bodyWidth, bodyHeight, bodyLen]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.68}
          roughness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.08}
          emissive={highlight ? '#0ea5e9' : '#000000'}
          emissiveIntensity={highlight ? 0.18 : 0}
        />
      </mesh>

      {/* Sloped hood accent */}
      <mesh position={[0, 0.22 + bodyHeight - 0.02, bodyLen / 2 - 0.28]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[bodyWidth - 0.04, 0.07, 0.56]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.72}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.06}
        />
      </mesh>

      {/* Glass Canopy / Cabin */}
      <mesh
        position={[0, 0.2 + bodyHeight + cabinHeight / 2 - 0.04, cabinOffsetZ]}
        castShadow
      >
        <boxGeometry args={[bodyWidth - 0.12, cabinHeight, cabinLen]} />
        <meshPhysicalMaterial
          color="#0a1628"
          metalness={0.2}
          roughness={0.06}
          transmission={0.25}
          reflectivity={0.95}
          clearcoat={1}
        />
      </mesh>

      {/* Roof panel */}
      <mesh
        position={[0, 0.2 + bodyHeight + cabinHeight - 0.02, cabinOffsetZ]}
        castShadow
      >
        <boxGeometry args={[bodyWidth - 0.16, 0.035, cabinLen - 0.12]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.75}
          roughness={0.18}
          clearcoat={1}
        />
      </mesh>

      {/* Windshield front bevel */}
      <mesh
        position={[0, 0.2 + bodyHeight + cabinHeight / 2 - 0.04, cabinOffsetZ + cabinLen / 2 + 0.06]}
        rotation={[-0.62, 0, 0]}
      >
        <boxGeometry args={[bodyWidth - 0.14, cabinHeight + 0.06, 0.06]} />
        <meshPhysicalMaterial color="#0f2340" metalness={0.35} roughness={0.05} clearcoat={1} />
      </mesh>

      {/* Rear glass bevel */}
      <mesh
        position={[0, 0.2 + bodyHeight + cabinHeight / 2 - 0.04, cabinOffsetZ - cabinLen / 2 - 0.06]}
        rotation={[isSuv ? 0.3 : 0.65, 0, 0]}
      >
        <boxGeometry args={[bodyWidth - 0.14, cabinHeight + 0.04, 0.06]} />
        <meshPhysicalMaterial color="#0f2340" metalness={0.35} roughness={0.05} clearcoat={1} />
      </mesh>

      {/* Full-width glowing LED headlight bar */}
      <mesh position={[0, 0.3, bodyLen / 2 + 0.008]}>
        <boxGeometry args={[bodyWidth - 0.1, 0.038, 0.02]} />
        <meshStandardMaterial
          color="#e0f2fe"
          emissive={highlight ? '#22d3ee' : '#bae6fd'}
          emissiveIntensity={highlight ? 2.8 : 1.9}
          toneMapped={false}
        />
      </mesh>

      {/* Full-width crimson LED taillight bar */}
      <mesh position={[0, 0.32, -bodyLen / 2 - 0.008]}>
        <boxGeometry args={[bodyWidth - 0.08, 0.036, 0.02]} />
        <meshStandardMaterial
          color="#fecaca"
          emissive="#ef4444"
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>

      {/* Side wing mirrors */}
      <mesh position={[bodyWidth / 2 + 0.04, 0.2 + bodyHeight + 0.02, 0.22]}>
        <boxGeometry args={[0.08, 0.04, 0.06]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh position={[-bodyWidth / 2 - 0.04, 0.2 + bodyHeight + 0.02, 0.22]}>
        <boxGeometry args={[0.08, 0.04, 0.06]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Four realistic wheels with metallic alloy hubs */}
      {[
        [wheelX, wheelY, wheelZFront],
        [-wheelX, wheelY, wheelZFront],
        [wheelX, wheelY, wheelZBack],
        [-wheelX, wheelY, wheelZBack],
      ].map(([wx, wy, wz], idx) => (
        <group key={idx} position={[wx, wy, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.145, 0.145, 0.11, 20]} />
            <meshStandardMaterial color="#0f172a" roughness={0.85} metalness={0.15} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[wx > 0 ? 0.056 : -0.056, 0, 0]}>
            <cylinderGeometry args={[0.092, 0.092, 0.015, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.95} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[wx > 0 ? 0.06 : -0.06, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.02, 12]} />
            <meshStandardMaterial
              color={evCharging ? '#22d3ee' : '#38bdf8'}
              emissive={evCharging ? '#22d3ee' : '#0284c7'}
              emissiveIntensity={1.2}
            />
          </mesh>
        </group>
      ))}

      {/* Subtle EV charging beacon pulse on roof edge */}
      {evCharging && (
        <mesh position={[bodyWidth / 2 - 0.01, 0.34, -0.35]}>
          <boxGeometry args={[0.025, 0.025, 0.14]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Selection halo ring */}
      {highlight && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 1.0, 48]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} />
        </mesh>
      )}
    </group>
  )
}
