---
title: 'Track a topic'
type: feature
ticket: '1'
created: '2026-12-19'
status: built
baseline_revision: 'acf6fc322079dfc0aae517d90583c8a376375b28'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-todo-app/epic-todo-app.md
  - _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md
  - _bmad-output/epic-todo-app/tickets/story-track-a-topic.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-01, REQ-02, REQ-03, REQ-04, REQ-11, REQ-12, REQ-13, REQ-14, REQ-15, REQ-16, REQ-17, REQ-18, REQ-19, REQ-20, REQ-21, REQ-22, REQ-23, REQ-29, INV-1, INV-2

**Problem:** There is no app yet. The owner needs to sign in with Google on a live site and track topics and steps, with progress and status computed from the steps.

**Approach:** A React + Vite + TypeScript single-page app at the repo root, backed by Supabase (Google sign-in plus two tables guarded by row-level security), deployed to GitHub Pages by a GitHub Actions workflow. Progress, status and name rules are pure functions with unit tests.

## Boundaries & Constraints

**Always:** INV-1 — each Google account sees only its own topics and steps, enforced by the data service itself, not only by app filtering. INV-2 — progress and status are computed from the steps on every render, never stored. Save first, then update the screen from the saved result, so a failed save leaves the screen unchanged.

**Never:** live sync between devices, offline banner, disabled controls, or a failed-save error message (story 2, Same data everywhere). Filters, Clear done, empty-state-per-filter message, or active-days count (story 3, Focus and tidy). Reordering, notes, tags, dark mode (epic out of scope). Committing Supabase keys or any `.env` file.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-01 | Signed out | No session | Only the "Sign in with Google" screen | — |
| REQ-04 | Sign out | Choose "Sign out" | Topics gone; sign-in screen | — |
| INV-1 | Other account | Second account signs in; or queries first account's rows | Empty list; no rows | Data service returns nothing |
| REQ-11 | Add topic | "TypeScript" | Topic at 0%, Not started | — |
| REQ-12 | Empty name | "" or "   " as topic or step | Nothing added | Input ignored |
| REQ-14 | Cancel delete | Delete topic, cancel | Topic and steps kept | — |
| REQ-15 | Confirm delete | Delete topic, confirm | Topic and its steps removed, also after reload | — |
| REQ-19 | Delete step | Delete a step | Removed, no confirmation | — |
| REQ-20 | Rounding | 1/4, 2/3, 299/300, 0 steps | 25%, 66%, 99%, 0% | — |
| REQ-21–23, INV-2 | Status | 0/3; 1/3; 3/3; 0 steps; untick from Done; add step to Done | Not started; In progress; Done; Not started; In progress; In progress | — |
| REQ-29 | Phone | 360 px viewport | No horizontal scroll | Long names wrap (A-3) |

</frozen-after-approval>

## Code Map

Greenfield: the repo holds only BMad files (`_bmad/`, `_bmad-output/`, `.claude/`, `.github/modernize/`, `skills-lock.json`). No git remote yet. Node 26, npm 11. Do not touch `_bmad*`, `.claude/`, `.github/modernize/`.

