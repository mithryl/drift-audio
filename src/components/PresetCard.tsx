import { motion } from 'framer-motion'

import type { Preset } from '../types'
import { fadeUp } from '../lib/motion'
import { CloseIcon } from './icons'

interface Props {
  preset: Preset
  active: boolean
  onSelect: () => void
  onDelete?: () => void
}

export default function PresetCard({
  preset,
  active,
  onSelect,
  onDelete,
}: Props) {
  return (
    <motion.div variants={fadeUp} className="relative">
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className={`glass-soft flex h-full w-full flex-col items-start rounded-2xl px-4 py-3.5 pr-10 text-left transition-all duration-200 hover:-translate-y-0.5 ${
          active
            ? 'bg-[var(--glass-strong)] ring-1 ring-accent/55'
            : 'hover:bg-[var(--glass-strong)]'
        }`}
      >
        <span className={`text-[15px] font-medium ${active ? 'text-foreground' : 'text-foreground/90'}`}>
          {preset.name}
        </span>
        <span className="label-mono mt-1.5 !tracking-[0.16em] text-accent/85">
          {preset.bandLabel} · {preset.beat} Hz
        </span>
        <span className="mt-1.5 text-[13px] leading-snug text-muted">{preset.description}</span>
      </button>

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete preset ${preset.name}`}
          className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full text-dim transition-colors hover:text-foreground"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </motion.div>
  )
}
