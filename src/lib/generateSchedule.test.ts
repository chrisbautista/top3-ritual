import { describe, expect, it } from 'vitest'
import {
  allocationSummary,
  apportion,
  generateSchedule,
  WORK_DAYS,
} from './generateSchedule'
import type { Priority, WeekConfig } from '../types'

const config: WeekConfig = { workdayStart: 9 * 60, workdayEnd: 17 * 60 } // 9–5

const priorities: Priority[] = [
  { id: 'a', title: 'Ship the portfolio site', category: 'deep-work' },
  { id: 'b', title: 'Study system design', category: 'learn' },
  { id: 'c', title: 'Inbox + admin', category: 'admin' },
]

function minutesByPriority(blocks: ReturnType<typeof generateSchedule>) {
  const totals = new Map<string, number>()
  for (const b of blocks) {
    if (b.priorityId === null) continue
    totals.set(b.priorityId, (totals.get(b.priorityId) ?? 0) + (b.endMin - b.startMin))
  }
  return totals
}

describe('apportion', () => {
  it('sums exactly to the total', () => {
    expect(apportion(13, [3, 2, 1]).reduce((a, b) => a + b, 0)).toBe(13)
  })

  it('is non-increasing for non-increasing weights', () => {
    const parts = apportion(13, [3, 2, 1])
    expect(parts[0]).toBeGreaterThanOrEqual(parts[1])
    expect(parts[1]).toBeGreaterThanOrEqual(parts[2])
  })

  it('handles zero total', () => {
    expect(apportion(0, [3, 2, 1])).toEqual([0, 0, 0])
  })
})

describe('generateSchedule', () => {
  it('targets ~80% priority time, ~20% buffer', () => {
    const { priorityShare } = allocationSummary(generateSchedule(priorities, config))
    expect(priorityShare).toBeGreaterThan(0.72)
    expect(priorityShare).toBeLessThanOrEqual(0.85)
  })

  it('gives priority #1 >= #2 >= #3 in total time', () => {
    const totals = minutesByPriority(generateSchedule(priorities, config))
    expect(totals.get('a')!).toBeGreaterThanOrEqual(totals.get('b')!)
    expect(totals.get('b')!).toBeGreaterThanOrEqual(totals.get('c')!)
  })

  it('includes every priority somewhere in the week', () => {
    const totals = minutesByPriority(generateSchedule(priorities, config))
    expect(totals.get('a')).toBeGreaterThan(0)
    expect(totals.get('b')).toBeGreaterThan(0)
    expect(totals.get('c')).toBeGreaterThan(0)
  })

  it('keeps every block inside the workday', () => {
    for (const b of generateSchedule(priorities, config)) {
      expect(b.startMin).toBeGreaterThanOrEqual(config.workdayStart)
      expect(b.endMin).toBeLessThanOrEqual(config.workdayEnd)
      expect(b.endMin).toBeGreaterThan(b.startMin)
    }
  })

  it('leaves a buffer block on every day', () => {
    const blocks = generateSchedule(priorities, config)
    for (let day = 0; day < WORK_DAYS; day++) {
      const hasBuffer = blocks.some((b) => b.day === day && b.priorityId === null)
      expect(hasBuffer).toBe(true)
    }
  })

  it('never overlaps blocks within a day', () => {
    const blocks = generateSchedule(priorities, config)
    for (let day = 0; day < WORK_DAYS; day++) {
      const dayBlocks = blocks
        .filter((b) => b.day === day)
        .sort((x, y) => x.startMin - y.startMin)
      for (let i = 1; i < dayBlocks.length; i++) {
        expect(dayBlocks[i].startMin).toBeGreaterThanOrEqual(dayBlocks[i - 1].endMin)
      }
    }
  })

  it('caps blocks at the max block length', () => {
    for (const b of generateSchedule(priorities, config)) {
      expect(b.endMin - b.startMin).toBeLessThanOrEqual(180)
    }
  })

  it('works with a single priority', () => {
    const blocks = generateSchedule([priorities[0]], config)
    expect(blocks.length).toBeGreaterThan(0)
    expect(minutesByPriority(blocks).get('a')).toBeGreaterThan(0)
  })

  it('returns nothing for an empty or degenerate input', () => {
    expect(generateSchedule([], config)).toEqual([])
    expect(
      generateSchedule(priorities, { workdayStart: 540, workdayEnd: 540 }),
    ).toEqual([])
  })
})
