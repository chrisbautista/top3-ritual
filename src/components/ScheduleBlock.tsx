import type { CSSProperties } from 'react'
import type { Block } from '../types'
import { categoryColor } from '../lib/categories'
import { formatDuration, formatMinutes } from '../lib/time'

interface Props {
  block: Block
  /** Extra positioning styles (used by the calendar layout). */
  style?: CSSProperties
  /** Hide label text for very short blocks in the calendar. */
  compact?: boolean
}

export default function ScheduleBlock({ block, style, compact }: Props) {
  const { color, text } = categoryColor(block.category)
  const isBuffer = block.priorityId === null
  const duration = block.endMin - block.startMin

  return (
    <div
      className="flex flex-col gap-0.5 overflow-hidden rounded-lg px-2.5 py-1.5 text-left"
      style={{
        background: color,
        color: text,
        border: isBuffer ? '1px dashed var(--border)' : undefined,
        ...style,
      }}
      title={`${block.label} · ${formatMinutes(block.startMin)}–${formatMinutes(
        block.endMin,
      )} · ${formatDuration(duration)}`}
    >
      <span
        className={`font-semibold leading-tight ${compact ? 'text-[11px]' : 'text-sm'} ${
          isBuffer ? 'italic opacity-80' : ''
        }`}
      >
        {block.label}
      </span>
      {!compact && (
        <span className="text-[11px] opacity-80">
          {formatMinutes(block.startMin)}–{formatMinutes(block.endMin)} ·{' '}
          {formatDuration(duration)}
        </span>
      )}
    </div>
  )
}
