import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles, Stars } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'

type LanternProps = {
  position: [number, number, number]
  scale: number
  phase: number
  glowTexture: THREE.Texture
}

function Lantern({ position, scale, phase, glowTexture }: LanternProps) {
  const group = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!group.current) return
    const time = state.clock.elapsedTime
    group.current.position.y = position[1] + Math.sin(time * 0.28 + phase) * 0.22
    group.current.rotation.z = Math.sin(time * 0.22 + phase) * 0.055
    group.current.rotation.y = Math.sin(time * 0.17 + phase) * 0.18
  })

  return (
    <group ref={group} position={position} scale={scale}>
      <sprite scale={[2.9, 2.9, 1]}>
        <spriteMaterial
          map={glowTexture}
          color="#ffc97d"
          transparent
          opacity={0.32}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <mesh position={[0, 0, 0]} scale={[0.195, 0.275, 0.195]}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshPhysicalMaterial
          color="#ffc880"
          emissive="#ff9d49"
          emissiveIntensity={2.1}
          roughness={0.5}
          transparent
          opacity={0.92}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.01, 0]}>
        <sphereGeometry args={[0.115, 16, 16]} />
        <meshBasicMaterial color="#fff0be" transparent opacity={0.95} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.145, 0.175, 0.038, 14]} />
        <meshStandardMaterial color="#7f5e3c" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, -0.275, 0]}>
        <cylinderGeometry args={[0.11, 0.085, 0.038, 14]} />
        <meshStandardMaterial color="#7f5e3c" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.307, 0]}>
        <torusGeometry args={[0.072, 0.007, 6, 16]} />
        <meshStandardMaterial color="#a98555" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  )
}

type BurstData = {
  id: number
  position: [number, number, number]
  color: string
}

type BurstProps = {
  data: BurstData
  onComplete: (id: number) => void
  compact: boolean
}

function Burst({ data, onComplete, compact }: BurstProps) {
  const points = useRef<THREE.Points>(null)
  const light = useRef<THREE.PointLight>(null)
  const started = useRef<number | null>(null)
  const done = useRef(false)

  const { geometry, directions } = useMemo(() => {
    const count = 72
    const positions = new Float32Array(count * 3)
    const dirs = Array.from({ length: count }, () => {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const radius = 0.7 + Math.random() * 0.6
      return new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * radius,
        Math.cos(phi) * radius,
        Math.sin(phi) * Math.sin(theta) * radius * 0.55,
      )
    })
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return { geometry, directions: dirs }
  }, [])

  useFrame((state) => {
    if (!points.current || done.current) return
    if (started.current === null) started.current = state.clock.elapsedTime
    const elapsed = state.clock.elapsedTime - started.current
    const progress = Math.min(elapsed / 2.6, 1)
    const expansion = Math.pow(progress, 0.62) * (compact ? 1.9 : 1.7)
    const positions = geometry.getAttribute('position') as THREE.BufferAttribute

    directions.forEach((direction, index) => {
      positions.setXYZ(
        index,
        direction.x * expansion,
        direction.y * expansion - progress * progress * 1.25,
        direction.z * expansion,
      )
    })
    positions.needsUpdate = true

    const material = points.current.material as THREE.PointsMaterial
    material.opacity = Math.max(0, (1 - progress) * 0.95)
    if (light.current) light.current.intensity = Math.max(0, (1 - progress) * 3.2)
    if (progress >= 1) {
      done.current = true
      onComplete(data.id)
    }
  })

  return (
    <group position={data.position}>
      <points ref={points} geometry={geometry}>
        <pointsMaterial
          color={data.color}
          size={compact ? 0.085 : 0.06}
          transparent
          opacity={0.95}
          depthWrite={false}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
      <pointLight ref={light} color={data.color} intensity={3} distance={9} decay={2} />
    </group>
  )
}

