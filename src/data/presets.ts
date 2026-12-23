import type { BrainwaveBand, Preset, PresetGroup } from '../types'

/**
 * Research-aligned presets. Carrier defaults to ~400 Hz (where binaural-beat
 * perception is widest) except where a specific study used another carrier.
 * Values and the reasoning behind them are documented in the README.
 */
export const PRESETS: Preset[] = [
  {
    id: 'deep-sleep',
    name: 'Deep Sleep',
    group: 'Sleep',
    band: 'delta',
    bandLabel: 'Delta',
    carrier: 400,
    beat: 2,
    description: 'Slow delta, associated with deep, dreamless sleep and recovery.',
  },
  {
    id: 'meditation',
    name: 'Meditation',
    group: 'Calm',
    band: 'theta',
    bandLabel: 'Theta',
    carrier: 250,
    beat: 6,
    description: '6 Hz theta on a 250 Hz carrier, from a small EEG study on meditative states.',
  },
  {
    id: 'relaxation',
    name: 'Relaxation',
    group: 'Calm',
    band: 'alpha',
    bandLabel: 'Alpha',
    carrier: 400,
    beat: 10,
    description: 'Alpha, associated with calm. A gentle place to start.',
  },
  {
    id: 'creativity',
    name: 'Creativity',
    group: 'Create',
    band: 'theta',
    bandLabel: 'Theta / Alpha',
    carrier: 400,
    beat: 7.83,
    description: 'The 7.83 Hz Schumann frequency, on the theta and alpha border, often used for reflective, imaginative states.',
  },
  {
    id: 'focus',
    name: 'Focus',
    group: 'Focus',
    band: 'beta',
    bandLabel: 'Beta',
    carrier: 400,
    beat: 16,
    description: 'Beta, associated with alertness and active concentration.',
  },
  {
    id: 'working-memory',
    name: 'Working Memory',
    group: 'Focus',
    band: 'gamma',
    bandLabel: 'Gamma',
    carrier: 400,
    beat: 40,
    description: '40 Hz gamma. A configuration some explore; the memory evidence is thin.',
  },
]

/** Render order for preset groups. */
export const GROUP_ORDER: PresetGroup[] = ['Sleep', 'Calm', 'Focus', 'Create']

/** The preset the app opens on the first visit. */
export const DEFAULT_PRESET_ID = 'relaxation'

export function getPreset(id: string): Preset | undefined {
  return PRESETS.find((p) => p.id === id)
}

/** Classify a beat frequency into its brainwave band, for custom presets. */
export function bandForBeat(beat: number): { band: BrainwaveBand; label: string } {
  if (beat < 4) return { band: 'delta', label: 'Delta' }
  if (beat < 8) return { band: 'theta', label: 'Theta' }
  if (beat < 13) return { band: 'alpha', label: 'Alpha' }
  if (beat < 30) return { band: 'beta', label: 'Beta' }
  return { band: 'gamma', label: 'Gamma' }
}
