import { motion, useReducedMotion } from 'framer-motion'
import { MagicButton } from './ui/MagicButton'

type BirthdayIntroProps = {
  onContinue: () => void
}

export function BirthdayIntro({ onContinue }: BirthdayIntroProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className="birthday-intro-page"
      initial="hidden"
      animate="visible"
      exit="hidden"
      transition={{ duration: reduceMotion ? 0.1 : 0.8 }}
    >
      <div className="intro-content">
        <p className="intro-subtitle">Happy Birthday!</p>
        <h1 className="intro-title">
          Hey
          <br />
          Birthday Girl
        </h1>
        <p className="intro-message">
          its your birthday today.. your brother has a small thing for you
        </p>
        <div className="intro-actions">
          {reduceMotion ? (
            <MagicButton onClick={onContinue} ariaLabel="Continue to the surprise">
              Continue
            </MagicButton>
          ) : (
            <motion.span
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            >
              <MagicButton onClick={onContinue} ariaLabel="Continue to the surprise">
                Continue
              </MagicButton>
            </motion.span>
          )}
        </div>
      </div>
    </motion.div>
  )
}