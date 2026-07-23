import { useEffect, useState } from 'react'
import type { Priority, WeekConfig, WeekSchedule } from './types'
import { generateSchedule } from './lib/generateSchedule'
import { loadState, saveState } from './lib/storage'
import TopThreeForm from './components/TopThreeForm'
import WeekGrid from './components/WeekGrid'
import Legend from './components/Legend'
import WorkdayControls from './components/WorkdayControls'

const DEFAULT_PRIORITIES: Priority[] = [
  { id: 'p1', title: '', category: 'deep-work' },
  { id: 'p2', title: '', category: 'learn' },
  { id: 'p3', title: '', category: 'admin' },
]

const DEFAULT_CONFIG: WeekConfig = { workdayStart: 9 * 60, workdayEnd: 17 * 60 }

export default function App() {
  // Restore synchronously on first render (lazy initializers) so the save
  // effect below can never race with — and clobber — the restored state.
  const [saved] = useState(loadState)
  const [priorities, setPriorities] = useState<Priority[]>(
    () => saved?.priorities ?? DEFAULT_PRIORITIES,
  )
  const [config, setConfig] = useState<WeekConfig>(
    () => saved?.config ?? DEFAULT_CONFIG,
  )
  const [schedule, setSchedule] = useState<WeekSchedule | null>(
    () => saved?.schedule ?? null,
  )
  const [view, setView] = useState<'form' | 'schedule'>(
    saved?.schedule ? 'schedule' : 'form',
  )

  // Mirror state to localStorage whenever it changes.
  useEffect(() => {
    saveState({ priorities, config, schedule })
  }, [priorities, config, schedule])

  const build = (cfg: WeekConfig): WeekSchedule => ({
    blocks: generateSchedule(priorities, cfg),
    config: cfg,
    generatedAt: new Date().toISOString(),
  })

  const handleGenerate = () => {
    setSchedule(build(config))
    setView('schedule')
  }

  const handleConfigChange = (next: WeekConfig) => {
    setConfig(next)
    // Keep the visible grid in sync with the new workday immediately.
    setSchedule({ ...build(next) })
  }

  return (
    <div className="mx-auto min-h-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Weekly Top-3 Ritual
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--text-muted)]">
          Proactively design your week around what matters — a Sunday ritual that
          turns your three priorities into a color-coded, 80%-focused calendar.
        </p>
      </header>

      {view === 'form' ? (
        <div className="max-w-2xl">
          <TopThreeForm
            priorities={priorities}
            onChange={setPriorities}
            onGenerate={handleGenerate}
          />
        </div>
      ) : (
        schedule && (
          <div className="flex flex-col gap-5">
            <Legend priorities={priorities} blocks={schedule.blocks} />
            <WorkdayControls
              config={config}
              onConfigChange={handleConfigChange}
              onRegenerate={() => setSchedule(build(config))}
              onEdit={() => setView('form')}
            />
            <WeekGrid blocks={schedule.blocks} config={schedule.config} />
          </div>
        )
      )}

      <footer className="mt-12 border-t border-[var(--border)] pt-4 text-xs text-[var(--text-muted)]">
        Built from <em>The Manager's Handbook</em> — “proactive calendar design.”
        Your plan is saved in your browser only.
      </footer>
    </div>
  )
}
