import { motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { useSound } from '../../context/SoundContext'
import { cn } from '../../lib/utils'

export function SoundToggle({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { enabled, toggleSound } = useSound()

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={enabled}
      aria-label={enabled ? 'Turn ambient music off' : 'Turn ambient music on'}
      className={cn(
        'group flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] backdrop-blur-xl transition-all duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold',
        tone === 'dark'
          ? 'border-white/20 bg-white/10 text-cream/80 hover:border-gold/40 hover:text-cream'
          : 'border-ink/10 bg-white/35 text-ink/65 hover:border-gold/50 hover:text-ink',
        enabled && 'border-gold/40 text-gold',
      )}
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        {enabled ? <Volume2 size={14} strokeWidth={1.6} /> : <VolumeX size={14} strokeWidth={1.6} />}
        {enabled ? (
          <motion.span
            className="absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full bg-gold"
            animate={{ opacity: [0.35, 1, 0.35], scale: [0.8, 1.1, 0.8] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        ) : null}
      </span>
      <span className="hidden sm:inline">{enabled ? 'Sound on' : 'Sound off'}</span>
    </button>
  )
}
