import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  RoundedBox,
  Sparkles,
} from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import * as THREE from 'three'

function SatinMaterial({ color = '#d8b477' }: { color?: string }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.24}
      metalness={0.46}
      clearcoat={0.7}
      clearcoatRoughness={0.26}
      sheen={1}
      sheenColor="#ffecb8"
      sheenRoughness={0.34}
    />
  )
}

function Gift({ opened, reduceMotion, fromBrother }: { opened: boolean; reduceMotion: boolean; fromBrother?: boolean }) {
  const lid = useRef<THREE.Group>(null)
  const glow = useRef<THREE.PointLight>(null)
  const innerGlow = useRef<THREE.Mesh>(null)
  const burst = useRef<THREE.Mesh>(null)
  const burstSoft = useRef<THREE.Mesh>(null)
  const floatGroup = useRef<THREE.Group>(null)
  const surprise = useRef<THREE.Group>(null)
  const surpriseLight = useRef<THREE.PointLight>(null)
  const openAmount = useRef(0)
  const brotherSurprise = useRef<THREE.Group>(null)
  const brotherLight = useRef<THREE.PointLight>(null)

  useFrame((state, delta) => {
    if (reduceMotion) {
      openAmount.current = opened ? 1 : 0
    } else {
      openAmount.current = THREE.MathUtils.damp(openAmount.current, opened ? 1 : 0, 2.1, delta)
    }
    const progress = openAmount.current
    const e = 1 - Math.pow(1 - progress, 2.5)
    const time = state.clock.elapsedTime

    if (lid.current) {
      const tremble =
        !reduceMotion && opened && progress < 0.3
          ? Math.sin(time * 46) * (0.3 - progress) * 0.045
          : 0
      lid.current.position.y = 0.9 + e * 0.66 + Math.sin(e * Math.PI) * 0.13
      lid.current.position.x = e * 1.52 + tremble
      lid.current.position.z = e * 0.24
      lid.current.rotation.z = e * 0.12 + tremble * 0.6
      lid.current.rotation.x = e * -0.05
      lid.current.rotation.y = e * -0.22
    }
    if (glow.current) {
      glow.current.intensity = 0.4 + e * 7.5 + (reduceMotion ? 0 : Math.sin(time * 6.5) * 0.25)
    }
    if (innerGlow.current) {
      const material = innerGlow.current.material as THREE.MeshBasicMaterial
      material.opacity = 0.06 + e * 0.55
      innerGlow.current.scale.setScalar(0.9 + e * 0.42)
    }
    if (surprise.current) {
      const reveal = THREE.MathUtils.smoothstep(e, 0.18, 1)
      surprise.current.position.y = 0.5 + reveal * 0.92 + (reduceMotion ? 0 : Math.sin(time * 0.9) * 0.035)
      surprise.current.rotation.y = (reduceMotion ? 0 : Math.sin(time * 0.55) * 0.3) + e * 0.3
      surprise.current.rotation.z = reduceMotion ? 0 : Math.sin(time * 0.42) * 0.07
      surprise.current.rotation.x = reduceMotion ? 0 : Math.sin(time * 0.7) * 0.04
      surprise.current.scale.setScalar(Math.max(0.001, reveal * 0.72))
    }
    if (surpriseLight.current) {
      surpriseLight.current.intensity = Math.max(0, (e - 0.2) / 0.8) * 2.2
    }
    if (burst.current) {
      const material = burst.current.material as THREE.MeshBasicMaterial
      burst.current.scale.setScalar(0.4 + e * 3.9)
      burst.current.rotation.z = -time * 0.12
      material.opacity = Math.sin(progress * Math.PI) * 0.46
    }
    if (burstSoft.current) {
      const material = burstSoft.current.material as THREE.MeshBasicMaterial
      burstSoft.current.scale.setScalar(0.6 + e * 2.7)
      burstSoft.current.rotation.z = time * 0.06
      material.opacity = Math.sin(progress * Math.PI) * 0.16
    }
    if (floatGroup.current && !reduceMotion) {
      floatGroup.current.rotation.z = Math.sin(time * 0.5) * 0.025
      floatGroup.current.rotation.y = Math.sin(time * 0.32) * 0.09
      floatGroup.current.rotation.x = Math.sin(time * 0.24) * 0.018
    }
    // Brother's surprise animation - shows when gift opens
    if (opened && progress > 0.5) {
      if (!brotherSurprise.current) return
      brotherSurprise.current.rotation.y = Math.sin(time * 0.8) * 0.1
      brotherSurprise.current.rotation.z = Math.sin(time * 0.5) * 0.05
      if (brotherLight.current) {
        brotherLight.current.intensity = 0.5 + Math.sin(time * 3) * 0.2
      }
    }
  })

  return (
    <group>
      <Float
        speed={reduceMotion ? 0 : 1.35}
        rotationIntensity={reduceMotion ? 0 : 0.18}
        floatIntensity={reduceMotion ? 0 : 0.42}
        floatingRange={[-0.08, 0.12]}
      >
        <group ref={floatGroup} position={[0, 0.1, 0]} scale={1.08}>
          {/* Soft halo beneath the gift */}
          <mesh position={[0, -1.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.18, 1.24, 96]} />
            <meshBasicMaterial color="#d9b77d" transparent opacity={0.42} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -1.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.14, 64]} />
            <meshBasicMaterial color="#f4d9d8" transparent opacity={0.12} />
          </mesh>

          {/* Box base — velvet paper with a soft sheen */}
          <RoundedBox args={[2.2, 1.42, 2.2]} radius={0.13} smoothness={7} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#e9b5bc"
              roughness={0.44}
              metalness={0.03}
              clearcoat={0.35}
              clearcoatRoughness={0.52}
              sheen={0.9}
              sheenColor="#ffe3e8"
              sheenRoughness={0.65}
            />
          </RoundedBox>

          {/* Recessed, softly glowing interior */}
          <RoundedBox args={[1.92, 0.08, 1.92]} radius={0.05} smoothness={4} position={[0, 0.705, 0]}>
            <meshStandardMaterial color="#61394b" roughness={0.72} />
          </RoundedBox>
          <mesh ref={innerGlow} position={[0, 0.79, 0]} scale={0.9}>
            <sphereGeometry args={[0.72, 32, 32]} />
            <meshBasicMaterial
              color="#ffdfae"
              transparent
              opacity={0.06}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Vertical satin ribbons around the base */}
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.27, 1.45, 2.23]} />
            <SatinMaterial />
          </mesh>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[2.23, 1.45, 0.27]} />
            <SatinMaterial />
          </mesh>

          {/* A small gold heart pressed into the front of the box */}
          <group position={[0, 0.12, 1.115]} scale={0.17}>
            <mesh>
              <SurpriseHeartGeometry />
              <meshPhysicalMaterial color="#d4b276" metalness={0.78} roughness={0.24} clearcoat={0.5} />
            </mesh>
          </group>

          <pointLight ref={glow} position={[0, 1.15, 0]} color="#ffd9a2" intensity={0.4} distance={5} />

          {/* The little surprise that rises out of the box */}
          <group ref={surprise} position={[0, 0.5, 0]} scale={0.001}>
            <SurpriseHeart />
            <pointLight
              ref={surpriseLight}
              position={[0, 0.08, 0.35]}
              color="#ffcdb0"
              intensity={0}
              distance={4.5}
            />
          </group>

          {/* Lid + bow, lifting as one piece */}
          <group ref={lid} position={[0, 0.9, 0]}>
            <RoundedBox args={[2.34, 0.34, 2.34]} radius={0.11} smoothness={7} castShadow receiveShadow>
              <meshPhysicalMaterial
                color="#f5ddd3"
                roughness={0.46}
                metalness={0.03}
                clearcoat={0.3}
                clearcoatRoughness={0.52}
                sheen={0.8}
                sheenColor="#fff0e6"
                sheenRoughness={0.7}
              />
            </RoundedBox>
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[0.27, 0.35, 2.36]} />
              <SatinMaterial />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[2.36, 0.35, 0.27]} />
              <SatinMaterial />
            </mesh>

            <Bow />
          </group>

          {/* A ring of light escapes when the box opens */}
          <mesh ref={burst} position={[0, 1.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.42, 96]} />
            <meshBasicMaterial
              color="#ffe4b5"
              transparent
              opacity={0}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh ref={burstSoft} position={[0, 1.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.48, 0.72, 96]} />
            <meshBasicMaterial
              color="#ffd3a3"
              transparent
              opacity={0}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {opened ? (
            <>
              <Sparkles
                count={95}
                scale={[3.2, 3, 2.6]}
                position={[0, 1.8, 0]}
                size={3.2}
                speed={reduceMotion ? 0 : 0.35}
                opacity={0.9}
                color="#f7dbaa"
              />
              {fromBrother && (
                <group ref={brotherSurprise} position={[0, 2.0, 0]}>
                  <Sparkles count={15} scale={[2, 1.5, 1.2]} position={[0, 0.5, 0]} size={1.5} speed={0.4} opacity={0.8} color="#ff6b6b" />
                  <pointLight ref={brotherLight} position={[0, 1.5, 0]} color="#ff6b6b" intensity={0.5} distance={5} />
                  {/* Confetti burst when brother's gift opens */}
                  <group>
                    {Array.from({ length: 20 }).map((_, i) => (
                      <mesh key={i} position={[Math.random() - 0.5, 2 + Math.random() * 2, Math.random() - 0.5]} rotation={[Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI]}>
                        <boxGeometry args={[0.08, 0.08, 0.08]} />
                        <meshStandardMaterial color={['#ff6b6b', '#ff8c42', '#ffd93d', '#4ecdc4'][Math.random() | 0]} transparent opacity={0.9} />
                      </mesh>
                    ))}
                  </group>
                </group>
              )}
            </>
          ) : (
            <Sparkles
              count={30}
              scale={[4.4, 2.6, 2.2]}
              position={[0, 0.7, 0]}
              size={1.7}
              speed={reduceMotion ? 0 : 0.2}
              opacity={0.5}
              color="#fff2d2"
            />
          )}
        </group>
      </Float>

      <ContactShadows
        position={[0, -1.26, 0]}
        opacity={0.34}
        scale={7}
        blur={3.2}
        far={4}
        color="#8f6171"
      />
    </group>
  )
}

