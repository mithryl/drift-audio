import { useCallback, useEffect, useRef, useState } from 'react'

import { AudioEngine } from '../audio/AudioEngine'
import type { AudioEngineInit } from '../audio/AudioEngine'

export interface UseAudioEngine {
  isPlaying: boolean
  /** True once the AudioContext has been created (after the first play). */
  started: boolean
  play: () => Promise<void>
  pause: () => void
  toggle: () => Promise<void>
  setCarrier: (hz: number) => void
  setBeat: (hz: number) => void
  setVolume: (v: number) => void
  setNoiseLevel: (v: number) => void
}

/**
 * React wrapper around the AudioEngine. The engine is created once and lives in
 * a ref; this hook only mirrors play state into React and exposes the controls.
 * Numeric parameters are owned by the caller (so they can be persisted) and
 * pushed into the engine through the setters.
 */
export function useAudioEngine(init: AudioEngineInit): UseAudioEngine {
  const engineRef = useRef<AudioEngine | null>(null)
  if (engineRef.current === null) {
    engineRef.current = new AudioEngine(init)
  }

  const [isPlaying, setIsPlaying] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    return () => {
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  const play = useCallback(async () => {
    await engineRef.current?.play()
    setStarted(true)
    setIsPlaying(true)
  }, [])

  const pause = useCallback(() => {
    engineRef.current?.pause()
    setIsPlaying(false)
  }, [])

  const toggle = useCallback(async () => {
    if (engineRef.current?.isPlaying) pause()
    else await play()
  }, [play, pause])

  const setCarrier = useCallback((hz: number) => engineRef.current?.setCarrier(hz), [])
  const setBeat = useCallback((hz: number) => engineRef.current?.setBeat(hz), [])
  const setVolume = useCallback((v: number) => engineRef.current?.setVolume(v), [])
  const setNoiseLevel = useCallback((v: number) => engineRef.current?.setNoiseLevel(v), [])

  return { isPlaying, started, play, pause, toggle, setCarrier, setBeat, setVolume, setNoiseLevel }
}
