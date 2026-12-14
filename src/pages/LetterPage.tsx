import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Heart, Mail, Sparkles } from 'lucide-react'
import { site } from '../data/site'
import { useExperience } from '../context/ExperienceContext'
import { MagicButton } from '../components/ui/MagicButton'
import { PageShell } from '../components/ui/PageShell'

const ease = [0.22, 1, 0.36, 1] as const

function useTypewriter(text: string, active: boolean, speed = 42) {
  const [typed, setTyped] = useState('')
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!active) {
      setTyped('')
      return
    }
    if (reduceMotion) {
      setTyped(text)
      return
    }

    let index = 0
    let timeout: number
    setTyped('')
    const start = window.setTimeout(function typeNext() {
      index += 1
      setTyped(text.slice(0, index))
      if (index < text.length) timeout = window.setTimeout(typeNext, speed)
    }, 450)

    return () => {
      window.clearTimeout(start)
      window.clearTimeout(timeout)
    }
  }, [active, reduceMotion, speed, text])

  return { typed, complete: typed.length === text.length }
}

export function LetterPage() {
  const { letterOpened, openLetter, navigate } = useExperience()
  const reduceMotion = useReducedMotion()
  const { typed, complete } = useTypewriter(site.letter.salutation, letterOpened)

  return (
    <PageShell tone="letter" className="letter-page">
      <div className="page-pad letter-page-grid">
        <motion.header
          className="letter-page-header"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.1, ease }}
        >
          <p className="eyebrow justify-center text-plum/55">{site.letter.chapter}</p>
          <h1 className="letter-page-title">
            {site.letter.title} <em>{site.letter.titleAccent}</em>
          </h1>
          <p className="letter-page-lede">{site.letter.eyebrow}</p>
        </motion.header>

        <div className="letter-page-stage">
          <AnimatePresence mode="wait">
            {!letterOpened ? (
              <motion.div
                key="sealed"
                className="letter-envelope-stage"
                initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -18, rotateX: 12, scale: 1.03 }}
                transition={{ duration: 0.7, ease }}
              >
                <div className="envelope letter-page-envelope">
                  <div className="envelope-body">
                    <div className="envelope-paper-edge" />
                    <div className="envelope-flap" />
                    <div className="envelope-label">
                      <p className="envelope-label-title">{site.letter.salutation}</p>
                      <p className="envelope-label-subtitle">{site.letter.envelopeKicker}</p>
                    </div>
                    <span className="wax-seal" aria-hidden>
                      <Heart size={20} fill="currentColor" strokeWidth={0} />
                    </span>
                  </div>
                </div>
                <p className="letter-page-opening">
                  <Sparkles size={12} className="text-gold" />
                  sealed with a little love
                </p>
              </motion.div>
            ) : (
              <motion.article
                key="letter"
                className="letter-paper page-letter-paper"
                initial={reduceMotion ? false : { opacity: 0, y: 35, rotateX: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: 20 }}
                transition={{ duration: 0.9, ease }}
                style={{ transformPerspective: 1400 }}
              >
                <div className="letter-paper-inner" aria-hidden />
                <div className="letter-copy page-letter-copy">
                  <div className="page-letter-meta">
                    <span>
                      <Mail size={11} strokeWidth={1.4} />
                      a letter for you
                    </span>
                    <span className="font-hand text-plum/42">
                      with all my love <Heart size={11} fill="currentColor" strokeWidth={0} className="text-rose/80" />
                    </span>
                  </div>

                  <p className="letter-salutation">
                    <span className="sr-only">{site.letter.salutation}</span>
                    <span aria-hidden>{typed}</span>
                    {!complete ? <span className="type-caret" aria-hidden /> : null}
                  </p>

                  <div className="letter-body page-letter-body">
                    {site.letter.paragraphs.map((paragraph, index) => (
                      <motion.p
                        key={paragraph}
                        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.75, delay: 0.5 + index * 0.12, ease }}
                      >
                        {paragraph}
                      </motion.p>
                    ))}
                  </div>

                  <motion.div
                    className="page-letter-close"
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 1.05, ease }}
                  >
                    <p className="page-letter-birthday">
                      {site.letter.closing}
                      <Heart size="0.32em" fill="currentColor" strokeWidth={0} className="ml-2 inline-block align-[0.05em] text-rose" aria-hidden />
                    </p>
                    <p className="letter-signature">{site.signature}</p>
                  </motion.div>

                  <motion.p
                    className="letter-paper-note page-letter-ps"
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 1.35 }}
                  >
                    {site.letter.ps}
                  </motion.p>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>

        <motion.div
          className="letter-page-footer"
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease }}
        >
          <MagicButton
            onClick={() => (letterOpened ? navigate('finale') : openLetter())}
            icon={
              letterOpened ? (
                <Sparkles size={15} strokeWidth={1.4} />
              ) : (
                <Mail size={15} strokeWidth={1.4} />
              )
            }
            trailingIcon={<ArrowRight size={15} strokeWidth={1.5} />}
            ariaLabel={letterOpened ? 'Continue to the birthday finale' : 'Open the birthday letter'}
          >
            {letterOpened ? site.letter.next : site.letter.openButton}
          </MagicButton>
          <div className="page-step page-step--center">
            <span>04</span>
            <span className="page-step-line" />
            <span>A Letter</span>
          </div>
        </motion.div>
      </div>
    </PageShell>
  )
}
