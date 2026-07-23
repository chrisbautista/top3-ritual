import type { Priority, WeekConfig, WeekSchedule } from '../types'

const KEY = 'weekly-top3:v1'

export interface PersistedState {
  priorities: Priority[]
  config: WeekConfig
  schedule: WeekSchedule | null
}

export function loadState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PersistedState
    // Minimal shape guard — corrupt/old data falls back to a fresh ritual.
    if (!Array.isArray(parsed.priorities) || !parsed.config) return null
    return parsed
  } catch {
    return null
  }
}

export function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Ignore quota / private-mode write failures — persistence is best-effort.
  }
}
