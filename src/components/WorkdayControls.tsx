import type { WeekConfig } from '../types'
import { parseTimeInput, toTimeInput } from '../lib/time'

interface Props {
  config: WeekConfig
  onConfigChange: (config: WeekConfig) => void
  onRegenerate: () => void
  onEdit: () => void
}

export default function WorkdayControls({
  config,
  onConfigChange,
  onRegenerate,
  onEdit,
}: Props) {
  const update = (key: keyof WeekConfig, value: string) => {
    const min = parseTimeInput(value)
    if (min === null) return
    onConfigChange({ ...config, [key]: min })
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <label className="flex flex-col gap-1 text-xs text-[var(--text-muted)]">
        Workday start
        <input
          type="time"
          value={toTimeInput(config.workdayStart)}
          step={1800}
          onChange={(e) => update('workdayStart', e.target.value)}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1.5 text-sm text-[var(--text)]"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-muted)]">
        Workday end
        <input
          type="time"
          value={toTimeInput(config.workdayEnd)}
          step={1800}
          onChange={(e) => update('workdayEnd', e.target.value)}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1.5 text-sm text-[var(--text)]"
        />
      </label>

      <div className="ml-auto flex gap-2">
        <button
          onClick={onEdit}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]"
        >
          Edit priorities
        </button>
        <button
          onClick={onRegenerate}
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Regenerate
        </button>
      </div>
    </div>
  )
}
