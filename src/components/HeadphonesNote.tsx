import { HeadphonesIcon } from './icons'

/** Persistent, tasteful reminder that the effect needs stereo headphones. */
export default function HeadphonesNote() {
  return (
    <div className="glass-soft inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-muted">
      <HeadphonesIcon className="h-3.5 w-3.5 text-accent" />
      <span>Best with stereo headphones</span>
    </div>
  )
}
