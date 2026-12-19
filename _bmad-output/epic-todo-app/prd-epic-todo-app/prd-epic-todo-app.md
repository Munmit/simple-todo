---
title: "Learning Tracker — Epic PRD"
template: prd-epic
label: "Epic PRD"
version: 1.2.0
status: final
created: "2026-12-19"
updated: "2026-12-19"
sources: []
---

# Learning Tracker — Epic PRD

## Table of Contents
- [Context](#context) — problem, owner, success measure, what is out
- [Invariants](#invariants) — rules that always hold
- [Journeys and flows](#journeys-and-flows) — UJ-1..UJ-4
- [Requirements](#requirements) — REQ-01..REQ-30
- [Rules, edge cases and failure modes](#rules-edge-cases-and-failure-modes) — empty input, offline, rounding
- [Instrumentation](#instrumentation) — active days
- [Seams](#seams) — Google sign-in, data service, GitHub Pages
- [Product specifics](#product-specifics) — platforms
- [Chunky story slice map](#chunky-story-slice-map) — 3 stories, coverage matrix
- [Open questions](#open-questions)
- [Assumptions](#assumptions) — accepted defaults to revisit

## Context
**Problem and who has it:** The owner (one person) learns several topics at once and has no single place to see what they are learning and how far along each topic is.

**What it is:** Learning Tracker, a web app where the owner adds topics, breaks each topic into steps, and ticks steps off. Each topic shows a percentage and a status computed from its steps.

**Where it is used:** In a web browser on the owner's laptop and phone, with the same data on both. The app is published on GitHub Pages. The owner signs in with Google. Data lives in a hosted data service so both devices stay in step.

**Delivery constraint:** React + Vite + TypeScript. Unit tests cover the progress, status and filter rules.

**Shared nouns:** *owner* (the signed-in Google account), *topic* (something the owner learns), *step* (one tickable part of a topic), *progress* (percentage of ticked steps), *status* (Not started, In progress, Done), *filter* (All, Active, Done).

**Key result:**
- **OKR-1 — Daily use:** The owner uses Learning Tracker every day for a week. Passable: 5 of 7 days. Good: 7 of 7 days. Excellent: 14 days in a row. Measured by the active-days count (see [Instrumentation](#instrumentation)).

**Out for v1:** editing while offline, reminders, target dates, notes or links on topics and steps, sharing with other people, tags or categories, charts and statistics, dark mode, reordering topics or steps.

## Invariants
- **INV-1 — Own data only:** The app shall show each Google account only the topics and steps that this account created.
- **INV-2 — Computed progress:** The app shall derive each topic's progress and status from the topic's steps only.

## Journeys and flows
**UJ-1 — The owner starts tracking a new topic (laptop)**
1. The owner opens Learning Tracker and sees a "Sign in with Google" screen. (REQ-01, REQ-02)
2. The owner signs in and sees an empty topic list with an empty-state message. (REQ-03, REQ-28)
3. The owner types "TypeScript" and presses Enter. The topic appears with 0% and "Not started". (REQ-11, REQ-12)
4. The owner adds the steps "Basic types", "Generics", "Utility types" and "Decorators". (REQ-16)
5. Value moment: the owner ticks "Basic types" and the topic changes to 25% and "In progress". (REQ-17, REQ-20, REQ-21, REQ-22)

Alternate: the owner renames a topic or step, deletes a step, or deletes a whole topic after a confirmation. (REQ-13, REQ-14, REQ-15, REQ-18, REQ-19)

**UJ-2 — The owner checks progress on the phone**
1. On the bus, the owner opens Learning Tracker on the phone, already signed in.
2. The owner sees "TypeScript — 25% — In progress", the same as on the laptop. (REQ-05)
3. The owner ticks "Generics". The topic changes to 50%. (REQ-17, REQ-20)
4. Value moment: at home, the laptop already shows 50% without a reload. (REQ-05)

**UJ-3 — The owner has no signal**
1. The phone goes offline. The app keeps showing the last loaded topics and an "Offline — read-only" banner. (REQ-06, REQ-07)
2. The owner tries to tick a step. The tick control is disabled. (REQ-08)
3. The signal returns. The banner goes away and the controls work again. (REQ-09)

**UJ-4 — The owner focuses and tidies up**
1. The owner picks the "Active" filter and sees only Not started and In progress topics. (REQ-24)
2. The owner ticks the last step of "Git basics". It shows 100% and "Done" and leaves the Active list. (REQ-23, REQ-24)
3. The owner picks "Done", then "Clear done", confirms, and the Done topics are removed. (REQ-25, REQ-26, REQ-27)
4. The owner sees "Active days: 6 of the last 7". (REQ-30)

```mermaid
flowchart LR
  A[Open app] --> B{Signed in?}
  B -- no --> C[Sign in with Google] --> D
  B -- yes --> D[Topic list]
  D --> E{Online?}
  E -- yes --> F[Add / edit / tick / delete<br/>changes sync to other devices]
  E -- no --> G[Read-only + offline banner]
  G -- signal returns --> F
```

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

## Rules, edge cases and failure modes
| Case | What the app does |
|---|---|
| Empty or spaces-only name | Does not add the topic or step (REQ-12) |
| Very long name | Wraps the text; no length limit (A-3) |
| Topic with no steps | 0%, Not started; cannot become Done (REQ-21, REQ-23) |
| 2 of 3 steps ticked (66.7%) | Shows 66%; 299 of 300 shows 99%, never 100% before Done (REQ-20) |
| Last ticked step unticked | Topic goes from Done back to In progress (REQ-22) |
| New step added to a Done topic | Topic goes back to In progress (REQ-22) |
| Device offline | Read-only view, banner, controls disabled (REQ-06–REQ-08) |
| Save rejected by the data service | Error message, screen unchanged (REQ-10) |
| Same item edited on two devices at once | Last saved change wins (A-1) |
| Another Google account signs in | Sees only its own (empty) topic list (INV-1) |
| Delete topic / Clear done | Asks first; delete step does not ask (REQ-14, REQ-19, REQ-25) |

```mermaid
stateDiagram-v2
  [*] --> NotStarted: topic added
  NotStarted --> InProgress: first step ticked
  InProgress --> Done: last step ticked
  Done --> InProgress: step unticked or new step added
  InProgress --> NotStarted: all steps unticked
```

## Instrumentation
| Measure | Proves | Where it is read | By whom |
|---|---|---|---|
| Active days in the last 7 (REQ-30) | OKR-1 bands | On the app's main screen | The owner |

## Seams
| Other side | What the app needs | Owner | When it is unavailable |
|---|---|---|---|
| Google sign-in | Proof of the owner's Google account | Google | Signed-out screen with an error message |
| Hosted data service (choice: Winston, OQ-4) | Store topics and steps; push changes to other devices | Owner's free account | Read-only view of the last loaded data (REQ-06) |
| GitHub Pages | Host the app files | Owner's GitHub account | App does not load |

## Product specifics
### Platforms
Current Chrome, Safari and Firefox on a laptop and on a phone (A-4). One layout that adapts from 360 px phone width to laptop width (REQ-29). No app-store app.

## Chunky story slice map
| Story | Outcome | Journeys |
|---|---|---|
| **S1 — Track a topic** | The owner signs in on the live GitHub Pages site and tracks topics and steps with computed progress | UJ-1 |
| **S2 — Same data everywhere** | Changes appear on the other device; offline shows read-only data | UJ-2, UJ-3 |
| **S3 — Focus and tidy** | Filters, clear done, empty states and the active-days count | UJ-4 |

**100% coverage matrix**

| Item | Story |
|---|---|
| INV-1, INV-2 | S1 |
| REQ-01 – REQ-04 | S1 |
| REQ-05 – REQ-10 | S2 |
| REQ-11 – REQ-23 | S1 |
| REQ-24 – REQ-28 | S3 |
| REQ-29 | S1 |
| REQ-30 (OKR-1) | S3 |

Uncovered items: none.

## Open questions
- **OQ-4 — Data service choice** (Supabase, Firebase or other; free tier; Google sign-in support). Owner: Winston (architect). Needed before: S1 build. Blocks: REQ-02, REQ-05.

## Assumptions

Accepted as written by the owner on 2026-12-19; revisit if they cause trouble during the build.

- **A-1 — Last save wins:** when two devices edit the same item at once, the later save replaces the earlier one. Revisit at: S2.
- **A-2 — Filter per device:** each device remembers its own last filter (REQ-27). Revisit at: S3.
- **A-3 — No name length limit:** long names wrap. Revisit at: S1.
- **A-4 — Browsers:** current Chrome, Safari and Firefox. Revisit at: S1.
