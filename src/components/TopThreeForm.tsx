import type { CategoryId, Priority } from '../types'
import { CATEGORIES, CATEGORY_BY_ID } from '../lib/categories'

interface Props {
  priorities: Priority[]
  onChange: (priorities: Priority[]) => void
  onGenerate: () => void
}

const RANK_LABELS = ['Your #1 priority', 'Your #2 priority', 'Your #3 priority']
const PLACEHOLDERS = [
  'e.g. Ship the portfolio site',
  'e.g. Study system design',
  'e.g. Clear the admin backlog',
]

export default function TopThreeForm({ priorities, onChange, onGenerate }: Props) {
  const canGenerate = priorities.some((p) => p.title.trim() !== '')

  const setTitle = (i: number, title: string) => {
    const next = priorities.map((p, idx) => (idx === i ? { ...p, title } : p))
    onChange(next)
  }
  const setCategory = (i: number, category: CategoryId) => {
    const next = priorities.map((p, idx) => (idx === i ? { ...p, category } : p))
    onChange(next)
  }
  // Reorder priorities — rank drives time allocation, so moving a row up gives
  // it more of the week.
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= priorities.length) return
    const next = [...priorities]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-semibold">Your Sunday top-3</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Name the three things that matter most this week. We'll design a Mon–Fri
          week that spends ~80% of your time on them and leaves the rest as buffer.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {priorities.map((p, i) => {
          const cat = CATEGORY_BY_ID[p.category]
          return (
            <div
              key={p.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
              style={{ borderLeft: `5px solid ${cat.color}` }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ background: cat.color }}
                >
                  {i + 1}
                </span>
                <input
                  type="text"
                  value={p.title}
                  placeholder={PLACEHOLDERS[i]}
                  aria-label={RANK_LABELS[i]}
                  onChange={(e) => setTitle(i, e.target.value)}
                  className="w-full rounded bg-transparent text-base font-medium text-[var(--text)] outline-offset-4 placeholder:text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                />
                <div className="flex shrink-0 flex-col">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    aria-disabled={i === 0}
                    aria-label={`Move "${p.title || `priority ${i + 1}`}" up`}
                    className="flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] transition hover:text-[var(--accent)] aria-disabled:cursor-not-allowed aria-disabled:opacity-25"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M6 15l6-6 6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    aria-disabled={i === priorities.length - 1}
                    aria-label={`Move "${p.title || `priority ${i + 1}`}" down`}
                    className="flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] transition hover:text-[var(--accent)] aria-disabled:cursor-not-allowed aria-disabled:opacity-25"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => {
                  const active = c.id === p.category
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(i, c.id)}
                      className="rounded-full px-3 py-1 text-xs font-medium transition"
                      style={
                        active
                          ? { background: c.color, color: c.text }
                          : {
                              background: 'var(--surface-2)',
                              color: 'var(--text-muted)',
                            }
                      }
                    >
                      {c.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <button
        onClick={onGenerate}
        disabled={!canGenerate}
        className="self-start rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Generate my week →
      </button>
      {!canGenerate && (
        <p className="-mt-3 text-xs text-[var(--text-muted)]">
          Add at least one priority to generate a schedule.
        </p>
      )}
    </div>
  )
}
