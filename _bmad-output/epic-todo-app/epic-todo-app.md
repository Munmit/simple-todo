---
type: epic
title: Todo App
okrs: [OKR-1]
invariants: [INV-1, INV-2]
sources:
  - _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md
companions:
  - _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md
after: []
refined: true
risk: medium
---

# Todo App

## Description

Learning Tracker: a web app on GitHub Pages where the owner signs in with Google, adds learning topics, breaks them into steps, and ticks steps off. Each topic shows progress and status computed from its steps, and the same data shows on laptop and phone. Full journeys, edge cases and seams live in the [epic PRD](prd-epic-todo-app/prd-epic-todo-app.md).

## Outcome

The owner sees every topic they are learning and how far along each is, on any device, and uses the app at least 5 of 7 days (OKR-1).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Days the owner uses the app | None (no app) | 5 of 7 days | 7 of 7 days | 14 days in a row | Active-days count on the main screen (REQ-30), read by the owner | S3 |

## Invariants

- **INV-1 — Own data only:** The app shall show each Google account only the topics and steps that this account created.
- **INV-2 — Computed progress:** The app shall derive each topic's progress and status from the topic's steps only.

## Requirements

Sign-in and sync
- **REQ-01 — Signed-out screen:** WHILE the owner is signed out, the app shall show only the "Sign in with Google" screen.
- **REQ-02 — Google sign-in:** WHEN the owner chooses "Sign in with Google", the app shall sign the owner in with the owner's Google account.
- **REQ-03 — Show own topics:** WHEN the owner signs in, the app shall show the topics of that Google account.
- **REQ-04 — Sign out:** WHEN the owner chooses "Sign out", the app shall remove the owner's topics from the screen.
- **REQ-05 — Sync between devices:** WHEN the owner saves a change on one device, the app shall show the change on other devices within 10 seconds.
- **REQ-06 — Offline read-only view:** IF the device loses its connection, THEN the app shall keep showing the last loaded topics and steps.
- **REQ-07 — Offline banner:** WHILE the device is offline, the app shall show an "Offline — read-only" banner.
- **REQ-08 — Offline controls disabled:** WHILE the device is offline, the app shall disable every add, edit, delete and tick control.
- **REQ-09 — Back online:** WHEN the connection returns, the app shall remove the offline banner and enable the controls.
- **REQ-10 — Failed save:** IF the data service rejects a change, THEN the app shall show an error message and keep the screen as it was before the change.

Topics
- **REQ-11 — Add topic:** WHEN the owner submits a topic name, the app shall add the topic with progress 0% and status "Not started".
- **REQ-12 — Reject empty name:** IF the owner submits an empty or spaces-only topic or step name, THEN the app shall not add the item.
- **REQ-13 — Rename topic:** WHEN the owner confirms a new topic name, the app shall save the new name.
- **REQ-14 — Confirm topic delete:** WHEN the owner chooses to delete a topic, the app shall ask for confirmation.
- **REQ-15 — Delete topic:** WHEN the owner confirms a topic delete, the app shall remove the topic and all its steps.

Steps
- **REQ-16 — Add step:** WHEN the owner submits a step name in a topic, the app shall add an unticked step to that topic.
- **REQ-17 — Tick step:** WHEN the owner ticks or unticks a step, the app shall save the new step state.
- **REQ-18 — Rename step:** WHEN the owner confirms a new step name, the app shall save the new name.
- **REQ-19 — Delete step:** WHEN the owner deletes a step, the app shall remove the step from its topic without confirmation.

Progress and status
- **REQ-20 — Progress value:** The app shall show each topic's progress as ticked steps divided by all steps, rounded down to a whole percent.
- **REQ-21 — Not started:** The app shall show status "Not started" for a topic with zero ticked steps.
- **REQ-22 — In progress:** The app shall show status "In progress" for a topic with some, but not all, steps ticked.
- **REQ-23 — Done:** The app shall show status "Done" for a topic with at least one step and all steps ticked.