function SurpriseHeartGeometry() {
  const shape = useMemo(() => {
    const heart = new THREE.Shape()
    heart.moveTo(0, 0.3)
    heart.bezierCurveTo(0, 0.3, -0.12, 0.62, -0.46, 0.62)
    heart.bezierCurveTo(-0.9, 0.62, -0.9, 0.12, -0.9, 0.12)
    heart.bezierCurveTo(-0.9, -0.24, -0.42, -0.56, 0, -0.9)
    heart.bezierCurveTo(0.42, -0.56, 0.9, -0.24, 0.9, 0.12)
    heart.bezierCurveTo(0.9, 0.12, 0.9, 0.62, 0.46, 0.62)
    heart.bezierCurveTo(0.12, 0.62, 0, 0.3, 0, 0.3)
    return heart
  }, [])

  return (
    <extrudeGeometry
      args={[
        shape,
        {
          depth: 0.24,
          bevelEnabled: true,
          bevelSegments: 5,
          bevelSize: 0.05,
          bevelThickness: 0.05,
          curveSegments: 14,
        },
      ]}
    />
  )
}

function SurpriseHeart() {
  const material = useRef<THREE.MeshPhysicalMaterial>(null)

  useFrame((state) => {
    if (!material.current) return
    material.current.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 2.2) * 0.1
  })

  return (
    <mesh castShadow scale={0.64}>
      <SurpriseHeartGeometry />
      <meshPhysicalMaterial
        ref={material}
        color="#bd5d71"
        emissive="#7c2b3f"
        emissiveIntensity={0.3}
        roughness={0.36}
        metalness={0.06}
        clearcoat={0.55}
        clearcoatRoughness={0.32}
        sheen={0.7}
        sheenColor="#ffc2c9"
        sheenRoughness={0.5}
      />
    </mesh>
  )
}

