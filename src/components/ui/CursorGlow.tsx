import { useEffect } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

export function CursorGlow() {
  const reduceMotion = useReducedMotion()
  const pointerX = useMotionValue(-200)
  const pointerY = useMotionValue(-200)
  const x = useSpring(pointerX, { stiffness: 110, damping: 20, mass: 0.6 })
  const y = useSpring(pointerY, { stiffness: 110, damping: 20, mass: 0.6 })

  useEffect(() => {
    if (reduceMotion) return
    if (!window.matchMedia('(pointer: fine)').matches) return

    const onMove = (event: PointerEvent) => {
      pointerX.set(event.clientX - 85)
      pointerY.set(event.clientY - 85)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [pointerX, pointerY, reduceMotion])

  if (reduceMotion) return null

  return (
    <motion.div
      className="cursor-glow pointer-events-none fixed z-[60] hidden h-[170px] w-[170px] rounded-full md:block"
      style={{ x, y }}
      aria-hidden
    />
  )
}