Filters and tidy-up
- **REQ-24 — Filters:** WHEN the owner picks a filter, the app shall show only topics that match it: All, Active (Not started or In progress), or Done.
- **REQ-25 — Confirm clear done:** WHEN the owner chooses "Clear done", the app shall ask for confirmation.
- **REQ-26 — Clear done:** WHEN the owner confirms "Clear done", the app shall remove every topic with status "Done".
- **REQ-27 — Remember filter:** WHEN the owner reopens the app on a device, the app shall show the filter last picked on that device.
- **REQ-28 — Empty state:** IF no topics match the picked filter, THEN the app shall show a message that names the filter.

Layout and measurement
- **REQ-29 — Phone layout:** The app shall show every control without horizontal scrolling on screens 360 px wide or wider.
- **REQ-30 (OKR-1) — Active days:** The app shall show the number of days, out of the last 7, on which the owner saved at least one change.

## Story Coverage Matrix

Adopted verbatim from the PRD's Chunky story slice map.

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1 — Track a topic** | The owner signs in on the live GitHub Pages site and tracks topics and steps with computed progress (UJ-1) | REQ-01 – REQ-04, REQ-11 – REQ-23, REQ-29 | INV-1, INV-2 | — |
| **S2 — Same data everywhere** | Changes appear on the other device; offline shows read-only data (UJ-2, UJ-3) | REQ-05 – REQ-10 | INV-1 | — |
| **S3 — Focus and tidy** | Filters, clear done, empty states and the active-days count (UJ-4) | REQ-24 – REQ-28, REQ-30 | INV-2 | OKR-1 |

## Done when

- The owner signs in with Google on the live GitHub Pages site and walks UJ-1 to UJ-4 end to end on a laptop and a 360 px phone.
- A second Google account signs in and sees an empty topic list (INV-1).
- Unit tests pass for the progress, status and filter rules, including 2 of 3 = 66%, 299 of 300 = 99%, and a stepless topic staying Not started (INV-2, REQ-20 – REQ-24).
- A tick on the phone shows on the laptop within 10 seconds without a reload, and an offline device shows the read-only banner with controls disabled (REQ-05 – REQ-09).
- The main screen shows the active-days count, and the owner reads it at 5 of 7 or better after a week of use (OKR-1).

## Boundaries

- Non-goal (v1): editing while offline, reminders, target dates, notes or links on topics and steps, sharing with other people, tags or categories, charts and statistics, dark mode, reordering topics or steps.
- Touch point: Google sign-in — proof of the owner's account; owner: Google.
- Touch point: hosted data service — stores topics and steps and pushes changes to other devices; owner: the owner's free Supabase account (OQ-4).
- Touch point: GitHub Pages — hosts the app files; owner: the owner's GitHub account.

## References

- prd — _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md, sections Requirements, Rules edge cases and failure modes, Chunky story slice map
- prd — _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md, section Seams

## Notes

- Constraint: React + Vite + TypeScript; unit tests cover the progress, status and filter rules (PRD Context).
- Assumption: A-1 — when two devices edit the same item at once, the later save wins. Revisit at S2.
- Assumption: A-2 — each device remembers its own last filter (REQ-27). Revisit at S3.
- Assumption: A-3 — no name length limit; long names wrap. Revisit at S1.
- Assumption: A-4 — supported browsers are current Chrome, Safari and Firefox on laptop and phone. Revisit at S1.
- Decision (2026-12-19): no separate epic PRD; the final prd-epic settles the product questions and stakes are personal.
- Decision (2026-12-19): OQ-4 settled by the owner — the hosted data service is Supabase (free tier, Google sign-in).
- Decision (2026-12-19): the epic keeps the title "Todo App"; the product name in the app stays "Learning Tracker" per the PRD.
- Decision (2026-12-19): stories adopted verbatim from the PRD slice map; build order 1 → 2 → 3, and Focus and tidy waits on Same data everywhere because both change the topic list screen and save path.
