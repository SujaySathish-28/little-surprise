import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { PAGE_ORDER, pageFromHash, pageIndex, type PageId } from '../lib/pages'
import { useSound } from './SoundContext'

type Direction = 1 | -1

type ExperienceContextValue = {
  page: PageId
  direction: Direction
  navigate: (page: PageId) => void
  nextPage: () => void
  giftOpened: boolean
  candlesLit: boolean
  letterOpened: boolean
  celebrationKey: number
  openGift: () => void
  blowCandles: () => void
  relightCandles: () => void
  resetCandles: () => void
  openLetter: () => void
  replay: () => void
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null)

function initialPage(): PageId {
  if (typeof window === 'undefined') return 'surprise'
  return pageFromHash(window.location.hash) ?? 'surprise'
}

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const { playChime } = useSound()
  const [page, setPage] = useState<PageId>(initialPage)
  const [direction, setDirection] = useState<Direction>(1)
  const [giftOpened, setGiftOpened] = useState(false)
  const [candlesLit, setCandlesLit] = useState(true)
  const [letterOpened, setLetterOpened] = useState(false)
  const [celebrationKey, setCelebrationKey] = useState(0)
  const pageRef = useRef(page)
  const celebrationTimeout = useRef<number | null>(null)

  const navigate = useCallback((next: PageId) => {
    const current = pageRef.current
    if (next === current) return
    const nextDirection = pageIndex(next) > pageIndex(current) ? 1 : -1
    pageRef.current = next
    setDirection(nextDirection)
    setPage(next)
    if (window.location.hash !== `#/${next}`) {
      window.history.pushState(null, '', `#/${next}`)
    }
  }, [])

  const nextPage = useCallback(() => {
    const index = pageIndex(pageRef.current)
    const next = PAGE_ORDER[Math.min(index + 1, PAGE_ORDER.length - 1)]
    navigate(next)
  }, [navigate])

  useEffect(() => {
    if (!pageFromHash(window.location.hash)) {
      window.history.replaceState(null, '', '#/surprise')
    }
    const syncFromLocation = () => {
      const next = pageFromHash(window.location.hash)
      if (!next || next === pageRef.current) return
      setDirection(pageIndex(next) > pageIndex(pageRef.current) ? 1 : -1)
      pageRef.current = next
      setPage(next)
    }
    window.addEventListener('popstate', syncFromLocation)
    window.addEventListener('hashchange', syncFromLocation)
    return () => {
      window.removeEventListener('popstate', syncFromLocation)
      window.removeEventListener('hashchange', syncFromLocation)
    }
  }, [])

  const celebrate = useCallback(() => {
    setCelebrationKey((current) => current + 1)
  }, [])

  const queueCelebration = useCallback(
    (delay: number) => {
      if (celebrationTimeout.current) window.clearTimeout(celebrationTimeout.current)
      celebrationTimeout.current = window.setTimeout(celebrate, delay)
    },
    [celebrate],
  )

  const openGift = useCallback(() => {
    if (giftOpened) return
    setGiftOpened(true)
    playChime('open')
    queueCelebration(550)
  }, [giftOpened, playChime, queueCelebration])

  const blowCandles = useCallback(() => {
    if (!candlesLit) return
    setCandlesLit(false)
    playChime('wish')
    queueCelebration(700)
  }, [candlesLit, playChime, queueCelebration])

  const relightCandles = useCallback(() => {
    setCandlesLit(true)
    playChime('sparkle')
  }, [playChime])

  const resetCandles = useCallback(() => {
    setCandlesLit(true)
  }, [])

  const openLetter = useCallback(() => {
    setLetterOpened(true)
    playChime('sparkle')
  }, [playChime])

  const replay = useCallback(() => {
    if (celebrationTimeout.current) window.clearTimeout(celebrationTimeout.current)
    setGiftOpened(false)
    setCandlesLit(true)
    setLetterOpened(false)
    setCelebrationKey((current) => current + 1)
    playChime('sparkle')
    navigate('surprise')
  }, [navigate, playChime])

  const value = useMemo(
    () => ({
      page,
      direction,
      navigate,
      nextPage,
      giftOpened,
      candlesLit,
      letterOpened,
      celebrationKey,
      openGift,
      blowCandles,
      relightCandles,
      resetCandles,
      openLetter,
      replay,
    }),
    [
      page,
      direction,
      navigate,
      nextPage,
      giftOpened,
      candlesLit,
      letterOpened,
      celebrationKey,
      openGift,
      blowCandles,
      relightCandles,
      resetCandles,
      openLetter,
      replay,
    ],
  )

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>
}

export function useExperience() {
  const value = useContext(ExperienceContext)
  if (!value) throw new Error('useExperience must be used inside ExperienceProvider')
  return value
}
