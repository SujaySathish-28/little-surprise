import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Sparkles, Wind, ArrowRight } from 'lucide-react'
import { site } from '../data/site'
import { useExperience } from '../context/ExperienceContext'
import { CakeScene } from '../components/scenes/CakeScene'
import { MagicButton } from '../components/ui/MagicButton'
import { PageShell } from '../components/ui/PageShell'
import { SceneBoundary } from '../components/ui/SceneBoundary'

const ease = [0.22, 1, 0.36, 1] as const

export function WishPage() {
  const { candlesLit, blowCandles, resetCandles, navigate } = useExperience()
  const reduceMotion = useReducedMotion()
  const [advancing, setAdvancing] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    resetCandles()
  }, [resetCandles])

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const handleBlow = () => {
    if (!candlesLit || advancing) return
    setAdvancing(true)
    blowCandles()
    timer.current = window.setTimeout(() => navigate('story'), reduceMotion ? 700 : 2600)
  }

  return (
    <PageShell tone="wish" className="wish-page">
      <div className="page-pad wish-page-grid">
        <motion.div
          className="wish-page-copy"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.16, ease }}
        >
          <p className="eyebrow justify-center text-plum/55 lg:justify-start">{site.cake.chapter}</p>

          <h1 className="wish-page-title">
            {site.cake.title}
            <br />
            <em>{site.cake.titleAccent}</em>
          </h1>

          <p className="wish-page-lede">{site.cake.intro}</p>

          <div className="wish-page-note">
            <span className="h-px w-7 bg-gold/50" />
            <Sparkles size={12} className="text-gold" strokeWidth={1.3} />
            <span className="font-hand text-lg">
              {candlesLit ? 'one wish can change everything' : 'the stars are listening'}
            </span>
          </div>

          <motion.div
            className="wish-page-action"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease }}
            aria-live="polite"
          >
            {candlesLit ? (
              <div className="flex flex-col items-center gap-3 lg:items-start">
                <MagicButton
                  onClick={handleBlow}
                  disabled={advancing}
                  icon={advancing ? <Sparkles size={16} className="animate-spin [animation-duration:4s]" /> : <Wind size={17} strokeWidth={1.5} />}
                  ariaLabel="Blow out the birthday candles"
                >
                  {advancing ? site.cake.buttonBlowing : site.cake.button}
                </MagicButton>
                <span className="wish-page-whisper">go on, make it a good one…</span>
              </div>
            ) : (
              <div role="status" className="wish-page-wish">
                <span className="wish-page-wish-icon">
                  <Sparkles size={15} strokeWidth={1.3} />
                </span>
                <div>
                  <p className="wish-page-wish-kicker">wish received, with love</p>
                  <p className="wish-page-wish-title">{site.cake.afterTitle}</p>
                  <p className="wish-page-wish-text">{site.cake.afterText}</p>
                  <span className="wish-page-next">
                    <span className="wish-page-next-dot" />
                    {site.cake.nextHint}
                  </span>
                  <button
                    type="button"
                    className="wish-page-continue"
                    onClick={() => navigate('story')}
                  >
                    Continue to our story
                    <ArrowRight size={12} strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            )}
          </motion.div>

          <div className="page-step">
            <span>02</span>
            <span className="page-step-line" />
            <span>The Wish</span>
          </div>
        </motion.div>

        <motion.div
          className="wish-page-stage"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.3, delay: 0.3, ease }}
        >
          <div className="cake-glow cake-glow--page" aria-hidden />
          <div className="cake-ring cake-ring--page" aria-hidden />
          <div className="cake-scene-holder">
            <SceneBoundary
              fallback={
                <div className="flex h-full items-center justify-center p-8">
                  <div className="flex h-52 w-52 items-center justify-center rounded-full bg-gradient-to-br from-blush/80 via-cream to-lavender/60 shadow-soft">
                    <Sparkles size={44} className="text-gold/70" strokeWidth={1} />
                  </div>
                </div>
              }
            >
              <CakeScene lit={candlesLit} onBlow={handleBlow} />
            </SceneBoundary>
          </div>
          <motion.div
            className="wish-ribbon wish-ribbon--page"
            animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sparkles size={11} strokeWidth={1.4} className="text-gold" />
            {candlesLit ? site.cake.hintLit : site.cake.hintOut}
          </motion.div>
        </motion.div>
      </div>
    </PageShell>
  )
}
