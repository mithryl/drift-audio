import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import {
  BEAT_MAX,
  BEAT_MIN,
  BEAT_WARN,
  CARRIER_MAX,
  CARRIER_MIN,
} from '../lib/constants'
import { easeOutExpo } from '../lib/motion'
import Slider from './Slider'

interface Props {
  open: boolean
  onToggle: () => void
  carrier: number
  beat: number
  volume: number
  noiseOn: boolean
  noiseAmount: number
  onCarrier: (v: number) => void
  onBeat: (v: number) => void
  onVolume: (v: number) => void
  onNoiseToggle: () => void
  onNoiseAmount: (v: number) => void
  onSavePreset: (name: string) => void
}

export default function AdvancedPanel({
  open,
  onToggle,
  carrier,
  beat,
  volume,
  noiseOn,
  noiseAmount,
  onCarrier,
  onBeat,
  onVolume,
  onNoiseToggle,
  onNoiseAmount,
  onSavePreset,
}: Props) {
  const [name, setName] = useState('')

  const save = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    onSavePreset(trimmed)
    setName('')
  }

  return (
    <div className="glass-panel overflow-hidden rounded-3xl">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <span className="text-sm font-medium text-foreground">Advanced</span>
        <span className="label-mono">{open ? 'Hide' : 'Manual control'}</span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: easeOutExpo }}
          >
            <div className="space-y-6 border-t border-rule px-5 py-6">
              <Slider
                id="carrier"
                label="Carrier"
                value={carrier}
                min={CARRIER_MIN}
                max={CARRIER_MAX}
                step={1}
                onChange={onCarrier}
                displayValue={`${Math.round(carrier)} Hz`}
              />
              <Slider
                id="beat"
                label="Beat"
                value={beat}
                min={BEAT_MIN}
                max={BEAT_MAX}
                step={0.1}
                onChange={onBeat}
                displayValue={`${beat.toFixed(beat % 1 === 0 ? 0 : 2)} Hz`}
                warn={beat > BEAT_WARN}
                warnText={`Above roughly ${BEAT_WARN} Hz the two tones tend to separate instead of fusing into one beat.`}
              />
              <Slider
                id="volume"
                label="Volume"
                value={volume}
                min={0}
                max={1}
                step={0.01}
                onChange={onVolume}
                displayValue={`${Math.round(volume * 100)}%`}
              />
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">Pink noise</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={noiseOn}
                    aria-label="Toggle pink noise"
                    onClick={onNoiseToggle}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      noiseOn ? 'bg-accent' : 'bg-[var(--glass-strong)]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${
                        noiseOn ? 'translate-x-[22px]' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
                {noiseOn && (
                  <div className="mt-5">
                    <Slider
                      id="ambience"
                      label="Amount"
                      value={noiseAmount}
                      min={0}
                      max={1}
                      step={0.01}
                      onChange={onNoiseAmount}
                      displayValue={`${Math.round(noiseAmount * 100)}%`}
                    />
                  </div>
                )}
              </div>

              <div className="border-t border-rule pt-5">
                <label htmlFor="preset-name" className="text-sm text-muted">
                  Save this as a preset
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="preset-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && save()}
                    placeholder="Name"
                    maxLength={28}
                    className="glass-soft min-w-0 flex-1 rounded-full px-4 py-2 text-sm text-foreground placeholder:text-dim focus-visible:outline-none"
                  />
                  <button
                    type="button"
                    onClick={save}
                    disabled={!name.trim()}
                    className="shrink-0 rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity disabled:opacity-40"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
