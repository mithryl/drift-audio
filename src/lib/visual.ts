import { BEAT_MAX, BEAT_MIN } from './constants'

/**
 * Map a beat frequency (1..40 Hz) to a calm visual pulse rate, in Hz.
 *
 * The orb must never literally flash at the beat frequency: visual flicker in
 * roughly the 3..30 Hz band can trigger photosensitive seizures. So we compress
 * the entire beat range into a slow "breath" between ~0.12 Hz (about an 8 second
 * cycle) and ~0.8 Hz (about 1.2 seconds). Higher beats breathe a little faster,
 * but the motion always stays far below any flicker-risk threshold.
 */
export function beatToVisualHz(beat: number): number {
  const clamped = Math.min(BEAT_MAX, Math.max(BEAT_MIN, beat))
  const t = (clamped - BEAT_MIN) / (BEAT_MAX - BEAT_MIN)
  return 0.12 + t * 0.68
}

/** Format seconds as M:SS. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}
