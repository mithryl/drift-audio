import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'

import DepthField from '../components/DepthField'
import Visualizer from '../components/Visualizer'
import PlayControl from '../components/PlayControl'
import PresetGrid from '../components/PresetGrid'
import AdvancedPanel from '../components/AdvancedPanel'
import TimerControl from '../components/TimerControl'
import HeadphonesNote from '../components/HeadphonesNote'
import AboutDialog from '../components/AboutDialog'
import SessionStats from '../components/SessionStats'
import Footer from '../components/Footer'

import { useAudioEngine } from '../hooks/useAudioEngine'
import { useSessionTimer } from '../hooks/useSessionTimer'
import { PRESETS, bandForBeat } from '../data/presets'
import { NOISE_ON_DEFAULT } from '../lib/constants'
import { fadeIn, fadeUp } from '../lib/motion'
import { loadState, registerSessionDay, saveState } from '../lib/storage'
import type { Preset } from '../types'

const formatBeat = (b: number) => (b % 1 === 0 ? `${b}` : b.toFixed(2))

function DriftMark() {
  return (
    <span className="text-accent">
      <svg viewBox="0 0 64 64" className="h-6 w-6" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="5" fill="currentColor" />
        <circle cx="32" cy="32" r="13" stroke="currentColor" strokeWidth="2.5" opacity="0.7" />
        <circle cx="32" cy="32" r="22" stroke="currentColor" strokeWidth="2.5" opacity="0.4" />
      </svg>
    </span>
  )
}

