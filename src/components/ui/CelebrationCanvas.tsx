import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  spin: number
  width: number
  height: number
  color: string
  shape: 'ribbon' | 'round' | 'star'
  life: number
  age: number
  wobble: number
}

const colors = ['#E9B9C3', '#CBBBE3', '#F5D7C2', '#E7CC97', '#FFF9F0', '#B58BA2', '#F1D3DC']

export function CelebrationCanvas({ celebrationKey }: { celebrationKey: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!celebrationKey || reduceMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    let width = 0
    let height = 0
    let dpr = 1

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const amount = width < 640 ? 70 : 130
    const particles: Particle[] = Array.from({ length: amount }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.3
      const speed = 340 + Math.random() * 660
      const shapeRoll = Math.random()
      return {
        x: width * (0.42 + Math.random() * 0.16),
        y: height * (0.4 + Math.random() * 0.12),
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 220,
        vy: Math.sin(angle) * speed - Math.random() * 165,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 7,
        width: 4 + Math.random() * 7,
        height: 7 + Math.random() * 12,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapeRoll > 0.9 ? 'star' : shapeRoll > 0.66 ? 'round' : 'ribbon',
        life: 3.2 + Math.random() * 1.7,
        age: 0,
        wobble: Math.random() * Math.PI * 2,
      }
    })

    let raf = 0
    let lastTime = performance.now()

    const drawStar = (size: number) => {
      context.beginPath()
      for (let i = 0; i < 8; i += 1) {
        const radius = i % 2 === 0 ? size : size * 0.34
        const angle = (Math.PI / 4) * i - Math.PI / 2
        const px = Math.cos(angle) * radius
        const py = Math.sin(angle) * radius
        if (i === 0) context.moveTo(px, py)
        else context.lineTo(px, py)
      }
      context.closePath()
      context.fill()
    }

    const render = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      context.clearRect(0, 0, width, height)
      let alive = false

      for (const particle of particles) {
        particle.age += delta
        if (particle.age > particle.life) continue
        alive = true
        particle.vy += 880 * delta
        particle.vx *= 1 - 0.55 * delta
        particle.vy *= 1 - 0.15 * delta
        particle.x += particle.vx * delta
        particle.y += particle.vy * delta
        particle.rotation += particle.spin * delta
        particle.wobble += 4 * delta

        const fade = Math.min(1, (particle.life - particle.age) / 0.8)
        context.save()
        context.translate(particle.x, particle.y)
        context.rotate(particle.rotation)
        context.globalAlpha = Math.max(0, fade)
        context.fillStyle = particle.color
        if (particle.shape === 'ribbon') {
          const sway = Math.sin(particle.wobble) * 0.3
          context.transform(1, sway, 0, 1, 0, 0)
          context.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height)
        } else if (particle.shape === 'round') {
          context.beginPath()
          context.arc(0, 0, particle.width * 0.55, 0, Math.PI * 2)
          context.fill()
        } else {
          drawStar(particle.width * 0.8)
        }
        context.restore()
      }

      if (alive) {
        raf = window.requestAnimationFrame(render)
      } else {
        context.clearRect(0, 0, width, height)
      }
    }

    raf = window.requestAnimationFrame(render)
    window.addEventListener('resize', resize, { passive: true })

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      context.clearRect(0, 0, width, height)
    }
  }, [celebrationKey, reduceMotion])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[80] h-full w-full"
      aria-hidden
    />
  )
}
