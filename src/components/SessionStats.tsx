interface Props {
  totalSeconds: number
  streak: number
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-mono text-lg tabular-nums text-foreground">{value}</span>
      <span className="label-mono mt-1">{label}</span>
    </div>
  )
}

/** Subtle, optional session stats. */
export default function SessionStats({ totalSeconds, streak }: Props) {
  const minutes = Math.floor(totalSeconds / 60)
  return (
    <div className="flex items-center justify-center gap-10">
      <Stat value={`${minutes}`} label="Total minutes" />
      <Stat value={`${streak}`} label="Day streak" />
    </div>
  )
}
