export type BrainwaveBand = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma'

export type PresetGroup = 'Sleep' | 'Calm' | 'Focus' | 'Create'

export interface Preset {
  id: string
  name: string
  group: PresetGroup
  band: BrainwaveBand
  /** Human-facing band label, e.g. "Theta" or "Theta / Alpha". */
  bandLabel: string
  /** Carrier (base) tone in Hz. */
  carrier: number
  /** Beat frequency (difference between the two ears) in Hz. */
  beat: number
  description: string
  /** True for user-saved presets stored in localStorage. */
  custom?: boolean
}

/** The parameters that fully describe a sound. Pink noise is a global control,
 *  independent of presets: `noiseOn` toggles it, `noiseAmount` is the on-level. */
export interface EngineParams {
  carrier: number
  beat: number
  volume: number
  noiseOn: boolean
  noiseAmount: number
}