- `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html` -- new Vite react-ts project at repo root; `base: './'` so the build works under any GitHub Pages repo path; Vitest for tests.
- `supabase/migrations/001_topics_steps.sql` -- new schema the person runs in the Supabase SQL editor.
- `src/lib/progress.ts` -- new pure `progressPercent(steps)`, `topicStatus(steps)`, `isValidName(name)`.
- `src/lib/supabase.ts` -- new client from `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- `src/data/topics.ts` -- new data calls (load, add/rename/delete topic, add/tick/rename/delete step).
- `src/App.tsx`, `src/components/*.tsx`, `src/index.css` -- new screens.
- `.github/workflows/deploy.yml` -- new Pages deploy.

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `.gitignore`, `.env.example` -- scaffold Vite + React + TS + Vitest + `@supabase/supabase-js`; ignore `node_modules`, `dist`, `.env*` except `.env.example` -- project baseline.
- [x] `src/lib/progress.ts`, `src/lib/progress.test.ts` -- pure rules plus tests for every matrix row on REQ-12, REQ-20–23 -- INV-2 and the delivery constraint's unit tests.
- [x] `supabase/migrations/001_topics_steps.sql` -- `topics` (id, user_id default `auth.uid()`, name, created_at) and `steps` (id, topic_id references topics on delete cascade, user_id default `auth.uid()`, name, ticked, created_at); enable row-level security with select/insert/update/delete policies `user_id = auth.uid()` on both -- INV-1, REQ-15.
- [x] `src/lib/supabase.ts`, `src/data/topics.ts` -- client and data calls; each write returns the saved row, ordered by created_at -- save-then-render.
- [x] `src/App.tsx`, `src/components/SignIn.tsx`, `src/components/TopicList.tsx`, `src/components/TopicCard.tsx`, `src/components/EditableName.tsx` -- session via `getSession` and `onAuthStateChange`; Google sign-in with redirect back to the current page; sign out; topic and step add, inline rename, tick, delete with `window.confirm` for topics only -- REQ-01–04, REQ-11–19.
- [x] `src/index.css` -- single fluid layout, `overflow-wrap: anywhere` on names, works from 360 px -- REQ-29, A-3.
- [x] `.github/workflows/deploy.yml` -- on push to master: `npm ci`, `npm test`, `npm run build` with Supabase values from repository variables, deploy `dist` with `actions/deploy-pages` -- live site.
- [x] `README.md` -- setup steps for the person: Supabase project, run the migration, Google provider and redirect URLs, GitHub repo variables, Pages source set to GitHub Actions; local dev with `.env.local` -- hitl.

**Acceptance Criteria:**
- REQ-02: WHEN the owner chooses "Sign in with Google", the app shall return to the site signed in with that Google account.
- REQ-13, REQ-17, REQ-18: WHEN the owner reloads after a rename or tick, the app shall show the saved name or tick state.
- Live site: WHEN the deploy workflow finishes, the app shall load from the repository's GitHub Pages address.

## Implementation Notes

- Implemented directly in the main session. No implementation subagent was used.
- Added screen tests (`src/App.test.tsx`, `src/components/TopicList.test.tsx`) with the data layer and auth mocked, beside the unit tests, so the matrix rows for REQ-01, REQ-04, REQ-11, REQ-12, REQ-14, REQ-15 and REQ-19 run in CI.
- Matrix audit: two rows have no automated test and are checked by hand on the live site. INV-1 depends on Supabase row-level security, and REQ-29 is the 360 px layout.
- Deploy uses Node 24, because vitest and jsdom need Node 22.12 or later.

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens): 5 findings, verdicts high 0 / medium 3 / low 2 / false 0 / maybe-false 0. All routed to patch; none deferred.

| Finding | Verdict | Route | Evidence / action |
|---|---|---|---|
| Updates and deletes that match no row count as saved; state built from the typed values | medium | patch | Supabase returns no error when RLS or a missing row means no row changes. Every write now uses `.select().single()` and the screen uses the returned row. |
| A failed add or rename drops the typed text | medium | patch | `saveThen` swallowed errors. It now logs and rethrows. AddForm and EditableName keep their input on failure. New tests cover both. |
| A second submit while saving inserts a duplicate | low | patch | Can happen on a slow phone. A ref guard plus a disabled button stop it. New test. |
| A failed first load shows "Loading…" forever | medium | patch | Load errors were only logged. The screen now shows an alert telling the owner to reload. New test. |
| Missing Supabase variables give a blank live page | low | patch | The deploy workflow now fails with a message naming the variables when either one is empty. |

## Design Notes

- Save then render: call the data service, and only on success replace local state with the returned row. This keeps the screen unchanged on failure now and gives story 2 one place to add its error message.
- `window.confirm` for topic delete: the simplest confirmation that meets REQ-14; no UX design exists for a custom dialog.
- RLS is the INV-1 guarantee; the app never filters by user id itself, so a bug in the app cannot leak another account's rows.
- The anon key is public by design; RLS protects the data. It still comes from repository variables, never from committed files.

## Verification

**Commands:**
- `npm test` -- expected: all progress, status and name tests pass.
- `npm run build` -- expected: type-check and build succeed, `dist/index.html` uses relative asset paths.

**Manual checks (if no CLI):**
- After the person's setup and a push: the story's Verification table on the live site, including the second-account and direct-query checks for INV-1, and a 360 px viewport.