function Bow() {
  return (
    <group position={[0, 0.31, 0]}>
      <mesh position={[-0.32, 0.2, 0.02]} rotation={[0.12, 0.6, 0.9]} scale={[1.08, 0.72, 0.84]} castShadow>
        <torusGeometry args={[0.29, 0.082, 14, 40]} />
        <SatinMaterial />
      </mesh>
      <mesh position={[0.32, 0.2, 0.02]} rotation={[-0.12, -0.6, -0.9]} scale={[1.08, 0.72, 0.84]} castShadow>
        <torusGeometry args={[0.29, 0.082, 14, 40]} />
        <SatinMaterial />
      </mesh>
      <mesh position={[-0.17, 0.36, -0.1]} rotation={[0.35, 0.3, 0.55]} scale={[0.68, 0.46, 0.58]} castShadow>
        <torusGeometry args={[0.27, 0.06, 12, 32]} />
        <SatinMaterial color="#e0bf84" />
      </mesh>
      <mesh position={[0.2, 0.38, -0.08]} rotation={[-0.3, -0.25, -0.5]} scale={[0.64, 0.44, 0.56]} castShadow>
        <torusGeometry args={[0.27, 0.06, 12, 32]} />
        <SatinMaterial color="#e0bf84" />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow>
        <sphereGeometry args={[0.135, 24, 24]} />
        <SatinMaterial />
      </mesh>
      <mesh position={[-0.37, -0.04, 0.1]} rotation={[0.1, 0.05, -0.55]} scale={[0.085, 0.4, 0.022]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <SatinMaterial />
      </mesh>
      <mesh position={[0.33, 0, 0.12]} rotation={[-0.08, 0, 0.62]} scale={[0.082, 0.48, 0.022]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <SatinMaterial />
      </mesh>
      <mesh position={[-0.41, -0.36, 0.12]} rotation={[0.15, 0.1, -0.42]} scale={[0.07, 0.34, 0.02]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <SatinMaterial color="#d0aa70" />
      </mesh>
      <mesh position={[0.4, -0.38, 0.14]} rotation={[-0.12, 0, 0.48]} scale={[0.068, 0.36, 0.02]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <SatinMaterial color="#d0aa70" />
      </mesh>
    </group>
  )
}

function Balloon({
  color,
  position,
  scale = 1,
  phase,
  reduceMotion,
}: {
  color: string
  position: [number, number, number]
  scale?: number
  phase: number
  reduceMotion: boolean
}) {
  const group = useRef<THREE.Group>(null)
  const body = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (!group.current || reduceMotion) return
    const time = state.clock.elapsedTime
    group.current.position.y = position[1] + Math.sin(time * 0.45 + phase) * 0.18
    group.current.position.x = position[0] + Math.sin(time * 0.28 + phase) * 0.05
    group.current.rotation.z = Math.sin(time * 0.3 + phase) * 0.055
    if (body.current) {
      const breathe = 1 + Math.sin(time * 0.8 + phase) * 0.012
      body.current.scale.set(0.48 * breathe, 0.62 * breathe, 0.48 * breathe)
    }
  })

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh ref={body} scale={[0.48, 0.62, 0.48]} castShadow>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.14}
          metalness={0}
          transparent
          opacity={0.54}
          clearcoat={0.8}
          clearcoatRoughness={0.15}
          sheen={0.4}
          sheenColor="#fff5f7"
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -0.65, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.07, 0.11, 12]} />
        <meshStandardMaterial color={color} transparent opacity={0.45} />
      </mesh>
      <mesh position={[0.08, -1.1, 0]} rotation={[0, 0, 0.1]}>
        <cylinderGeometry args={[0.004, 0.004, 0.9, 4]} />
        <meshBasicMaterial color="#bca9a2" transparent opacity={0.32} />
      </mesh>
    </group>
  )
}

