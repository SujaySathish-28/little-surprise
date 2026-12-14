import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

type LoaderState = 'loading' | 'ready'

export function usePageReady(minimumMs = 1650) {
  const prefersReducedMotion = useReducedMotion()
  const [state, setState] = useState<LoaderState>('loading')
  const startedAt = useRef(0)

  useEffect(() => {
    startedAt.current = performance.now()
    let cancelled = false
    let timeout: number | undefined

    const finish = () => {
      if (cancelled) return
      const elapsed = performance.now() - startedAt.current
      const remaining = Math.max(0, (prefersReducedMotion ? 450 : minimumMs) - elapsed)
      timeout = window.setTimeout(() => {
        if (!cancelled) setState('ready')
      }, remaining)
    }

    // Never let a slow font download hold the surprise hostage.
    const fontsReady = Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, 2400)),
    ])

    fontsReady.then(finish)

    return () => {
      cancelled = true
      if (timeout) window.clearTimeout(timeout)
    }
  }, [minimumMs, prefersReducedMotion])

  return state
}
