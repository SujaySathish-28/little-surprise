import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Gift, Heart, Sparkles } from 'lucide-react'
import { site } from '../data/site'
import { useExperience } from '../context/ExperienceContext'
import { GiftScene } from '../components/scenes/GiftScene'
import { MagicButton } from '../components/ui/MagicButton'
import { PageShell } from '../components/ui/PageShell'
import { SceneBoundary } from '../components/ui/SceneBoundary'
import { BirthdayIntro } from '../components/BirthdayIntro'

const ease = [0.22, 1, 0.36, 1] as const

const nameParts = site.sister.trim().split(/\s+/)
const nameLast = nameParts[nameParts.length - 1]
const nameLead = nameParts.slice(0, -1).join(' ')

const reveal = {
  hidden: { opacity: 0, y: 26 },
  show: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 1, delay: 0.18 + index * 0.1, ease },
  }),
}

export function GiftPage() {
  const { giftOpened, openGift, navigate } = useExperience()
  const reduceMotion = useReducedMotion()
  const [opening, setOpening] = useState(false)
  const [introCompleted, setIntroCompleted] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const handleOpen = () => {
    if (opening) return
    if (giftOpened) {
      navigate('wish')
      return
    }
    setOpening(true)
    openGift()
    timer.current = window.setTimeout(() => navigate('wish'), reduceMotion ? 600 : 2050)
  }

  const handleIntroContinue = () => {
    setIntroCompleted(true)
    navigate('wish')
  }

  return (
    <PageShell tone="surprise" className="gift-page">
      <div className="page-pad gift-page-grid">
        <div className="gift-page-copy">
          <motion.p className="eyebrow text-plum/55" custom={0} variants={reveal} initial="hidden" animate="show">
            {site.hero.eyebrow}
            <Sparkles size={12} className="text-gold" strokeWidth={1.25} />
          </motion.p>

          <motion.div className="gift-page-title-wrap" custom={1} variants={reveal} initial="hidden" animate="show">
            <span className="gift-page-hello">{site.hero.openingWord}</span>
            <h1 className="gift-page-title">
              {nameLead ? `${nameLead} ` : ''}
              <em>{nameLast}</em>
              <Heart className="gift-page-heart" fill="currentColor" strokeWidth={0} aria-hidden />
            </h1>
          </motion.div>

          <motion.p className="gift-page-lede" custom={2} variants={reveal} initial="hidden" animate="show">
            {site.hero.intro}
          </motion.p>

          <motion.div className="gift-page-action" custom={3} variants={reveal} initial="hidden" animate="show">
            <MagicButton
              onClick={handleOpen}
              disabled={opening}
              icon={
                opening ? (
                  <Sparkles size={16} strokeWidth={1.5} className="animate-spin [animation-duration:4s]" />
                ) : (
                  <Gift size={16} strokeWidth={1.5} />
                )
              }
              trailingIcon={<ArrowRight size={15} strokeWidth={1.5} />}
              ariaLabel={giftOpened ? 'Continue to the birthday wish' : 'Open your birthday surprise'}
            >
              {opening ? site.hero.buttonOpening : giftOpened ? 'Continue to the Wish' : site.hero.button}
            </MagicButton>
            <span className="gift-page-hint">
              {opening ? 'the ribbon is loosening…' : 'best enjoyed with the sound on'}
            </span>
          </motion.div>

          <motion.div className="page-step" custom={4} variants={reveal} initial="hidden" animate="show">
            <span>01</span>
            <span className="page-step-line" />
            <span>The Surprise</span>
          </motion.div>
        </div>

        {giftOpened && !introCompleted ? (
          <BirthdayIntro
            onContinue={handleIntroContinue}
          />
        ) : null}
        <motion.div
          className="gift-page-visual"
          initial={{ opacity: 0, scale: 0.88, y: 26 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.5, delay: 0.28, ease }}
        >
          <div className="gift-page-halo" aria-hidden />
          <div className="gift-orbit gift-orbit--page" aria-hidden />
          <div className="gift-tag" aria-hidden style={{ opacity: giftOpened ? 0 : 1, transition: 'opacity .6s' }}>
            <span className="gift-tag-string" />
            <span className="gift-tag-card">
              <span>for you, always</span>
            </span>
          </div>
          <div className="gift-scene-holder">
            <SceneBoundary
              fallback={
                <div className="flex h-full items-center justify-center">
                  <div className="relative flex h-48 w-48 items-center justify-center rounded-[2.6rem] border border-gold/25 bg-gradient-to-br from-blush/80 to-cream shadow-soft">
                    <Gift size={66} className="text-plum/70" strokeWidth={1} />
                  </div>
                </div>
              }
            >
              <GiftScene opened={giftOpened} />
            </SceneBoundary>
          </div>
          <span className="gift-page-flourish gift-page-flourish--left" aria-hidden>
            <Sparkles size={16} strokeWidth={1.1} />
          </span>
          <span className="gift-page-flourish gift-page-flourish--right" aria-hidden>
            <StarGlyph />
          </span>
        </motion.div>
      </div>
    </PageShell>
  )
}

function StarGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden>
      <path d="M12 2.5l1.9 6.7L20.5 12l-6.6 1.8L12 21.5l-1.9-7.7L3.5 12l6.6-2.8L12 2.5z" fill="currentColor" />
    </svg>
  )
}
