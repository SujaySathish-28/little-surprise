import { motion } from 'framer-motion'
import { Sparkle } from 'lucide-react'
import { site } from '../../data/site'
import { useExperience } from '../../context/ExperienceContext'
import { PAGE_ORDER, type PageId } from '../../lib/pages'
import { cn } from '../../lib/utils'
import { SoundToggle } from './SoundToggle'

export function Navbar({ ready }: { ready: boolean }) {
  const { page, navigate } = useExperience()
  const dark = page === 'finale'

  return (
    <motion.header
      className="top-nav"
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : -18 }}
      transition={{ duration: 1, delay: ready ? 0.25 : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container-elegant">
        <div className={cn('nav-inner nav-inner--page', dark && 'is-dark')}>
          <button
            type="button"
            onClick={() => navigate('surprise')}
            className="nav-brand text-left transition-opacity duration-300 hover:opacity-70"
            aria-label="Go to the surprise"
          >
            <span
              className={cn(
                'nav-brand-mark flex h-8 w-8 items-center justify-center rounded-full border',
                dark ? 'border-white/15 text-gold-soft' : 'border-ink/10 text-gold',
              )}
            >
              <Sparkle size={13} strokeWidth={1.2} />
            </span>
            <span className={dark ? 'text-cream/90' : 'text-ink/85'}>
              a little world{' '}
              <span className={cn('hidden italic sm:inline', dark ? 'text-cream/55' : 'text-plum/60')}>
                for you
              </span>
            </span>
          </button>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Birthday pages">
            {site.chapters.map((chapter) => {
              const target = chapter.id as PageId
              const active = page === target
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => navigate(target)}
                  aria-current={active ? 'page' : undefined}
                  className={cn('nav-link', active && 'is-active')}
                >
                  {chapter.label}
                </button>
              )
            })}
          </nav>

          <nav className="nav-dots lg:hidden" aria-label="Birthday pages">
            {PAGE_ORDER.map((id, index) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={cn('nav-dot', page === id && 'is-active')}
                aria-label={`Go to page ${index + 1}: ${site.chapters[index].label}`}
                aria-current={page === id ? 'page' : undefined}
              />
            ))}
          </nav>

          <SoundToggle tone={dark ? 'dark' : 'light'} />
        </div>
      </div>
    </motion.header>
  )
}
