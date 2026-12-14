import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

export function LoadingScreen({ visible }: { visible: boolean }) {
  const reduceMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="loading-screen fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-cream"
          initial={{ opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(14px)' }}
          transition={{ duration: reduceMotion ? 0.01 : 1.1, ease: [0.65, 0, 0.35, 1] }}
          role="status"
          aria-live="polite"
          aria-label="A little world is being made for you"
        >
          <div className="loader-aurora loader-aurora--one" aria-hidden />
          <div className="loader-aurora loader-aurora--two" aria-hidden />
          <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_center,white_1px,transparent_1px)] [background-size:44px_44px]" aria-hidden />

          <div className="relative z-10 flex -translate-y-5 flex-col items-center px-6 text-center">
            <motion.div
              className="relative mb-8 flex h-24 w-24 items-center justify-center"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.span
                className="absolute inset-0 rounded-full border border-gold/40"
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              />
              <span className="absolute inset-[9px] rounded-full border border-blush/50" />
              <Sparkles size={28} className="text-gold" strokeWidth={1.1} />
            </motion.div>

            <motion.p
              className="mb-4 text-[0.62rem] font-semibold uppercase tracking-[0.34em] text-plum/55"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.9 }}
            >
              A little world
            </motion.p>
            <motion.h2
              className="font-display text-[clamp(2rem,5vw,3.4rem)] font-light leading-[1.03] tracking-[-0.02em] text-ink"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 1 }}
            >
              is being made <em className="text-plum/80">just for you.</em>
            </motion.h2>
            <motion.p
              className="mt-5 font-hand text-xl text-plum/65"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 1 }}
            >
              the candles are being lit...
            </motion.p>

            <div className="mt-10 h-px w-48 overflow-hidden rounded-full bg-plum/10">
              <motion.span
                className="loader-line block h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-gold to-transparent"
                animate={reduceMotion ? undefined : { x: ['-100%', '210%'] }}
                transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