function GiftCamera() {
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(0, 2.5, 6.87)
    camera.lookAt(0, 0.28, 0)
  }, [camera])

  return null
}

function GiftWorld({ opened, reduceMotion }: { opened: boolean; reduceMotion: boolean }) {
  const cameraRig = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    if (!cameraRig.current || reduceMotion) return
    cameraRig.current.rotation.y = THREE.MathUtils.damp(
      cameraRig.current.rotation.y,
      state.pointer.x * 0.14,
      2.2,
      delta,
    )
    cameraRig.current.rotation.x = THREE.MathUtils.damp(
      cameraRig.current.rotation.x,
      -state.pointer.y * 0.06,
      2.2,
      delta,
    )
      })

  return (
    <group ref={cameraRig}>
      <Gift opened={opened} reduceMotion={reduceMotion} />
      <Balloon
        color="#e7c7d7"
        position={[-2.75, 1.5, -1.8]}
        scale={0.9}
        phase={0.4}
        reduceMotion={reduceMotion}
      />
      <Balloon
        color="#f1d6be"
        position={[2.8, 2.1, -2.5]}
        scale={0.7}
        phase={2.1}
        reduceMotion={reduceMotion}
      />
      <Balloon
        color="#d7cce9"
        position={[2.55, -0.6, -2.2]}
        scale={0.52}
        phase={4.3}
        reduceMotion={reduceMotion}
      />
    </group>
  )
}

export function GiftScene({ opened, active = true }: { opened: boolean; active?: boolean }) {
  const reduceMotion = useReducedMotion()

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.45, 7.1], fov: 35 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      shadows
      style={{ background: 'transparent' }}
      frameloop={active && !reduceMotion ? 'always' : 'demand'}
    >
      <ambientLight intensity={1.2} />
      <directionalLight
        position={[4, 7, 5]}
        intensity={2.15}
        color="#fff4e8"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 2, 4]} intensity={0.8} color="#eac6d6" />
      <pointLight position={[0, 2.5, 4]} intensity={0.85} color="#ffe7c8" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.3} position={[0, 4, -4]} scale={[7, 5, 1]} color="#fff2e4" />
        <Lightformer form="ring" intensity={2.5} position={[-4, 2, 2]} scale={3} color="#f7d7dd" />
        <Lightformer form="ring" intensity={1.9} position={[4, 1, 1]} scale={2.5} color="#ddd5ef" />
      </Environment>
      <GiftCamera />
      <GiftWorld opened={opened} reduceMotion={Boolean(reduceMotion)} />
    </Canvas>
  )
}
