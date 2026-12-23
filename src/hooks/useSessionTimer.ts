import { useEffect, useRef, useState } from 'react'

/**
 * Counts down a session of `durationMin` minutes while `isPlaying` is true.
 * Pausing freezes the countdown; resuming continues it. Changing the duration
 * resets it. When it reaches zero, `onComplete` fires once.
 *
 * Returns the remaining seconds, or null when the timer is off (durationMin 0).
 */
export function useSessionTimer(
  durationMin: number,
  isPlaying: boolean,
  onComplete: () => void,
): number | null {
  const [remaining, setRemaining] = useState<number | null>(
    durationMin > 0 ? durationMin * 60 : null,
  )

  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  // Reset whenever the chosen duration changes.
  useEffect(() => {
    setRemaining(durationMin > 0 ? durationMin * 60 : null)
  }, [durationMin])

  useEffect(() => {
    if (!isPlaying || durationMin <= 0) return

    // Fresh start (or restart after completing): refill the clock.
    setRemaining((prev) => (prev === null || prev <= 0 ? durationMin * 60 : prev))

    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev === null) return null
        if (prev <= 1) {
          window.clearInterval(id)
          onCompleteRef.current()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(id)
  }, [isPlaying, durationMin])

  return remaining
}
