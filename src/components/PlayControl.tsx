import { motion, useReducedMotion } from 'framer-motion'

import { beatToVisualHz } from '../lib/visual'
import { ORB } from '../lib/palette'
import { PlayIcon, PauseIcon } from './icons'

interface Props {
  isPlaying: boolean
  beat: number
  onToggle: () => void
}

/** The central play/pause control, fused with a soft glow that breathes in
 *  sync with the beat while playing. */
export default function PlayControl({ isPlaying, beat, onToggle }: Props) {
  const reduced = useReducedMotion()
  const period = 1 / beatToVisualHz(beat)

  return (
    <div className="relative grid place-items-center">
      {isPlaying && !reduced && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute rounded-full"
          style={{
            width: 220,
            height: 220,
            background: `radial-gradient(circle, rgba(${ORB.breath},0.2), transparent 70%)`,
          }}
          animate={{ scale: [1, 1.22, 1], opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: period, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? 'Pause' : 'Play'}
        className="glass-panel relative grid h-28 w-28 place-items-center rounded-full text-foreground transition-transform duration-200 hover:scale-[1.03] active:scale-95 sm:h-32 sm:w-32"
      >
        {isPlaying ? (
          <PauseIcon className="h-9 w-9" />
        ) : (
          <PlayIcon className="h-9 w-9 translate-x-0.5" />
        )}
      </button>
    </div>
  )
}
