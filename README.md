# Weekly Top-3 Ritual

A small web app that turns a **Sunday top-3 planning ritual** into a color-coded,
80%-focused Mon–Fri calendar. Write down the three things that matter most this
week, and the app designs a schedule that spends ~80% of your workday on them —
leaving the rest as deliberate buffer.

It's both a real personal planning tool and a portfolio piece: no backend, no
accounts, no calendar API. Your plan lives in your browser.

> **Live demo:** _add your GitHub Pages URL here after deploying (see below)._

## Screenshots

| Sunday input | Generated week | Mobile agenda |
| --- | --- | --- |
| `docs/form.png` | `docs/week.png` | `docs/mobile.png` |

_(Drop screenshots into `docs/` and update these paths — the app renders exactly
what you see there.)_

## The problem it solves

From *The Manager's Handbook*'s chapter on managing your time and calendar: the
highest-leverage habit is **proactive calendar design** — deciding, in advance,
what the week should be about and building the calendar around a written top-3,
targeting 80%+ of your time on those priorities. Most calendars are the opposite:
reactive, filled by whoever asks first.

This app operationalizes that one habit and nothing else.

## Key design decision: top-3 → 80% schedule

The core flow is intentionally narrow:

1. **Capture** three priorities, each tagged with a category (Deep Work, Learn,
   Admin, Personal, Health) from a fixed color palette.
2. **Generate** a Mon–Fri week where ~80% of each day is priority time and ~20%
   is an unlabeled buffer at the end of the day.

### Why rank-weighted allocation

The 80% isn't split evenly. Priority **#1 gets the most time, #3 the least**
(a `3:2:1` weight → roughly 40% / 27% / 13% of the workable day). This mirrors
the source's point about spending *disproportionate* time on your highest-leverage
work: your #1 priority should visibly dominate the week, not just tie for first.

The generator ([`src/lib/generateSchedule.ts`](src/lib/generateSchedule.ts)) is a
pure, deterministic function covered by unit tests
([`generateSchedule.test.ts`](src/lib/generateSchedule.test.ts)) asserting the
invariants that matter: the 80/20 split holds within rounding, totals are
rank-ordered, every priority appears, blocks stay inside the workday, and each day
keeps a buffer. Block *order* rotates by weekday so the grid reads as a varied
week rather than five identical columns.

## Tech

- **React 19 + TypeScript**, built with **Vite**.
- **Tailwind CSS v4** (via `@tailwindcss/vite`) for styling; light/dark aware.
- **Vitest** for the generator's unit tests.
- State persists to **`localStorage`** — no backend, so a plan survives reloads
  and week-over-week use.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # generator invariants
npm run build      # production build to dist/
```

## Deploy to GitHub Pages

`vite.config.ts` uses `base: './'` (relative asset URLs), so the build works from
any Pages path without further config.

```bash
git init && git add -A && git commit -m "Weekly Top-3 Ritual"
# create a GitHub repo, then:
git remote add origin git@github.com:<you>/<repo>.git
git push -u origin main

npm run deploy     # builds and pushes dist/ to the gh-pages branch
```

Then, in the repo's **Settings → Pages**, set the source to the **`gh-pages`**
branch. Your site publishes at `https://<you>.github.io/<repo>/`.

## Roadmap

The source chapter covers more than proactive calendar design. Those lessons were
**deliberately scoped out of v1** — not missed — and map to concrete next steps:

- **Calendar audits** — import your real calendar and compare stated top-3 against
  where time actually went. Deferred because v1 has no backend or calendar API;
  it's the highest-value next step and the natural reason to add a data layer.
- **Energy audits** — map activities on a leverage-vs-energy grid to decide what to
  drop, delegate, or double down on. Deferred as scope for a weekend build; it's
  additive UI on top of the blocks that already exist.
- **Meeting deflection / batching** — deflect meetings to async and batch the
  unavoidable ones onto specific days. v1's unlabeled end-of-day buffer is the
  placeholder; v2 would let you mark and cluster real meetings there.
- **Leverage scoring** — assist the judgment of *which* three priorities to pick.
  Deferred on purpose: in v1 the human top-3 input is the leverage decision, kept
  manual rather than faked with a heuristic.

Each is left as an intentional boundary so the one habit v1 does implement —
top-3 → 80% schedule — stays sharp.

## Attribution

Built from the "Managing your time and calendar" chapter of
*The Manager's Handbook*.