function Fireworks({ compact }: { compact: boolean }) {
  const [bursts, setBursts] = useState<BurstData[]>([])
  const counter = useRef(0)

  useEffect(() => {
    let timeout: number | undefined
    const colors = ['#f5cddd', '#e8d5a6', '#d9c8f0', '#ffe5c2', '#f7b9c7']

    const launch = () => {
      counter.current += 1
      const burst: BurstData = {
        id: counter.current,
        position: [
          (Math.random() - 0.5) * (compact ? 3.8 : 8.5),
          1.2 + Math.random() * 3.2,
          -2.2 - Math.random() * 2.5,
        ],
        color: colors[Math.floor(Math.random() * colors.length)],
      }
      setBursts((current) => [...current.slice(-2), burst])
      timeout = window.setTimeout(launch, 2700 + Math.random() * 2200)
    }

    timeout = window.setTimeout(launch, 450)
    return () => {
      if (timeout) window.clearTimeout(timeout)
    }
  }, [compact])

  return (
    <>
      {bursts.map((burst) => (
        <Burst
          key={burst.id}
          data={burst}
          compact={compact}
          onComplete={(id) => setBursts((current) => current.filter((item) => item.id !== id))}
        />
      ))}
    </>
  )
}

const lanternData: Array<{ position: [number, number, number]; scale: number; phase: number }> = [
  { position: [-4.9, 0.9, -2.6], scale: 0.8, phase: 0.4 },
  { position: [-3.1, 2.6, -4.2], scale: 0.55, phase: 2.2 },
  { position: [3.8, 1.15, -2.4], scale: 0.72, phase: 1.1 },
  { position: [5.1, 2.8, -4.5], scale: 0.46, phase: 3.7 },
  { position: [1.9, -0.4, -1.9], scale: 0.42, phase: 2.8 },
  { position: [-1.8, 0.2, -3.5], scale: 0.5, phase: 4.2 },
  { position: [4.8, -1.3, -1.6], scale: 0.3, phase: 5.1 },
  { position: [-5.3, -1.5, -3.8], scale: 0.36, phase: 1.9 },
  { position: [0.7, 3.4, -5.2], scale: 0.38, phase: 3.3 },
]

function FinaleCamera({ compact }: { compact: boolean }) {
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(0, 0.4, compact ? 13.5 : 10)
    camera.lookAt(0, 0.6, 0)
  }, [camera, compact])

  return null
}

function NightSky() {
  const reduceMotion = useReducedMotion()
  const { size } = useThree()
  const compact = size.width < 640
  const glowTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const context = canvas.getContext('2d')
    if (context) {
      const gradient = context.createRadialGradient(64, 64, 2, 64, 64, 64)
      gradient.addColorStop(0, 'rgba(255, 233, 190, 0.95)')
      gradient.addColorStop(0.25, 'rgba(255, 200, 119, 0.5)')
      gradient.addColorStop(1, 'rgba(255, 180, 90, 0)')
      context.fillStyle = gradient
      context.fillRect(0, 0, 128, 128)
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [])

  useEffect(() => () => glowTexture.dispose(), [glowTexture])

  return (
    <>
      <FinaleCamera compact={compact} />
      <Stars radius={70} depth={45} count={1400} factor={4.2} saturation={0} fade speed={0.28} />
      <Sparkles
        count={compact ? 32 : 28}
        scale={compact ? [7, 9, 5] : [13, 8, 5]}
        position={[0, 2, -2]}
        size={compact ? 2.7 : 2.2}
        speed={0.15}
        opacity={0.55}
        color="#f4e3c4"
      />
      {lanternData.map((lantern, index) => (
        <Lantern
          key={index}
          position={
            compact
              ? [lantern.position[0] * 0.38, lantern.position[1] * 0.9 + 0.2, lantern.position[2]]
              : lantern.position
          }
          scale={compact ? lantern.scale * 1.35 : lantern.scale}
          phase={lantern.phase}
          glowTexture={glowTexture}
        />
      ))}
      {!reduceMotion ? <Fireworks compact={compact} /> : null}
      <ambientLight intensity={0.35} color="#c7b9e8" />
      <pointLight position={[0, 1, 3]} intensity={2.1} color="#ffc57d" distance={15} />
      <pointLight position={[-6, 3, 2]} intensity={0.8} color="#9e8fd0" distance={20} />
    </>
  )
}

export function FinaleScene({ active = true }: { active?: boolean }) {
  const reduceMotion = useReducedMotion()

  return (
    <Canvas
      dpr={[1, 1.65]}
      camera={{ position: [0, 0.4, 10], fov: 45 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent' }}
      frameloop={active && !reduceMotion ? 'always' : 'demand'}
    >
      <NightSky />
    </Canvas>
  )
}
