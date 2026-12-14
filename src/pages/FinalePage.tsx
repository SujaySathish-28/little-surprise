import { motion, useReducedMotion } from 'framer-motion'
import { Heart, RotateCcw, Sparkles } from 'lucide-react'
import { site } from '../data/site'
import { useExperience } from '../context/ExperienceContext'
import { FinaleScene } from '../components/scenes/FinaleScene'
import { MagicButton } from '../components/ui/MagicButton'
import { PageShell } from '../components/ui/PageShell'
import { SceneBoundary } from '../components/ui/SceneBoundary'

const ease = [0.22, 1, 0.36, 1] as const

export function FinalePage() {
  const { replay } = useExperience()
  const reduceMotion = useReducedMotion()

  return (
    <PageShell tone="night" className="finale-page">
      <div className="finale-page-scene">
        <SceneBoundary
          fallback={
            <div className="h-full w-full bg-[radial-gradient(circle_at_60%_20%,rgba(234,217,183,0.22),transparent_35%),radial-gradient(circle_at_20%_80%,rgba(183,154,197,0.18),transparent_40%)]" />
          }
        >
          <FinaleScene />
        </SceneBoundary>
      </div>

      <div className="finale-moon finale-moon--page" aria-hidden />
      <span className="shooting-star shooting-star--one" aria-hidden />
      <span className="shooting-star shooting-star--two" aria-hidden />

      <div className="page-pad finale-page-content">
        <motion.p
          className="eyebrow justify-center text-gold-soft/72"
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35, ease }}
        >
          {site.finale.eyebrow}
          <Sparkles size={12} strokeWidth={1.2} className="text-gold-soft" />
        </motion.p>

        <motion.div
          className="finale-page-main"
          initial={reduceMotion ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.5, ease }}
        >
          <div className="finale-divider finale-divider--page" aria-hidden />
          <h1 className="finale-title display-title text-cream">
            {site.finale.title}
            <br />
            <em>{site.finale.titleAccent}</em>
          </h1>
          <div className="finale-ornament" aria-hidden>
            <span />
            <Sparkles size={12} strokeWidth={1.25} />
            <span />
          </div>
          <p className="finale-copy">{site.finale.message}</p>
          <div className="finale-page-action">
            <MagicButton
              onClick={replay}
              variant="cream"
              icon={<RotateCcw size={15} strokeWidth={1.5} />}
              trailingIcon={<Heart size={14} fill="currentColor" strokeWidth={0} className="text-rose" />}
              ariaLabel="Replay the birthday experience from the beginning"
            >
              {site.finale.button}
            </MagicButton>
          </div>
        </motion.div>

        <motion.footer
          className="finale-page-footer"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1, ease }}
        >
          <div className="page-step page-step--dark page-step--center">
            <span>05</span>
            <span className="page-step-line" />
            <span>The Sky</span>
          </div>
          <p>{site.finale.footnote}</p>
        </motion.footer>
      </div>
    </PageShell>
  )
}
