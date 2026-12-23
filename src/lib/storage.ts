import type { EngineParams, Preset } from '../types'
import { CARRIER_DEFAULT, NOISE_ON_DEFAULT, VOLUME_DEFAULT } from './constants'
import { DEFAULT_PRESET_ID, getPreset } from '../data/presets'

const STORAGE_KEY = 'drift.v2'

export interface SessionStats {
  /** Total listening time, in seconds. */
  totalSeconds: number
  /** ISO date (YYYY-MM-DD) of the most recent counted session. */
  lastSessionDate: string | null
  /** Consecutive-day streak. */
  streak: number
}

export interface PersistState {
  lastParams: EngineParams
  lastPresetId: string | null
  customPresets: Preset[]
  stats: SessionStats
}

function defaultParams(): EngineParams {
  const preset = getPreset(DEFAULT_PRESET_ID)
  return {
    carrier: preset?.carrier ?? CARRIER_DEFAULT,
    beat: preset?.beat ?? 6,
    volume: VOLUME_DEFAULT,
    noiseOn: false,
    noiseAmount: NOISE_ON_DEFAULT,
  }
}

export function defaultState(): PersistState {
  return {
    lastParams: defaultParams(),
    lastPresetId: DEFAULT_PRESET_ID,
    customPresets: [],
    stats: { totalSeconds: 0, lastSessionDate: null, streak: 0 },
  }
}

export function loadState(): PersistState {
  if (typeof localStorage === 'undefined') return defaultState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as Partial<PersistState>
    const base = defaultState()
    return {
      lastParams: { ...base.lastParams, ...parsed.lastParams },
      lastPresetId: parsed.lastPresetId ?? base.lastPresetId,
      customPresets: Array.isArray(parsed.customPresets) ? parsed.customPresets : base.customPresets,
      stats: { ...base.stats, ...parsed.stats },
    }
  } catch {
    return defaultState()
  }
}

export function saveState(state: PersistState): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked (private mode); fail quietly.
  }
}

/** Local YYYY-MM-DD for streak math. */
export function todayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Whether `prev` is the calendar day immediately before `current`. */
export function isYesterday(prev: string, current: string): boolean {
  const p = new Date(prev + 'T00:00:00')
  const c = new Date(current + 'T00:00:00')
  const diff = c.getTime() - p.getTime()
  return diff > 0 && diff <= 1000 * 60 * 60 * 24 * 1.5
}

/** Record that a session happened today, advancing or resetting the streak. */
export function registerSessionDay(stats: SessionStats, today = todayKey()): SessionStats {
  if (stats.lastSessionDate === today) return stats
  const continued = stats.lastSessionDate && isYesterday(stats.lastSessionDate, today)
  return {
    ...stats,
    lastSessionDate: today,
    streak: continued ? stats.streak + 1 : 1,
  }
}
