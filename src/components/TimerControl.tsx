import { TIMER_OPTIONS } from '../lib/constants'
import { formatClock } from '../lib/visual'

interface Props {
  durationMin: number
  onChange: (min: number) => void
  remaining: number | null
  isPlaying: boolean
}

export default function TimerControl({ durationMin, onChange, remaining, isPlaying }: Props) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div
        role="group"
        aria-label="Session timer, in minutes"
        className="glass-soft inline-flex rounded-full p-1"
      >
        {TIMER_OPTIONS.map((min) => {
          const selected = durationMin === min
          return (
            <button
              key={min}
              type="button"
              onClick={() => onChange(min)}
              aria-pressed={selected}
              className={`rounded-full px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                selected ? 'bg-[var(--glass-strong)] text-foreground' : 'text-dim hover:text-muted'
              }`}
            >
              {min === 0 ? 'Off' : min}
            </button>
          )
        })}
      </div>

      {durationMin > 0 && (
        <p className="label-mono">
          {isPlaying && remaining !== null
            ? `${formatClock(remaining)} left`
            : `${durationMin} min session`}
        </p>
      )}
    </div>
  )
}
