import { useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { site } from './data/site'
import { usePageReady } from './hooks/usePageReady'
import { SoundProvider } from './context/SoundContext'
import { ExperienceProvider, useExperience } from './context/ExperienceContext'
import { LoadingScreen } from './components/ui/LoadingScreen'
import { Navbar } from './components/ui/Navbar'
import { CursorGlow } from './components/ui/CursorGlow'
import { CelebrationCanvas } from './components/ui/CelebrationCanvas'
import { GiftPage } from './pages/GiftPage'
import { WishPage } from './pages/WishPage'
import { MemoriesPage } from './pages/MemoriesPage'
import { LetterPage } from './pages/LetterPage'
import { FinalePage } from './pages/FinalePage'
import { PAGE_ORDER, pageIndex } from './lib/pages'

const ease = [0.22, 1, 0.36, 1] as const

const pageVariants = {
  initial: (direction: number) => ({
    opacity: 0,
    x: direction * 38,
    filter: 'blur(9px)',
  }),
  enter: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, ease },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -32,
    filter: 'blur(8px)',
    transition: { duration: 0.4, ease },
  }),
}

const pages = {
  surprise: GiftPage,
  wish: WishPage,
  story: MemoriesPage,
  letter: LetterPage,
  finale: FinalePage,
} as const

function Experience() {
  const ready = usePageReady() === 'ready'
  const reduceMotion = useReducedMotion()
  const { page, direction, celebrationKey } = useExperience()
  const liveRef = useRef<HTMLDivElement>(null)
  const ActivePage = pages[page]

  useEffect(() => {
    document.body.classList.toggle('is-loading', !ready)
    return () => document.body.classList.remove('is-loading')
  }, [ready])

  useEffect(() => {
    document.title = `${site.chapters[pageIndex(page)].shortLabel} · A Little World For You`
    if (liveRef.current) {
      liveRef.current.textContent = `Page ${pageIndex(page) + 1} of ${PAGE_ORDER.length}: ${site.chapters[pageIndex(page)].label}`
    }
  }, [page])

  const reducedVariants = useMemo(
    () => ({
      initial: { opacity: 0 },
      enter: { opacity: 1, transition: { duration: 0.01 } },
      exit: { opacity: 0, transition: { duration: 0.01 } },
    }),
    [],
  )

  return (
    <>
      <LoadingScreen visible={!ready} />
      <Navbar ready={ready} />
      <CursorGlow />
      <CelebrationCanvas celebrationKey={celebrationKey} />
      <div ref={liveRef} className="sr-only" aria-live="polite" />

      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.main
          key={page}
          id="main-content"
          className="page-viewport"
          custom={direction}
          variants={reduceMotion ? reducedVariants : pageVariants}
          initial="initial"
          animate="enter"
          exit="exit"
        >
          <ActivePage />
        </motion.main>
      </AnimatePresence>
    </>
  )
}

export function App() {
  return (
    <SoundProvider>
      <ExperienceProvider>
        <Experience />
      </ExperienceProvider>
    </SoundProvider>
  )
}