export default function Home() {
  const [initial] = useState(loadState)

  const [carrier, setCarrier] = useState(initial.lastParams.carrier)
  const [beat, setBeat] = useState(initial.lastParams.beat)
  const [volume, setVolume] = useState(initial.lastParams.volume)
  const [noiseOn, setNoiseOn] = useState(initial.lastParams.noiseOn)
  const [noiseAmount, setNoiseAmount] = useState(initial.lastParams.noiseAmount)
  const [activeId, setActiveId] = useState<string | null>(initial.lastPresetId)
  const [customPresets, setCustomPresets] = useState<Preset[]>(initial.customPresets)
  const [stats, setStats] = useState(initial.stats)
  const [timerMin, setTimerMin] = useState(0)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)

  const engine = useAudioEngine({
    carrier: initial.lastParams.carrier,
    beat: initial.lastParams.beat,
    volume: initial.lastParams.volume,
    noiseLevel: initial.lastParams.noiseOn ? initial.lastParams.noiseAmount : 0,
  })

  // Persist anything that should survive a reload.
  useEffect(() => {
    saveState({
      lastParams: { carrier, beat, volume, noiseOn, noiseAmount },
      lastPresetId: activeId,
      customPresets,
      stats,
    })
  }, [carrier, beat, volume, noiseOn, noiseAmount, activeId, customPresets, stats])

  // Count listening time and advance the day streak while playing. Seconds
  // accumulate in a ref and flush to state (and storage) every 10s and on
  // pause/unmount, so we are not writing localStorage every single second.
  const elapsedRef = useRef(0)
  useEffect(() => {
    if (!engine.isPlaying) return
    setStats((s) => registerSessionDay(s))
    const flush = () => {
      if (elapsedRef.current === 0) return
      const add = elapsedRef.current
      elapsedRef.current = 0
      setStats((s) => ({ ...s, totalSeconds: s.totalSeconds + add }))
    }
    const id = window.setInterval(() => {
      elapsedRef.current += 1
      if (elapsedRef.current >= 10) flush()
    }, 1000)
    return () => {
      window.clearInterval(id)
      flush()
    }
  }, [engine.isPlaying])

  const remaining = useSessionTimer(timerMin, engine.isPlaying, engine.pause)

  const handleCarrier = (v: number) => {
    setCarrier(v)
    engine.setCarrier(v)
    setActiveId(null)
  }
  const handleBeat = (v: number) => {
    setBeat(v)
    engine.setBeat(v)
    setActiveId(null)
  }
  const handleVolume = (v: number) => {
    setVolume(v)
    engine.setVolume(v)
  }
  const handleNoiseToggle = () => {
    const next = !noiseOn
    let amount = noiseAmount
    if (next && amount === 0) {
      amount = NOISE_ON_DEFAULT
      setNoiseAmount(amount)
    }
    setNoiseOn(next)
    engine.setNoiseLevel(next ? amount : 0)
  }
  const handleNoiseAmount = (v: number) => {
    setNoiseAmount(v)
    if (noiseOn) engine.setNoiseLevel(v)
  }

  const applyPreset = (p: Preset) => {
    setCarrier(p.carrier)
    engine.setCarrier(p.carrier)
    setBeat(p.beat)
    engine.setBeat(p.beat)
    setActiveId(p.id)
  }

  const saveCustom = (name: string) => {
    const id = `custom-${Date.now()}`
    const { band, label } = bandForBeat(beat)
    const preset: Preset = {
      id,
      name,
      group: 'Calm',
      band,
      bandLabel: label,
      carrier,
      beat,
      description: `${formatBeat(beat)} Hz beat on a ${Math.round(carrier)} Hz carrier.`,
      custom: true,
    }
    setCustomPresets((c) => [...c, preset])
    setActiveId(id)
  }

  const deleteCustom = (id: string) => {
    setCustomPresets((c) => c.filter((p) => p.id !== id))
    setActiveId((cur) => (cur === id ? null : cur))
  }

  const activePreset = useMemo(() => {
    if (!activeId) return undefined
    return PRESETS.find((p) => p.id === activeId) ?? customPresets.find((p) => p.id === activeId)
  }, [activeId, customPresets])

  const openAbout = useCallback(() => setAboutOpen(true), [])
  const closeAbout = useCallback(() => setAboutOpen(false), [])

  return (
    <>
      <DepthField />

      <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center px-5 pb-4 pt-8 sm:pt-12">
        <header className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2">
            <DriftMark />
            <span className="font-mono text-sm tracking-[0.15em] text-foreground">DRIFT</span>
          </div>
          <HeadphonesNote />
        </header>

        <motion.section
          initial="hidden"
          animate="show"
          variants={fadeIn}
          className="mt-8 flex w-full flex-col items-center"
        >
          <div className="relative grid aspect-square w-full max-w-sm place-items-center">
            <Visualizer beat={beat} volume={volume} isPlaying={engine.isPlaying} />
            <PlayControl isPlaying={engine.isPlaying} beat={beat} onToggle={engine.toggle} />
          </div>

          <motion.div variants={fadeUp} className="flex flex-col items-center text-center">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {activePreset ? activePreset.name : 'Custom'}
            </h1>
            <p className="label-mono mt-2">
              {activePreset?.bandLabel ?? bandForBeat(beat).label} · {formatBeat(beat)} Hz beat ·{' '}
              {Math.round(carrier)} Hz carrier
            </p>
          </motion.div>

          <div className="mt-7">
            <TimerControl
              durationMin={timerMin}
              onChange={setTimerMin}
              remaining={remaining}
              isPlaying={engine.isPlaying}
            />
          </div>
        </motion.section>

        <section className="mt-12 w-full" aria-label="Presets">
          <PresetGrid
            customPresets={customPresets}
            activeId={activeId}
            onSelect={applyPreset}
            onDeleteCustom={deleteCustom}
          />
        </section>

        <section className="mt-8 w-full">
          <AdvancedPanel
            open={advancedOpen}
            onToggle={() => setAdvancedOpen((o) => !o)}
            carrier={carrier}
            beat={beat}
            volume={volume}
            noiseOn={noiseOn}
            noiseAmount={noiseAmount}
            onCarrier={handleCarrier}
            onBeat={handleBeat}
            onVolume={handleVolume}
            onNoiseToggle={handleNoiseToggle}
            onNoiseAmount={handleNoiseAmount}
            onSavePreset={saveCustom}
          />
        </section>

        {stats.totalSeconds > 0 && (
          <section className="mt-12 w-full">
            <SessionStats totalSeconds={stats.totalSeconds} streak={stats.streak} />
          </section>
        )}

        <div className="mt-auto w-full pt-10">
          <Footer onAbout={openAbout} />
        </div>
      </main>

      <AboutDialog open={aboutOpen} onClose={closeAbout} />
    </>
  )
}
