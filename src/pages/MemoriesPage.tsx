import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Heart, Sparkles } from 'lucide-react'
import { site } from '../data/site'
import { photoSources } from '../data/photos'
import { useExperience } from '../context/ExperienceContext'
import { MagicButton } from '../components/ui/MagicButton'
import { PageShell } from '../components/ui/PageShell'

const ease = [0.22, 1, 0.36, 1] as const

type MemoryView = {
  image: string
  alt: string
  eyebrow: string
  caption: string
}

function buildMemories(): MemoryView[] {
  return photoSources.map((image, index) => {
    const custom = site.memoryCards[index]
    return {
      image,
      alt: custom?.alt ?? 'A favourite memory together',
      eyebrow: custom?.eyebrow ?? `A little more us ${String(index + 1).padStart(2, '0')}`,
      caption: custom?.caption ?? 'Worth remembering.',
    }
  })
}

export function MemoriesPage() {
  const { navigate } = useExperience()
  const reduceMotion = useReducedMotion()
  const memories = useMemo(buildMemories, [])
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)

  const move = useCallback(
    (step: number) => {
      if (memories.length < 2) return
      setDirection(step)
      setIndex((current) => (current + step + memories.length) % memories.length)
    },
    [memories.length],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') move(1)
      if (event.key === 'ArrowLeft') move(-1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [move])

  const active = memories[index]
  const current = active ? String(index + 1).padStart(2, '0') : '00'
  const total = String(memories.length).padStart(2, '0')

  return (
    <PageShell tone="story" className="story-page">
      <div className="page-pad story-page-grid">
        <motion.div
          className="story-page-copy"
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.14, ease }}
        >
          <p className="eyebrow text-plum/55">{site.memories.chapter}</p>
          <h1 className="story-page-title">
            {site.memories.title}
            <br />
            <em>{site.memories.titleAccent}</em>
          </h1>
          <p className="story-page-lede">{site.memories.intro}</p>

          <div className="story-page-controls">
            <button type="button" className="story-arrow" onClick={() => move(-1)} aria-label="Previous memory">
              <ArrowLeft size={17} strokeWidth={1.4} />
            </button>
            <div className="story-count" aria-live="polite">
              <span>{current}</span>
              <span className="story-count-line" />
              <span>{total}</span>
            </div>
            <button type="button" className="story-arrow" onClick={() => move(1)} aria-label="Next memory">
              <ArrowRight size={17} strokeWidth={1.4} />
            </button>
          </div>
        </motion.div>

        <motion.div
          className="story-page-stage"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.92, rotate: 1.5 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.25, delay: 0.22, ease }}
        >
          <div className="story-photo-stack" aria-live="polite">
            <span className="story-photo-back story-photo-back--one" aria-hidden />
            <span className="story-photo-back story-photo-back--two" aria-hidden />
            <div className="story-photo-frame">
              <AnimatePresence initial={false} mode="wait" custom={direction}>
                {active ? (
                  <motion.figure
                    custom={direction}
                    initial={reduceMotion ? false : { opacity: 0, x: direction * 60, rotate: direction * 2.5, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0, x: direction * -45, rotate: direction * -1.8, scale: 0.97 }}
                    transition={{ duration: 0.6, ease }}
                    className="story-photo"
                  >
                    <img src={active.image} alt={active.alt} draggable={false} />
                    <figcaption>
                      <span className="story-photo-index">Memory {current}</span>
                      <span className="story-photo-caption">{active.caption}</span>
                    </figcaption>
                  </motion.figure>
                ) : (
                  <div className="story-photo story-photo--empty">
                    <Sparkles size={30} strokeWidth={1.1} />
                    <p>Add your photos to</p>
                    <code>src/assets/photos</code>
                  </div>
                )}
              </AnimatePresence>
              <span className="story-photo-tape" aria-hidden />
            </div>
          </div>

          {active ? (
            <motion.div
              className="story-photo-note"
              
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              <span className="story-note-mark">“</span>
              
              <span className="story-note-heart">
                <Heart size={11} fill="currentColor" strokeWidth={0} />
              </span>
            </motion.div>
          ) : null}
        </motion.div>

        <motion.div
          className="story-page-cta"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease }}
        >
          <MagicButton
            onClick={() => navigate('letter')}
            icon={<Heart size={15} fill="currentColor" strokeWidth={0} />}
            trailingIcon={<ArrowRight size={15} strokeWidth={1.5} />}
            ariaLabel="Continue to the birthday letter"
          >
            {site.memories.button}
          </MagicButton>
          <span className="font-hand text-lg text-plum/45">{site.memories.footer}</span>
          <div className="page-step">
            <span>03</span>
            <span className="page-step-line" />
            <span>Our Story</span>
          </div>
        </motion.div>
      </div>
    </PageShell>
  )
}
