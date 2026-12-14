import type { CSSProperties, ReactNode } from 'react'
import { Heart, Sparkles, Star } from 'lucide-react'
import { cn } from '../../lib/utils'

type Tone = 'surprise' | 'wish' | 'story' | 'letter' | 'night'

const charms = [
  { kind: 'heart', top: '18%', left: '5%', size: 18, delay: '-1.4s', drift: '6px' },
  { kind: 'star', top: '31%', right: '7%', size: 15, delay: '-3.6s', drift: '-8px' },
  { kind: 'spark', top: '72%', left: '9%', size: 14, delay: '-5.2s', drift: '10px' },
  { kind: 'heart', bottom: '17%', right: '5%', size: 14, delay: '-2.4s', drift: '-7px' },
  { kind: 'spark', top: '12%', left: '42%', size: 11, delay: '-6.1s', drift: '5px' },
] as const

export function PageShell({
  tone,
  className,
  children,
}: {
  tone: Tone
  className?: string
  children: ReactNode
}) {
  return (
    <section className={cn('experience-page', `experience-page--${tone}`, className)}>
      <span className="page-aurora page-aurora--one" aria-hidden />
      <span className="page-aurora page-aurora--two" aria-hidden />
      <span className="page-grid" aria-hidden />
      {tone !== 'night' ? (
        <div className="page-charms" aria-hidden>
          {charms.map((charm, index) => {
            const Icon = charm.kind === 'heart' ? Heart : charm.kind === 'star' ? Star : Sparkles
            return (
              <span
                key={index}
                className="page-charm"
                style={{
                  top: 'top' in charm ? charm.top : undefined,
                  right: 'right' in charm ? charm.right : undefined,
                  bottom: 'bottom' in charm ? charm.bottom : undefined,
                  left: 'left' in charm ? charm.left : undefined,
                  '--drift': charm.drift,
                  animationDelay: charm.delay,
                } as CSSProperties}
              >
                <Icon size={charm.size} strokeWidth={1.15} fill={charm.kind === 'heart' ? 'currentColor' : 'none'} />
              </span>
            )
          })}
        </div>
      ) : null}
      {children}
    </section>
  )
}
