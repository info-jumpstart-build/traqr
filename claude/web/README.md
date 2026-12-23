# Traqr — alternative web client

A hand-built React front end for the traqr data model, written as a
counterpoint to the generated client in `gen/web`. Same API contract, same
metadata model (`traqr.csv`), a very different user experience: the generated
client gives you one list page and one edit form per table, while this one is
organised around how people actually track work — a board, a backlog, a
roadmap, and a deep issue view.

```bash
cd claude/web
npm install
npm run dev          # http://localhost:5064
```

Port 5064 is deliberate — the generated client runs on 5063, so both can run
side by side for comparison.

## Data: live API with an offline fallback

### Connecting to the REST backend

```bash
bin/api.sh              # API binds the first free port in 5200-5300
bin/import_data.sh      # seed the database, if you haven't
cd claude/web && npm run dev
```

`apiBaseUrl` is read from **`usr/web/public/config.json`** — the same
hand-edited, gitignored file the generated client uses, so both front ends
point at the same server. `vite.config.ts` serves it at `/config.json` for dev
and preview. Without that plugin, Vite's SPA fallback answers `/config.json`
with `index.html` and a 200, and the app silently drops to a default base URL
and looks permanently offline.

If the API bound to something other than 5200 (the range is 5200–5300, first
free port wins — check `bin/logs/api.log`), update `apiBaseUrl` to match.

The browser console reports what happened on every boot:

```
[traqr] API base URL: http://localhost:5200
[traqr] live: 30 issues, 4 projects from http://localhost:5200
```

The API is generated `--noauth`: it identifies callers by the `X-User` header
and, when absent, falls back to the server process's own OS user. The database
seed (`traqr.currentuser.generated.sql`) creates a principal with that same OS
username and grants it every operation, so the no-header path normally
authorizes. If the API runs as a different user, set `apiUser` in
`config.json` to an email or username present in `core.principal`.

### Contract

On boot the app loads every table through the standard generated routes:

```
GET /api/<obj>          GET /api/<obj>/{id}
POST /api/<obj>         PUT /api/<obj>/{id}         DELETE /api/<obj>/{id}
```

If the API is unreachable — or reachable but unseeded — the app falls back to a
bundled sample dataset and shows a "Demo mode" banner. In that mode everything
stays fully interactive; writes live in memory and are lost on refresh. This
means `npm run dev` alone gives you a working demo with no backend, database,
or seeding step.

`src/data/mockData.ts` is generated from `usr/data/ref/*.csv` and
`usr/data/sample/*.csv` — the same files `bin/import_data.sh` loads into
Postgres — so the offline demo and a freshly seeded server show identical
content. Regenerate it rather than hand-editing.

When live, writes are optimistic: local state updates immediately, the API call
follows, and failures are logged. A Server-Sent Events subscription to
`/api/Notification/stream` refreshes the dataset when another client changes a
row.

## Screens

| Route | What it does |
|---|---|
| `/` | Dashboard — my work, active sprint burn-down, overdue and blocked issues, per-project progress, recent activity |
| `/board` | Kanban board — drag issues between statuses, swimlanes by epic or assignee, active-sprint or all-issues scope |
| `/backlog` | Backlog and sprint planning — drag issues between sprints and the backlog, per-sprint progress and estimate rollups, complete-sprint rollover |
| `/roadmap` | Epic timeline — quarter/month zoom, progress-filled bars, release milestones, expandable child issues |
| `/task/:id` | Issue detail — inline edit of every field, subtasks with checkboxes, linked issues, labels, watchers, comments, work log, attachments |
| `/admin/:table` | Schema-driven CRUD for reference and setup tables, with delete blocked when other rows still reference the row |

`⌘K` (or `/`) opens a command palette that searches issues by key, title and
description, and runs navigation and app commands.

## Layout

```
src/
  app/          shell, sidebar, top bar, theme, project switcher, command palette
  data/         types, API client, store, selectors, generated mock dataset
  pages/        one file per screen
  ui/           icon set, primitives, domain components, shared filter bar
  __smoke__/    render and data-integrity tests
```

Design tokens live in `src/index.css` as bare `R G B` triplets, consumed via
Tailwind's `rgb(var(--token) / <alpha-value>)` wiring, so every utility class
supports opacity modifiers and light/dark switch by toggling one class on
`<html>`.

The icon set is hand-rolled inline SVG (`src/ui/Icon.tsx`) so the app carries
no icon dependency. Drag and drop uses native HTML5 drag events — no DnD
library.

## Checks

```bash
npm run typecheck   # tsc, strict, noUnusedLocals
npm run build       # typecheck + production bundle
npm test            # data integrity + every route mounts in jsdom

# Connectivity, against a running API:
SCENARIO=live       npx vite-node src/__smoke__/live.test.tsx
SCENARIO=wrong-port npx vite-node src/__smoke__/live.test.tsx
SCENARIO=unseeded   npx vite-node src/__smoke__/live.test.tsx
SCENARIO=spa-html   npx vite-node src/__smoke__/live.test.tsx
```

`npm test` runs two suites: 57 assertions over the seed data (all ids ≥ 100,
every foreign key resolves, no duplicate ids, selectors return what the screens
expect) and a jsdom mount of all nine routes that fails on any `console.error`
during render.

## Notes and limitations

- Auth is not wired up. The generated client uses Auth0; this one talks to the
  API unauthenticated, which matches a `--noauth` generated server.
- Board and backlog ordering is by id within a column. There is no persisted
  rank field in the model, so drag-and-drop changes status or sprint, not
  relative position.
- The `is_active` / `txn_id` row-versioning columns are respected on read
  (soft-deleted rows are filtered out) but history is not surfaced in the UI.
