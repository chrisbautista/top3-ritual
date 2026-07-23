export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

/** 570 -> "9:30 AM". */
export function formatMinutes(min: number): string {
  const h24 = Math.floor(min / 60)
  const m = min % 60
  const period = h24 < 12 ? 'AM' : 'PM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return m === 0
    ? `${h12} ${period}`
    : `${h12}:${m.toString().padStart(2, '0')} ${period}`
}

/** 90 -> "1h 30m", 120 -> "2h", 30 -> "30m". */
export function formatDuration(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

/** "09:00" (HTML time input) -> minutes from midnight. */
export function parseTimeInput(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value)
  if (!match) return null
  const h = Number(match[1])
  const m = Number(match[2])
  if (h > 23 || m > 59) return null
  return h * 60 + m
}

/** minutes from midnight -> "09:00" (HTML time input value). */
export function toTimeInput(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}
