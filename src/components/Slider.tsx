interface Props {
  id: string
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  displayValue: string
  warn?: boolean
  warnText?: string
}

/** Accessible labelled range slider with a live value read-out. */
export default function Slider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  displayValue,
  warn = false,
  warnText,
}: Props) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm text-muted">
          {label}
        </label>
        <span className="font-mono text-sm tabular-nums text-foreground">{displayValue}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="drift-range w-full"
        aria-valuetext={displayValue}
        aria-describedby={warn && warnText ? `${id}-warn` : undefined}
      />
      {warn && warnText && (
        <p id={`${id}-warn`} role="status" className="mt-2 text-xs text-amber-300/80">
          {warnText}
        </p>
      )}
    </div>
  )
}
