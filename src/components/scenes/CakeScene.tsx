import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'

const CANDLE_COLORS = ['#f8e6dd', '#dfbcc6', '#cfc3e2', '#f4d3ba', '#f1e5c8']
const CANDLE_POSITIONS: Array<[number, number]> = [
  [-0.23, 0.28],
  [0.26, 0.25],
  [-0.4, -0.08],
  [0.16, -0.36],
  [0.5, -0.05],
]

function CakeCamera() {
  const { camera, size } = useThree()

  useFrame((state, delta) => {
    const baseZ = size.width < 480 ? 7.1 : 6.3
    camera.position.x = THREE.MathUtils.damp(camera.position.x, state.pointer.x * 0.22, 2, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.92 + state.pointer.y * 0.1, 2, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, baseZ, 1.5, delta)
    camera.lookAt(0, 1.33, 0)
  })

  return null
}

const flamePoints = [
  new THREE.Vector2(0, 0),
  new THREE.Vector2(0.032, 0.004),
  new THREE.Vector2(0.056, 0.032),
  new THREE.Vector2(0.063, 0.08),
  new THREE.Vector2(0.047, 0.138),
  new THREE.Vector2(0.021, 0.194),
  new THREE.Vector2(0, 0.24),
]

function Candle({
  position,
  color,
  lit,
  index,
  reduceMotion,
  onBlow,
}: {
  position: [number, number]
  color: string
  lit: boolean
  index: number
  reduceMotion: boolean
  onBlow?: () => void
}) {
  const flame = useRef<THREE.Group>(null)
  const glow = useRef<THREE.Mesh>(null)
  const auraMaterial = useRef<THREE.MeshBasicMaterial>(null)
  const outerMaterial = useRef<THREE.MeshBasicMaterial>(null)
  const innerMaterial = useRef<THREE.MeshBasicMaterial>(null)
  const emberMaterial = useRef<THREE.MeshBasicMaterial>(null)
  const litAmount = useRef(lit ? 1 : 0)
  const lastLit = useRef(lit)
  const changedAt = useRef(-10)
  const blowProgress = useRef(0)

  const drips = useMemo(
    () =>
      Array.from({ length: 3 }, (_, drop) => {
        const angle = index * 0.9 + drop * 2.2
        const height = 0.012 + ((index + drop) % 3) * 0.007
        return {
          position: [Math.cos(angle) * 0.047, 0.565 - height / 2, Math.sin(angle) * 0.047] as const,
          scale: [0.011, height, 0.011] as const,
        }
      }),
    [index],
  )

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime
    if (lastLit.current !== lit) {
      lastLit.current = lit
      changedAt.current = time
    }

    const delay = lit ? index * 0.02 : index * 0.055
    const target = lit || time - changedAt.current < delay ? 1 : 0
    litAmount.current = reduceMotion
      ? target
      : THREE.MathUtils.damp(litAmount.current, target, 5.4, delta)
    const amount = litAmount.current

    // Handle blow effect
    if (onBlow && !lit) {
      blowProgress.current = THREE.MathUtils.damp(blowProgress.current, 1, 8, delta)
      if (blowProgress.current > 0.5) {
        // Diminish the flame further during blow
        if (flame.current) {
          flame.current.visible = false
        }
      }
    } else if (onBlow && lit) {
      // Reset if relit during blow
      blowProgress.current = 0
    } else {
      blowProgress.current = 0
    }

    if (flame.current) {
      flame.current.visible = amount > 0.012
      if (amount > 0.012) {
        const flicker =
          amount > 0.15
            ? Math.sin(time * 7.4 + index * 1.7) * 0.09 + Math.sin(time * 12.1 + index) * 0.045
            : 0
        flame.current.scale.set(
          amount * (1 + flicker * 0.7),
          amount * (1 + Math.abs(flicker) * 1.5 + Math.sin(time * 3 + index) * 0.045),
          amount * (1 + flicker * 0.7),
        )
        flame.current.position.x = (Math.sin(time * 2.8 + index * 2) * 0.006 * amount) / 1
        flame.current.position.z = (Math.cos(time * 2.2 + index) * 0.004 * amount) / 1
        flame.current.rotation.z = Math.sin(time * 4.1 + index) * 0.085
        flame.current.rotation.x = Math.cos(time * 2.6 + index) * 0.03
      }
    }

    if (glow.current) {
      glow.current.scale.setScalar(1 + Math.sin(time * 5 + index) * 0.09)
    }
    if (outerMaterial.current) outerMaterial.current.opacity = 0.94 * amount
    if (innerMaterial.current) innerMaterial.current.opacity = 0.96 * amount
    if (auraMaterial.current) auraMaterial.current.opacity = 0.15 * amount
    if (emberMaterial.current) emberMaterial.current.opacity = Math.min(1, amount * 1.4 * (1 - blowProgress.current))
  })

  return (
    <group position={[position[0], 1.83, position[1]]}>
      {/* Gold candle cup */}
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.071, 0.078, 0.024, 24]} />
        <meshStandardMaterial color="#d7b87c" metalness={0.72} roughness={0.28} />
      </mesh>

      {/* Wax body */}
      <mesh position={[0, 0.29, 0]} castShadow>
        <cylinderGeometry args={[0.051, 0.056, 0.58, 24]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.48}
          clearcoat={0.25}
          clearcoatRoughness={0.5}
          sheen={0.5}
          sheenColor="#fff7ee"
          sheenRoughness={0.6}
        />
      </mesh>

      {/* Melted wax pool, rim, and drips */}
      <mesh position={[0, 0.578, 0]}>
        <cylinderGeometry args={[0.052, 0.052, 0.012, 24]} />
        <meshStandardMaterial color="#fbf0e4" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.53, 0]}>
        <torusGeometry args={[0.053, 0.005, 8, 20]} />
        <meshStandardMaterial color="#d7b87c" metalness={0.65} roughness={0.3} />
      </mesh>
      {drips.map((drip, drop) => (
        <mesh
          key={drop}
          position={[...drip.position]}
          scale={[...drip.scale]}
          castShadow
        >
          <capsuleGeometry args={[1, 1, 3, 7]} />
          <meshStandardMaterial color={color} roughness={0.42} />
        </mesh>
      ))}

      {/* Wick */}
      <mesh position={[0, 0.613, 0]}>
        <cylinderGeometry args={[0.004, 0.003, 0.065, 6]} />
        <meshStandardMaterial color="#4a302b" roughness={0.9} />
      </mesh>

      {/* Flame — mounted even when out so it can fade naturally */}
      <group ref={flame} position={[0, 0.642, 0]}>
        <mesh ref={glow} position={[0, 0.1, 0]}>
          <sphereGeometry args={[0.135, 16, 16]} />
          <meshBasicMaterial
            color="#ffb85f"
            transparent
            opacity={0.15}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh scale={1.7}>
          <latheGeometry args={[flamePoints, 18]} />
          <meshBasicMaterial
            ref={auraMaterial}
            color="#ff7d33"
            transparent
            opacity={0.15}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        <mesh scale={1.08}>
          <latheGeometry args={[flamePoints, 20]} />
          <meshBasicMaterial
            ref={outerMaterial}
            color="#ffa64d"
            transparent
            opacity={0.94}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.NormalBlending}
            toneMapped={false}
          />
        </mesh>
        <mesh scale={[0.44, 0.66, 0.44]} position={[0, 0.012, 0]}>
          <latheGeometry args={[flamePoints, 14]} />
          <meshBasicMaterial
            ref={innerMaterial}
            color="#fff3c4"
            transparent
            opacity={0.96}
            depthWrite={false}
            blending={THREE.NormalBlending}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.008, 0]}>
          <sphereGeometry args={[0.014, 10, 10]} />
          <meshBasicMaterial
            ref={emberMaterial}
            color="#ffcf8a"
            transparent
            opacity={1}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  )
}

