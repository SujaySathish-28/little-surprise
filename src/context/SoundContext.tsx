import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

type Chime = 'open' | 'wish' | 'sparkle'

type SoundContextValue = {
  enabled: boolean
  toggleSound: () => void
  playChime: (chime: Chime) => void
}

const SoundContext = createContext<SoundContextValue | null>(null)

const CHIME_NOTES: Record<Chime, number[]> = {
  open: [523.25, 659.25, 783.99, 1046.5],
  wish: [392, 523.25, 659.25, 880],
  sparkle: [880, 1174.66, 1567.98],
}

type AudioGraph = {
  context: AudioContext
  master: GainNode
  padOscillators: OscillatorNode[]
  chimeTimer: number | null
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false)
  const graph = useRef<AudioGraph | null>(null)
  const enabledRef = useRef(false)

  const stopAmbient = useCallback((closeContext = false) => {
    const current = graph.current
    if (!current) return
    if (current.chimeTimer) window.clearTimeout(current.chimeTimer)

    const now = current.context.currentTime
    current.master.gain.cancelScheduledValues(now)
    current.master.gain.setValueAtTime(Math.max(current.master.gain.value, 0.0001), now)
    current.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.8)

    window.setTimeout(() => {
      current.padOscillators.forEach((oscillator) => {
        try {
          oscillator.stop()
          oscillator.disconnect()
        } catch {
          // The oscillator may already have been stopped.
        }
      })
      if (closeContext) void current.context.close()
    }, 900)

    graph.current = null
  }, [])

  const startAmbient = useCallback(async () => {
    const AudioContextClass =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return

    const context = graph.current?.context ?? new AudioContextClass()
    await context.resume()

    const master = context.createGain()
    master.gain.setValueAtTime(0.0001, context.currentTime)
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1200
    filter.Q.value = 0.35

    const chord = [130.81, 196, 261.63, 329.63]
    const padOscillators: OscillatorNode[] = []

    chord.forEach((frequency, index) => {
      const oscillator = context.createOscillator()
      const voice = context.createGain()
      oscillator.type = index % 2 === 0 ? 'sine' : 'triangle'
      oscillator.frequency.value = frequency
      oscillator.detune.value = index * 3 - 4
      voice.gain.value = index === 3 ? 0.05 : 0.1
      oscillator.connect(voice).connect(filter)
      oscillator.start()
      padOscillators.push(oscillator)
    })

    const shimmer = context.createOscillator()
    const shimmerGain = context.createGain()
    shimmer.type = 'sine'
    shimmer.frequency.value = 523.25
    shimmerGain.gain.value = 0.014
    shimmer.connect(shimmerGain).connect(filter)
    shimmer.start()
    padOscillators.push(shimmer)

    filter.connect(master).connect(context.destination)
    master.gain.exponentialRampToValueAtTime(0.075, context.currentTime + 2.4)

    const audioGraph: AudioGraph = {
      context,
      master,
      padOscillators,
      chimeTimer: null,
    }
    graph.current = audioGraph

    const scheduleNote = () => {
      if (!enabledRef.current || !graph.current) return
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]
      const note = notes[Math.floor(Math.random() * notes.length)]
      playSoftNote(context, master, note, 0.025, 3.4)
      audioGraph.chimeTimer = window.setTimeout(scheduleNote, 5200 + Math.random() * 4600)
    }
    audioGraph.chimeTimer = window.setTimeout(scheduleNote, 3200)
  }, [])

  const toggleSound = useCallback(() => {
    if (enabledRef.current) {
      enabledRef.current = false
      setEnabled(false)
      stopAmbient(true)
      return
    }

    enabledRef.current = true
    setEnabled(true)
    void startAmbient().then(() => playChimeInternal('open'))
  }, [startAmbient, stopAmbient])

  const playChimeInternal = useCallback((chime: Chime) => {
    const current = graph.current
    if (!current || !enabledRef.current) return
    CHIME_NOTES[chime].forEach((frequency, index) => {
      window.setTimeout(() => {
        if (!enabledRef.current || !graph.current) return
        playSoftNote(graph.current.context, graph.current.master, frequency, 0.04, 1.9 + index * 0.15)
      }, index * 95)
    })
  }, [])

  const playChime = useCallback(
    (chime: Chime) => {
      playChimeInternal(chime)
    },
    [playChimeInternal],
  )

  useEffect(
    () => () => {
      enabledRef.current = false
      stopAmbient(true)
    },
    [stopAmbient],
  )

  return (
    <SoundContext.Provider value={{ enabled, toggleSound, playChime }}>
      {children}
    </SoundContext.Provider>
  )
}

function playSoftNote(
  context: AudioContext,
  destination: AudioNode,
  frequency: number,
  volume: number,
  duration: number,
) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const now = context.currentTime
  oscillator.type = 'sine'
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.04)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  oscillator.connect(gain).connect(destination)
  oscillator.start(now)
  oscillator.stop(now + duration + 0.1)
}

export function useSound() {
  const value = useContext(SoundContext)
  if (!value) throw new Error('useSound must be used inside SoundProvider')
  return value
}
