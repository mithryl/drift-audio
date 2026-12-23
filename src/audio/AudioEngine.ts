import {
  BEAT_MAX,
  BEAT_MIN,
  CARRIER_DEFAULT,
  CARRIER_MAX,
  CARRIER_MIN,
  FADE_SECONDS,
  NOISE_DEFAULT,
  VOLUME_DEFAULT,
} from '../lib/constants'
import { createPinkNoiseBuffer } from './pinkNoise'

export type ContextState = AudioContextState | 'uninitialized'

export interface AudioEngineState {
  isPlaying: boolean
  carrier: number
  beat: number
  volume: number
  noiseLevel: number
  contextState: ContextState
}

export interface AudioEngineInit {
  carrier?: number
  beat?: number
  volume?: number
  noiseLevel?: number
}

/** Time constant (seconds) for smooth, click-free live parameter changes. */
const SMOOTH_TAU = 0.02

/**
 * Fixed gain on the binaural tones. Each oscillator is a unity sine hard-panned
 * to one ear, so per channel only one tone sounds. 0.5 keeps the tones well
 * below full scale; the master limiter below then guarantees the summed
 * tone + pink-noise signal never hard-clips, even at maximum volume and ambience.
 */
const TONE_GAIN = 0.5

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * Binaural-beats audio engine, decoupled from the UI.
 *
 * Node graph:
 *   leftOsc (carrier)        -> leftPan (-1)  ┐
 *   rightOsc (carrier+beat)  -> rightPan (+1) ├-> toneGain ┐
 *   noiseSource (pink, loop) -> noiseGain ────────────────┴-> masterGain -> limiter -> destination
 *
 * The perceived beat is the difference between the two ears, which only exists
 * when each tone reaches one ear, so headphones are required. The limiter only
 * engages on transient peaks above its threshold, so it is inaudible at normal
 * levels and preserves the L/R balance the binaural effect depends on.
 *
 * Lifecycle: oscillators and buffer sources are one-shot (cannot restart after
 * stop()). To stay immune to stacked-node and restart bugs, the engine builds
 * its source nodes exactly once and keeps them running for the context's life.
 * Play and pause are handled purely by ramping the master gain, so resuming is
 * instant and click-free, and a play() during a fade-out simply re-ramps the
 * same nodes rather than stacking a second voice. dispose() tears everything
 * down; the next play() lazily rebuilds on a fresh context.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private limiter: DynamicsCompressorNode | null = null
  private toneGain: GainNode | null = null
  private leftOsc: OscillatorNode | null = null
  private rightOsc: OscillatorNode | null = null
  private noiseSource: AudioBufferSourceNode | null = null
  private noiseGain: GainNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private built = false

  private _carrier: number
  private _beat: number
  private _volume: number
  private _noiseLevel: number
  private _isPlaying = false

  constructor(init: AudioEngineInit = {}) {
    this._carrier = clamp(init.carrier ?? CARRIER_DEFAULT, CARRIER_MIN, CARRIER_MAX)
    this._beat = clamp(init.beat ?? 6, BEAT_MIN, BEAT_MAX)
    this._volume = clamp(init.volume ?? VOLUME_DEFAULT, 0, 1)
    this._noiseLevel = clamp(init.noiseLevel ?? NOISE_DEFAULT, 0, 1)
  }

  get state(): AudioEngineState {
    return {
      isPlaying: this._isPlaying,
      carrier: this._carrier,
      beat: this._beat,
      volume: this._volume,
      noiseLevel: this._noiseLevel,
      contextState: this.ctx ? this.ctx.state : 'uninitialized',
    }
  }

  get isPlaying() {
    return this._isPlaying
  }

  /** Lazily create the AudioContext. Must be triggered by a user gesture. */
  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new Ctor()

      const master = ctx.createGain()
      master.gain.value = 0

      // Master limiter: a brick-wall-ish safety net so no combination of volume
      // and ambience can hard-clip the output. Transparent below threshold.
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -1.5
      limiter.knee.value = 0
      limiter.ratio.value = 20
      limiter.attack.value = 0.003
      limiter.release.value = 0.25

      master.connect(limiter)
      limiter.connect(ctx.destination)

      this.ctx = ctx
      this.masterGain = master
      this.limiter = limiter
      // Buffer length derives from this context's sample rate.
      this.noiseBuffer = createPinkNoiseBuffer(ctx)
    }
    return this.ctx
  }

  /** Build and start the source nodes exactly once. */
  private build(ctx: AudioContext) {
    if (this.built) return
    const master = this.masterGain
    if (!master) return

    const toneGain = ctx.createGain()
    toneGain.gain.value = TONE_GAIN
    toneGain.connect(master)

    const leftOsc = ctx.createOscillator()
    const rightOsc = ctx.createOscillator()
    leftOsc.type = 'sine'
    rightOsc.type = 'sine'
    leftOsc.frequency.value = this._carrier
    rightOsc.frequency.value = this._carrier + this._beat

    const leftPan = new StereoPannerNode(ctx, { pan: -1 })
    const rightPan = new StereoPannerNode(ctx, { pan: 1 })
    leftOsc.connect(leftPan).connect(toneGain)
    rightOsc.connect(rightPan).connect(toneGain)

    const noiseSource = ctx.createBufferSource()
    noiseSource.buffer = this.noiseBuffer
    noiseSource.loop = true
    const noiseGain = ctx.createGain()
    noiseGain.gain.value = this._noiseLevel
    noiseSource.connect(noiseGain).connect(master)

    leftOsc.start()
    rightOsc.start()
    noiseSource.start()

    this.toneGain = toneGain
    this.leftOsc = leftOsc
    this.rightOsc = rightOsc
    this.noiseSource = noiseSource
    this.noiseGain = noiseGain
    this.built = true
  }

  /** Cancel any in-flight automation and hold the current value, robustly. */
  private holdParam(param: AudioParam, when: number) {
    if (typeof param.cancelAndHoldAtTime === 'function') {
      param.cancelAndHoldAtTime(when)
    } else {
      param.cancelScheduledValues(when)
      param.setValueAtTime(param.value, when)
    }
  }

  async play(): Promise<void> {
    // Claim intent synchronously so concurrent calls (e.g. React StrictMode
    // double-invoke) cannot both schedule a fade across the await boundary.
    if (this._isPlaying) return
    this._isPlaying = true

    const ctx = this.ensureContext()
    try {
      if (ctx.state === 'suspended') await ctx.resume()
    } catch {
      // Resume can reject if no gesture is active; the ramp below still applies.
    }
    this.build(ctx)

    const now = ctx.currentTime
    const g = this.masterGain!.gain
    this.holdParam(g, now)
    g.linearRampToValueAtTime(this._volume, now + FADE_SECONDS)
  }

  pause(): void {
    if (!this._isPlaying || !this.ctx || !this.masterGain) return
    this._isPlaying = false
    const now = this.ctx.currentTime
    const g = this.masterGain.gain
    this.holdParam(g, now)
    g.linearRampToValueAtTime(0, now + FADE_SECONDS)
  }

  setCarrier(hz: number): void {
    this._carrier = clamp(hz, CARRIER_MIN, CARRIER_MAX)
    if (!this.ctx || !this.leftOsc || !this.rightOsc) return
    const now = this.ctx.currentTime
    this.holdParam(this.leftOsc.frequency, now)
    this.leftOsc.frequency.setTargetAtTime(this._carrier, now, SMOOTH_TAU)
    this.holdParam(this.rightOsc.frequency, now)
    this.rightOsc.frequency.setTargetAtTime(this._carrier + this._beat, now, SMOOTH_TAU)
  }

  setBeat(hz: number): void {
    this._beat = clamp(hz, BEAT_MIN, BEAT_MAX)
    if (!this.ctx || !this.rightOsc) return
    const now = this.ctx.currentTime
    this.holdParam(this.rightOsc.frequency, now)
    this.rightOsc.frequency.setTargetAtTime(this._carrier + this._beat, now, SMOOTH_TAU)
  }

  setVolume(v: number): void {
    this._volume = clamp(v, 0, 1)
    if (!this._isPlaying || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    this.holdParam(this.masterGain.gain, now)
    this.masterGain.gain.setTargetAtTime(this._volume, now, SMOOTH_TAU)
  }

  setNoiseLevel(v: number): void {
    this._noiseLevel = clamp(v, 0, 1)
    if (!this.ctx || !this.noiseGain) return
    const now = this.ctx.currentTime
    this.holdParam(this.noiseGain.gain, now)
    this.noiseGain.gain.setTargetAtTime(this._noiseLevel, now, SMOOTH_TAU)
  }

  /** Permanently stop and release everything. */
  dispose(): void {
    this._isPlaying = false
    try {
      this.leftOsc?.stop()
      this.rightOsc?.stop()
      this.noiseSource?.stop()
    } catch {
      // Already stopped; ignore.
    }
    this.leftOsc?.disconnect()
    this.rightOsc?.disconnect()
    this.toneGain?.disconnect()
    this.noiseSource?.disconnect()
    this.noiseGain?.disconnect()
    this.masterGain?.disconnect()
    this.limiter?.disconnect()
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close()
    }
    this.ctx = null
    this.masterGain = null
    this.limiter = null
    this.toneGain = null
    this.leftOsc = null
    this.rightOsc = null
    this.noiseSource = null
    this.noiseGain = null
    this.noiseBuffer = null
    this.built = false
  }
}