function Smoke() {
  const points = useRef<THREE.Points>(null)
  const started = useRef<number | null>(null)

  const { geometry, seeds } = useMemo(() => {
    const positions = new Float32Array(40 * 3)
    const items = Array.from({ length: 40 }, (_, index) => {
      const candle = CANDLE_POSITIONS[index % CANDLE_POSITIONS.length]
      return {
        x: candle[0] + (Math.random() - 0.5) * 0.05,
        z: candle[1] + (Math.random() - 0.5) * 0.05,
        phase: Math.random() * Math.PI * 2,
        drift: 0.02 + Math.random() * 0.055,
        delay: 0.2 + Math.random() * 0.55,
      }
    })
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return { geometry, seeds: items }
  }, [])

  useFrame((state) => {
    if (!points.current) return
    if (started.current === null) started.current = state.clock.elapsedTime
    const elapsed = state.clock.elapsedTime - started.current
    const positions = geometry.getAttribute('position') as THREE.BufferAttribute
    const material = points.current.material as THREE.PointsMaterial
    const fadeIn = Math.min(1, elapsed / 0.35)
    seeds.forEach((seed, index) => {
      const local = Math.max(0, elapsed - seed.delay)
      const x = seed.x + Math.sin(local * 2.2 + seed.phase) * seed.drift * local
      const z = seed.z + Math.cos(local * 1.8 + seed.phase) * seed.drift * 0.6 * local
      positions.setXYZ(index, x, 2.48 + local * 0.33 + (index % 5) * 0.018, z)
    })
    positions.needsUpdate = true
    material.opacity = Math.max(0, 0.3 * fadeIn - elapsed * 0.075)
    points.current.visible = elapsed < 4.4
  })

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        color="#d6c8c5"
        size={0.038}
        transparent
        opacity={0.28}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

function FrostingBeads({
  radius,
  y,
  count,
  size = 0.038,
}: {
  radius: number
  y: number
  count: number
  size?: number
}) {
  const beads = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2
        return [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as const
      }),
    [count, radius, y],
  )

  return (
    <group>
      {beads.map((position, index) => (
        <mesh key={index} position={[...position]}>
          <sphereGeometry args={[index % 4 === 0 ? size * 1.12 : size, 10, 10]} />
          <meshPhysicalMaterial
            color="#fff6eb"
            roughness={0.52}
            clearcoat={0.25}
            clearcoatRoughness={0.55}
            sheen={0.5}
            sheenColor="#fffaf2"
          />
        </mesh>
      ))}
    </group>
  )
}

