import type { Block, Priority, WeekConfig } from '../types'

export const SLOT = 30 // minutes per schedulable slot
export const MAX_BLOCK_SLOTS = 6 // 180 min — cap so no block swallows a day
export const WORK_DAYS = 5 // Mon–Fri
/** Rank weights: priority #1 gets the most time, #3 the least. */
export const RANK_WEIGHTS = [3, 2, 1]

/**
 * Largest-remainder apportionment: split `total` into integer parts
 * proportional to `weights`, summing exactly to `total`. Ties broken toward
 * earlier (higher-weight) entries, so results are non-increasing when weights
 * are non-increasing.
 */
export function apportion(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0)
  if (sum === 0 || total <= 0) return weights.map(() => 0)

  const quotas = weights.map((w) => (total * w) / sum)
  const floors = quotas.map(Math.floor)
  let remaining = total - floors.reduce((a, b) => a + b, 0)

  const order = quotas
    .map((q, i) => ({ i, frac: q - Math.floor(q) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i)

  const result = [...floors]
  for (let k = 0; k < order.length && remaining > 0; k++) {
    result[order[k].i]++
    remaining--
  }
  return result
}

/** Drop empty priorities and cap at three — the ritual is a *top-3*. */
export function validPriorities(priorities: Priority[]): Priority[] {
  return priorities.filter((p) => p.title.trim() !== '').slice(0, 3)
}

/**
 * Deterministically build a Mon–Fri schedule from the top-3 priorities.
 *
 * Each day reserves ~20% at the end as an unlabeled buffer; the remaining ~80%
 * is split across priorities by rank weight (3:2:1). Block *order* rotates by
 * day so the week reads as a varied grid rather than five identical columns,
 * while per-priority totals stay exactly rank-weighted.
 */
export function generateSchedule(
  priorities: Priority[],
  config: WeekConfig,
): Block[] {
  const valid = validPriorities(priorities)
  const dayMinutes = config.workdayEnd - config.workdayStart
  if (valid.length === 0 || dayMinutes <= SLOT) return []

  // Slots of priority time per day, targeting 80% but always leaving >= 1
  // buffer slot so every day keeps a visible buffer.
  const maxSlots = Math.floor(dayMinutes / SLOT) - 1
  const targetSlots = Math.round((dayMinutes * 0.8) / SLOT)
  const slotsPerDay = Math.max(1, Math.min(targetSlots, maxSlots))

  const weights = valid.map((_, i) => RANK_WEIGHTS[i] ?? 1)
  const perDayCounts = apportion(slotsPerDay, weights)

  const blocks: Block[] = []

  for (let day = 0; day < WORK_DAYS; day++) {
    // Rotate the lay-out order by day for visual variety; counts stay tied to
    // each priority's rank, so weekly totals are unaffected.
    const rot = day % valid.length
    const order = [...valid.keys()]
      .map((k) => (k + rot) % valid.length)
      .map((idx) => ({ priority: valid[idx], count: perDayCounts[idx] }))

    let cursor = config.workdayStart
    for (const { priority, count } of order) {
      let remaining = count
      while (remaining > 0) {
        const chunk = Math.min(remaining, MAX_BLOCK_SLOTS)
        const startMin = cursor
        const endMin = cursor + chunk * SLOT
        blocks.push({
          day,
          startMin,
          endMin,
          priorityId: priority.id,
          category: priority.category,
          label: priority.title.trim(),
        })
        cursor = endMin
        remaining -= chunk
      }
    }

    if (cursor < config.workdayEnd) {
      blocks.push({
        day,
        startMin: cursor,
        endMin: config.workdayEnd,
        priorityId: null,
        category: null,
        label: 'Buffer',
      })
    }
  }

  return blocks
}

export interface AllocationSummary {
  priorityMinutes: number
  bufferMinutes: number
  totalMinutes: number
  /** Fraction of scheduled time spent on priorities (0–1). */
  priorityShare: number
}

/** Compute how much of the generated week lands on priorities vs. buffer. */
export function allocationSummary(blocks: Block[]): AllocationSummary {
  let priorityMinutes = 0
  let bufferMinutes = 0
  for (const b of blocks) {
    const mins = b.endMin - b.startMin
    if (b.priorityId === null) bufferMinutes += mins
    else priorityMinutes += mins
  }
  const totalMinutes = priorityMinutes + bufferMinutes
  return {
    priorityMinutes,
    bufferMinutes,
    totalMinutes,
    priorityShare: totalMinutes === 0 ? 0 : priorityMinutes / totalMinutes,
  }
}
