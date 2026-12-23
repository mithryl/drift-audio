// Audio-science constraints, baked in. See README for the citations behind these.

/** Carrier (base tone) range for advanced mode. */
export const CARRIER_MIN = 80
export const CARRIER_MAX = 500
/**
 * Default carrier. ~400-500 Hz is where the classic literature finds the beat
 * clearest across the widest beat-rate range (Licklider 1950; Ross & Tremblay
 * 2020). Lower carriers are not worse for beat salience (Grose 2012), so 400 Hz
 * is chosen for comfort and broad compatibility, and the range opens down to 80.
 */
export const CARRIER_DEFAULT = 400

/** Beat (the frequency difference between ears) range. */
export const BEAT_MIN = 1
export const BEAT_MAX = 40
/**
 * Soft warning threshold. Peer-reviewed sources put the fusion limit near ~30 Hz
 * (Perrott & Nelson 1969; Garcia-Argibay 2023); above it the two tones tend to
 * be heard separately rather than fusing into a single beat. (The commonly cited
 * 35 Hz figure traces to Oster's 1973 non-peer-reviewed article.)
 */
export const BEAT_WARN = 30

export const VOLUME_DEFAULT = 0.6
/** Engine fallback when no noise level is supplied. Pink noise is off by default. */
export const NOISE_DEFAULT = 0
/** The level pink noise is set to when the toggle is switched on. */
export const NOISE_ON_DEFAULT = 0.15

/** Master fade-in / fade-out, in seconds. Long enough to never click. */
export const FADE_SECONDS = 1.5

/** Session timer options, in minutes. 0 means "off". */
export const TIMER_OPTIONS = [0, 10, 20, 30, 45, 60] as const