function SugarFlower({
  position,
  scale = 1,
  color = '#f0c8d0',
  rotation = 0,
}: {
  position: [number, number, number]
  scale?: number
  color?: string
  rotation?: number
}) {
  const petals = [0, 1, 2, 3, 4]

  return (
    <group position={position} scale={scale} rotation={[0, rotation, 0]}>
      {petals.map((petal) => {
        const angle = (petal / petals.length) * Math.PI * 2
        return (
          <mesh
            key={petal}
            position={[Math.cos(angle) * 0.09, 0, Math.sin(angle) * 0.09]}
            rotation={[0.42, angle, 0]}
            scale={[0.105, 0.035, 0.07]}
          >
            <sphereGeometry args={[1, 14, 12]} />
            <meshStandardMaterial color={color} roughness={0.68} />
          </mesh>
        )
      })}
      <mesh position={[0, 0.018, 0]} scale={[0.055, 0.03, 0.055]}>
        <sphereGeometry args={[1, 14, 14]} />
        <meshStandardMaterial color="#d6b572" roughness={0.42} metalness={0.35} />
      </mesh>
    </group>
  )
}

function Leaf({
  position,
  rotation = 0,
}: {
  position: [number, number, number]
  rotation?: number
}) {
  return (
    <mesh position={position} rotation={[0.2, rotation, -0.6]} scale={[0.13, 0.02, 0.055]}>
      <sphereGeometry args={[1, 14, 10]} />
      <meshStandardMaterial color="#aabca2" roughness={0.78} />
    </mesh>
  )
}

