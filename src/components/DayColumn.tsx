import type { Block, WeekConfig } from '../types'
import { DAY_NAMES } from '../lib/time'
import ScheduleBlock from './ScheduleBlock'

interface Props {
  day: number
  blocks: Block[]
  config: WeekConfig
  hourHeight: number
}

/** One day rendered as a proportional, time-positioned column. */
export default function DayColumn({ day, blocks, config, hourHeight }: Props) {
  const dayMinutes = config.workdayEnd - config.workdayStart
  const columnHeight = (dayMinutes / 60) * hourHeight

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="pb-2 text-center text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
        {DAY_NAMES[day]}
      </div>
      <div
        className="relative rounded-xl border border-[var(--border)] bg-[var(--surface-2)]"
        style={{ height: columnHeight }}
      >
        {blocks.map((block, i) => {
          const top = ((block.startMin - config.workdayStart) / dayMinutes) * columnHeight
          const height = ((block.endMin - block.startMin) / dayMinutes) * columnHeight
          return (
            <ScheduleBlock
              key={i}
              block={block}
              compact={height < 44}
              style={{
                position: 'absolute',
                top: top + 2,
                height: height - 4,
                left: 3,
                right: 3,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
