// Domain types for the Weekly Top-3 Ritual.

export type CategoryId = 'deep-work' | 'learn' | 'admin' | 'personal' | 'health'

export interface Category {
  id: CategoryId
  label: string
  /** Block background color. */
  color: string
  /** Accessible foreground color to pair with `color`. */
  text: string
}

export interface Priority {
  id: string
  title: string
  category: CategoryId
}

export interface Block {
  /** 0 = Monday .. 4 = Friday */
  day: number
  /** Minutes from midnight. */
  startMin: number
  endMin: number
  /** null = unlabeled buffer block. */
  priorityId: string | null
  category: CategoryId | null
  /** Priority title, or "Buffer". */
  label: string
}

export interface WeekConfig {
  /** Workday start, minutes from midnight. */
  workdayStart: number
  /** Workday end, minutes from midnight. */
  workdayEnd: number
}

export interface WeekSchedule {
  blocks: Block[]
  config: WeekConfig
  /** ISO timestamp of when this schedule was generated. */
  generatedAt: string
}