function Topper() {
  const group = useRef<THREE.Group>(null)
  const star = useMemo(() => {
    const shape = new THREE.Shape()
    const outer = 0.18
    const inner = 0.078
    for (let index = 0; index < 10; index += 1) {
      const radius = index % 2 === 0 ? outer : inner
      const angle = (index / 10) * Math.PI * 2 - Math.PI / 2
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (index === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    shape.closePath()
    return shape
  }, [])

  useFrame((state) => {
    if (!group.current) return
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.28
  })

  return (
    <group ref={group}>
      <mesh position={[0, 2.4, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.88, 8]} />
        <meshStandardMaterial color="#d8b979" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.89, 0]} rotation={[0, 0, 0]} castShadow>
        <extrudeGeometry
          args={[
            star,
            {
              depth: 0.035,
              bevelEnabled: true,
              bevelSegments: 2,
              bevelSize: 0.012,
              bevelThickness: 0.012,
              curveSegments: 4,
            },
          ]}
        />
        <meshStandardMaterial
          color="#e1c27e"
          metalness={0.72}
          roughness={0.25}
          emissive="#8e6a27"
          emissiveIntensity={0.18}
        />
      </mesh>
    </group>
  )
}

function CandleLight({ lit, reduceMotion }: { lit: boolean; reduceMotion: boolean }) {
  const light = useRef<THREE.PointLight>(null)
  const amount = useRef(lit ? 1 : 0)

  useFrame((state, delta) => {
    amount.current = reduceMotion
      ? lit
        ? 1
        : 0
      : THREE.MathUtils.damp(amount.current, lit ? 1 : 0, 3.6, delta)
    if (!light.current) return
    const time = state.clock.elapsedTime
    const flicker = lit
      ? 1 + Math.sin(time * 8.4) * 0.09 + Math.sin(time * 14.7) * 0.045
      : 1
    light.current.intensity = amount.current * 2.5 * flicker
  })

  return <pointLight ref={light} position={[0, 2.28, 0.18]} color="#ffc27a" distance={4.2} decay={2} />
}

