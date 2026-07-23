import type { Block, Priority } from '../types'
import { CATEGORY_BY_ID } from '../lib/categories'
import { allocationSummary } from '../lib/generateSchedule'
import { formatDuration } from '../lib/time'

interface Props {
  priorities: Priority[]
  blocks: Block[]
}

export default function Legend({ priorities, blocks }: Props) {
  const summary = allocationSummary(blocks)
  const pct = Math.round(summary.priorityShare * 100)
  const onTarget = pct >= 80

  // Unique categories in play, in priority order.
  const seen = new Set<string>()
  const used = priorities.filter((p) => {
    if (seen.has(p.category)) return false
    seen.add(p.category)
    return true
  })

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-baseline gap-2">
          <span
            className="text-3xl font-bold tabular-nums"
            style={{ color: onTarget ? '#0f766e' : 'var(--text)' }}
          >
            {pct}%
          </span>
          <span className="text-sm text-[var(--text-muted)]">
            of your week on your top priorities
          </span>
        </div>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {formatDuration(summary.priorityMinutes)} on priorities ·{' '}
          {formatDuration(summary.bufferMinutes)} buffer ·{' '}
          {onTarget ? 'hitting the 80% target 🎯' : 'target is 80%'}
        </p>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {used.map((p) => {
          const cat = CATEGORY_BY_ID[p.category]
          return (
            <div key={p.id} className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{ background: cat.color }}
              />
              <span className="text-xs text-[var(--text-muted)]">{cat.label}</span>
            </div>
          )
        })}
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full border border-dashed border-[var(--text-muted)]" />
          <span className="text-xs text-[var(--text-muted)]">Buffer</span>
        </div>
      </div>
    </div>
  )
}
