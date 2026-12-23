/**
 * Generate a looping, stereo pink-noise AudioBuffer.
 *
 * Pink noise (equal energy per octave) is the gentle ambience some binaural-beat
 * protocols pair with the tones. This uses Paul Kellet's refined filtering of
 * white noise, a well-known economical method, with three refinements verified
 * during design:
 *
 *  - Stereo with independent filter state per channel, so L/R are decorrelated
 *    and the ambience feels wide rather than collapsing to the phantom center.
 *  - DC removal per channel (the Kellet filter has high DC gain), which reclaims
 *    headroom and shrinks the loop-seam step.
 *  - An equal-power overlap-fold at the loop seam so the wrap lands between two
 *    adjacent samples of one continuous stream and never clicks.
 */
export function createPinkNoiseBuffer(ctx: BaseAudioContext, seconds = 6): AudioBuffer {
  const sampleRate = ctx.sampleRate
  const length = Math.floor(sampleRate * seconds)
  // 20ms crossfade region, derived from the live sample rate (never hardcoded).
  const fade = Math.min(Math.floor(0.02 * sampleRate), Math.floor(length / 4))
  const channels = 2
  const buffer = ctx.createBuffer(channels, length, sampleRate)

  for (let ch = 0; ch < channels; ch++) {
    const total = length + fade
    const raw = new Float32Array(total)

    let b0 = 0
    let b1 = 0
    let b2 = 0
    let b3 = 0
    let b4 = 0
    let b5 = 0
    let b6 = 0
    let sum = 0

    for (let i = 0; i < total; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362
      b6 = white * 0.115926
      raw[i] = pink * 0.11
      if (i < length) sum += raw[i]
    }

    // Remove DC offset before folding the seam.
    const mean = sum / length
    for (let i = 0; i < total; i++) raw[i] -= mean

    const data = buffer.getChannelData(ch)
    for (let i = 0; i < length; i++) data[i] = raw[i]
    // Equal-power fold: blend the extra tail back into the head.
    for (let i = 0; i < fade; i++) {
      const x = (i / fade) * (Math.PI / 2)
      data[i] = raw[i] * Math.sin(x) + raw[length + i] * Math.cos(x)
    }
  }

  return buffer
}
