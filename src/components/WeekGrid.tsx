import type { Block, WeekConfig } from '../types'
import { DAY_NAMES, formatMinutes } from '../lib/time'
import { WORK_DAYS } from '../lib/generateSchedule'
import DayColumn from './DayColumn'
import ScheduleBlock from './ScheduleBlock'

interface Props {
  blocks: Block[]
  config: WeekConfig
}

const HOUR_HEIGHT = 68

export default function WeekGrid({ blocks, config }: Props) {
  const byDay = (day: number) =>
    blocks
      .filter((b) => b.day === day)
      .sort((a, b) => a.startMin - b.startMin)

  const dayMinutes = config.workdayEnd - config.workdayStart
  const columnHeight = (dayMinutes / 60) * HOUR_HEIGHT

  // Hour tick labels for the left gutter (calendar view).
  const firstHour = Math.ceil(config.workdayStart / 60)
  const lastHour = Math.floor(config.workdayEnd / 60)
  const hours: number[] = []
  for (let h = firstHour; h <= lastHour; h++) hours.push(h * 60)

  return (
    <>
      {/* Calendar view — desktop / tablet */}
      <div className="hidden md:flex md:gap-2">
        <div className="w-14 shrink-0">
          <div className="pb-2 text-xs">&nbsp;</div>
          <div className="relative" style={{ height: columnHeight }}>
            {hours.map((min) => {
              const top = ((min - config.workdayStart) / dayMinutes) * columnHeight
              return (
                <div
                  key={min}
                  className="absolute right-2 -translate-y-1/2 text-[11px] text-[var(--text-muted)]"
                  style={{ top }}
                >
                  {formatMinutes(min)}
                </div>
              )
            })}
          </div>
        </div>
        {Array.from({ length: WORK_DAYS }, (_, day) => (
          <DayColumn
            key={day}
            day={day}
            blocks={byDay(day)}
            config={config}
            hourHeight={HOUR_HEIGHT}
          />
        ))}
      </div>

      {/* Agenda view — mobile */}
      <div className="flex flex-col gap-4 md:hidden">
        {Array.from({ length: WORK_DAYS }, (_, day) => (
          <div key={day}>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {DAY_NAMES[day]}
            </h3>
            <div className="flex flex-col gap-2">
              {byDay(day).map((block, i) => (
                <ScheduleBlock key={i} block={block} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
