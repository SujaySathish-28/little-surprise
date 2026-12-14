import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type MagicButtonProps = {
  children: ReactNode
  onClick?: () => void
  variant?: 'plum' | 'cream' | 'ghost'
  icon?: ReactNode
  trailingIcon?: ReactNode
  className?: string
  type?: 'button' | 'submit'
  ariaLabel?: string
  disabled?: boolean
}

const variantClasses = {
  plum:
    'border-gold/30 bg-plum text-cream shadow-[0_18px_48px_-18px_rgba(83,48,62,0.65)] hover:border-gold/60',
  cream:
    'border-white/55 bg-cream/95 text-ink shadow-[0_18px_48px_-18px_rgba(14,11,26,0.55)] hover:bg-white',
  ghost:
    'border-ink/20 bg-white/20 text-ink backdrop-blur-md hover:border-ink/40 hover:bg-white/35',
} as const

export function MagicButton({
  children,
  onClick,
  variant = 'plum',
  icon,
  trailingIcon,
  className,
  type = 'button',
  ariaLabel,
  disabled,
}: MagicButtonProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      whileTap={reduceMotion ? undefined : { scale: 0.975 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      className={cn(
        'magic-button group relative inline-flex min-h-14 items-center justify-center gap-3 overflow-hidden rounded-full border px-7 py-3.5 font-sans text-[0.72rem] font-semibold uppercase tracking-[0.22em] transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-55 sm:px-9',
        variantClasses[variant],
        className,
      )}
    >
      <span className="button-shine pointer-events-none absolute inset-0 -translate-x-full" aria-hidden />
      {icon ? <span className="relative z-10 shrink-0">{icon}</span> : null}
      <span className="relative z-10">{children}</span>
      {trailingIcon ? (
        <span className="relative z-10 ml-0.5 shrink-0 transition-transform duration-500 group-hover:translate-x-0.5">
          {trailingIcon}
        </span>
      ) : null}
    </motion.button>
  )
}
