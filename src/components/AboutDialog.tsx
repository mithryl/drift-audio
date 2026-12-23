import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import { easeOutExpo } from '../lib/motion'
import { CloseIcon, HeadphonesIcon } from './icons'

interface Props {
  open: boolean
  onClose: () => void
}

/** Honest "about the science" dialog. No health or treatment claims. */
export default function AboutDialog({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const previouslyFocused = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    previouslyFocused.current = document.activeElement as HTMLElement | null
    closeRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      // Trap focus inside the dialog.
      const panel = panelRef.current
      if (!panel) return
      const focusables = panel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      if (focusables.length === 0) {
        e.preventDefault()
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement
      if (e.shiftKey) {
        if (active === first || !panel.contains(active)) {
          e.preventDefault()
          last.focus()
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previouslyFocused.current?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-title"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.32, ease: easeOutExpo }}
            className="glass-panel relative z-10 w-full max-w-lg rounded-3xl p-6 sm:p-8"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-dim transition-colors hover:text-foreground"
            >
              <CloseIcon className="h-4 w-4" />
            </button>

            <h2 id="about-title" className="text-xl font-semibold tracking-tight text-foreground">
              About Drift
            </h2>

            <div className="mt-4 space-y-3.5 text-[14px] leading-relaxed text-muted">
              <p>
                Drift plays binaural beats: two slightly different tones, one in each ear, that your
                brain blends into a third, slow pulsing beat. The beat only appears with stereo
                headphones, because each ear needs its own tone.
              </p>
              <p>
                The science is genuinely mixed. Some controlled studies report real effects on
                relaxation, focus, working memory, and stress at specific frequencies. Many other
                studies find no measurable change at all. So treat Drift as a calm tool that some
                people find useful, not as something proven to work for everyone.
              </p>
              <p className="text-foreground/80">
                Drift makes no health claims and is not a medical device or a treatment for any
                condition. If a sound is ever uncomfortable, stop and lower the volume. If you have
                a seizure disorder or any condition affected by sound, check with a clinician first.
              </p>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-rule pt-4 text-xs text-dim">
              <HeadphonesIcon className="h-3.5 w-3.5 text-accent" />
              <span>Headphones required. Start the volume low.</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