function Cake({ lit, reduceMotion, onBlow }: { lit: boolean; reduceMotion: boolean; onBlow?: () => void }) {
  return (
    <group position={[0, 0.03, 0]} scale={0.96}>
      {/* Serving plate */}
      <mesh position={[0, 0.045, 0]} receiveShadow>
        <cylinderGeometry args={[1.58, 1.48, 0.09, 64]} />
        <meshPhysicalMaterial color="#f1e3d5" roughness={0.22} metalness={0.15} clearcoat={0.6} clearcoatRoughness={0.25} />
      </mesh>
      <mesh position={[0, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.43, 1.47, 80]} />
        <meshStandardMaterial color="#d3b77d" metalness={0.68} roughness={0.26} side={THREE.DoubleSide} />
      </mesh>

      {/* Bottom tier */}
      <mesh position={[0, 0.49, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.31, 1.38, 0.8, 64]} />
        <meshPhysicalMaterial
          color="#f3dfd1"
          roughness={0.55}
          clearcoat={0.16}
          clearcoatRoughness={0.6}
          sheen={0.55}
          sheenColor="#fff8ef"
          sheenRoughness={0.7}
        />
      </mesh>
      <mesh position={[0, 0.88, 0]} castShadow>
        <cylinderGeometry args={[1.367, 1.367, 0.08, 64]} />
        <meshPhysicalMaterial color="#fff4e7" roughness={0.48} clearcoat={0.2} clearcoatRoughness={0.55} />
      </mesh>
      <FrostingBeads radius={1.36} y={0.91} count={22} size={0.037} />

      {/* Satin ribbon around the bottom tier */}
      <mesh position={[0, 0.49, 0]}>
        <cylinderGeometry args={[1.386, 1.39, 0.14, 64, 1, true]} />
        <meshPhysicalMaterial
          color="#bd8b9f"
          roughness={0.34}
          metalness={0.05}
          side={THREE.DoubleSide}
          clearcoat={0.35}
          clearcoatRoughness={0.4}
          sheen={1}
          sheenColor="#ffe4ec"
          sheenRoughness={0.4}
        />
      </mesh>
      <mesh position={[0, 0.562, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.387, 0.006, 8, 80]} />
        <meshStandardMaterial color="#d9b97e" metalness={0.65} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.418, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.387, 0.006, 8, 80]} />
        <meshStandardMaterial color="#d9b97e" metalness={0.65} roughness={0.28} />
      </mesh>

      {/* Middle tier */}
      <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.99, 1.04, 0.54, 64]} />
        <meshPhysicalMaterial
          color="#e7bdc7"
          roughness={0.53}
          clearcoat={0.16}
          clearcoatRoughness={0.6}
          sheen={0.5}
          sheenColor="#ffeef2"
        />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[1.02, 1.02, 0.07, 64]} />
        <meshPhysicalMaterial color="#fbeede" roughness={0.48} clearcoat={0.2} clearcoatRoughness={0.55} />
      </mesh>
      <FrostingBeads radius={1.01} y={1.48} count={18} size={0.032} />

      {/* Top tier */}
      <mesh position={[0, 1.68, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.69, 0.73, 0.4, 64]} />
        <meshPhysicalMaterial
          color="#f2d9dc"
          roughness={0.52}
          clearcoat={0.18}
          clearcoatRoughness={0.55}
          sheen={0.5}
          sheenColor="#fff4f5"
        />
      </mesh>
      <mesh position={[0, 1.88, 0]} castShadow>
        <cylinderGeometry args={[0.725, 0.725, 0.06, 64]} />
        <meshPhysicalMaterial color="#fff4e7" roughness={0.48} clearcoat={0.2} clearcoatRoughness={0.55} />
      </mesh>
      <FrostingBeads radius={0.7} y={1.91} count={14} size={0.028} />

      {/* A delicate ring of frosting at the base */}
      <FrostingBeads radius={1.34} y={0.12} count={26} size={0.043} />

      {/* Sugar flowers */}
      <SugarFlower position={[0.72, 0.17, 1.12]} scale={1.5} color="#e7b1bc" rotation={0.4} />
      <SugarFlower position={[1.12, 0.17, 0.67]} scale={1.18} color="#c8b3dc" rotation={1.7} />
      <SugarFlower position={[0.24, 0.17, 1.32]} scale={1.06} color="#f4cfba" rotation={2.2} />
      <Leaf position={[0.97, 0.15, 0.94]} rotation={2.2} />
      <Leaf position={[0.48, 0.15, 1.28]} rotation={0.8} />
      <SugarFlower position={[-0.48, 1.9, 0.33]} scale={0.82} color="#e0cbe9" rotation={0.9} />
      <SugarFlower position={[0.4, 1.9, -0.2]} scale={0.66} color="#f7d9c7" rotation={2.4} />

      {/* Candles and dreamy topper */}
      {CANDLE_POSITIONS.map((position, index) => (
        <Candle
          key={index}
          position={position}
          color={CANDLE_COLORS[index]}
          lit={lit}
          index={index}
          reduceMotion={reduceMotion}
          onBlow={onBlow}
        />
      ))}
      <Topper />
      {!lit ? <Smoke /> : null}

      <CandleLight lit={lit} reduceMotion={reduceMotion} />

      <Sparkles
        count={34}
        scale={[3.2, 2.4, 2.5]}
        position={[0, 1.6, 0]}
        size={1.8}
        speed={reduceMotion ? 0 : 0.18}
        opacity={0.44}
        color="#f7e5c3"
      />
      {lit && onBlow && (
        <group position={[0, 2.2, 0]}> {/* blow effects */}
          <Sparkles count={20} scale={[2, 1.5, 1.2]} position={[0, 0, 0]} size={2} speed={0.5} opacity={0.8} color="#ffd2a0" />
          <mesh position={[0, 0.5, 0]} scale={0.3}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshStandardMaterial color="#ff6b6b" transparent opacity={0.5} blending={THREE.AdditiveBlending} />
          </mesh>
          {!lit && (
            <group>
              {/* Confetti bursts when blowing out candles */}
              {Array.from({ length: 12 }).map((_, i) => (
                <mesh key={i} position={[Math.random() - 0.5, 2 + Math.random() * 2, Math.random() - 0.5]} rotation={[Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI]}>
                  <boxGeometry args={[0.1, 0.1, 0.1]} />
                  <meshStandardMaterial color={['#ff6b6b', '#ff8c42', '#ffd93d'][Math.random() | 0]} transparent opacity={0.8} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}
    </group>
  )
}

function CakeWorld({ lit, reduceMotion, onBlow }: { lit: boolean; reduceMotion: boolean; onBlow?: () => void }) {
  const world = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    if (!world.current) return
    world.current.rotation.y = THREE.MathUtils.damp(
      world.current.rotation.y,
      state.pointer.x * 0.09,
      1.7,
      delta,
    )
    if (!reduceMotion) {
      const time = state.clock.elapsedTime
      world.current.position.y = Math.sin(time * 0.72) * 0.012
      world.current.rotation.z = Math.sin(time * 0.5) * 0.004
    }
  })

  return (
    <group ref={world}>
      <Cake lit={lit} reduceMotion={reduceMotion} onBlow={onBlow} />
      <ContactShadows
        position={[0, -0.01, 0]}
        opacity={0.4}
        scale={6.5}
        blur={3.1}
        far={3.5}
        color="#805f5b"
      />
    </group>
  )
}

export function CakeScene({ lit, active = true, onBlow }: { lit: boolean; active?: boolean; onBlow?: () => void }) {
  const reduceMotion = useReducedMotion()

  return (
    <Canvas
      dpr={[1, 1.7]}
      camera={{ position: [0, 1.92, 6.3], fov: 36 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      shadows
      style={{ background: 'transparent' }}
      frameloop={active && !reduceMotion ? 'always' : 'demand'}
    >
      <ambientLight intensity={1.2} />
      <directionalLight
        position={[4, 7, 4]}
        intensity={2.4}
        color="#fff4e8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={5}
        shadow-camera-bottom={-2}
      />
      <directionalLight position={[-4, 3, 3]} intensity={1.1} color="#e8c3d7" />
      <pointLight position={[0, 4, 2]} intensity={1} color="#ffe6c9" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 4, -4]} scale={[6, 5, 1]} color="#fff2e4" />
        <Lightformer form="ring" intensity={2.8} position={[-4, 2, 2]} scale={3} color="#f7d7dd" />
        <Lightformer form="ring" intensity={2} position={[4, 1, 1]} scale={2.5} color="#ddd5ef" />
      </Environment>
      <Sparkles
        count={24}
        scale={[8, 4, 4]}
        position={[0, 2.5, -1]}
        size={1.25}
        speed={reduceMotion ? 0 : 0.12}
        opacity={0.28}
        color="#f8e8ce"
      />
      <CakeCamera />
      <CakeWorld lit={lit} reduceMotion={Boolean(reduceMotion)} onBlow={onBlow} />
    </Canvas>
  )
}
