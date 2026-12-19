---
id: 2
type: story
title: "Same data everywhere"
parent: epic-todo-app
covers: [REQ-05, REQ-06, REQ-07, REQ-08, REQ-09, REQ-10]
okrs: []
invariants: [INV-1]
context: [_bmad-output/epic-todo-app/epic-todo-app.md, _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md]
after: [1]
refined: true
hitl: false
risk: medium
---

# Same data everywhere

## Description

A change saved on one device shows on the other within 10 seconds, and an offline device shows the last loaded data read-only with a banner. It uses the data store and save path from Track a topic.

## Requirements

Sync
- **REQ-05 — Sync between devices:** WHEN the owner saves a change on one device, the app shall show the change on other devices within 10 seconds.
- **REQ-05 — No reload:** The app shall show changes from other devices without a page reload.

Offline
- **REQ-06 — Offline read-only view:** IF the device loses its connection, THEN the app shall keep showing the last loaded topics and steps.
- **REQ-07 — Offline banner:** WHILE the device is offline, the app shall show an "Offline — read-only" banner.
- **REQ-08 — Offline controls disabled:** WHILE the device is offline, the app shall disable every add, edit, delete and tick control.
- **REQ-09 — Banner removed:** WHEN the connection returns, the app shall remove the offline banner.
- **REQ-09 — Controls enabled:** WHEN the connection returns, the app shall enable the controls.
- **REQ-09 — Catch up:** WHEN the connection returns, the app shall show changes saved on other devices while this device was offline.

Failed save
- **REQ-10 — Error message:** IF the data service rejects a change, THEN the app shall show an error message.
- **REQ-10 — Screen unchanged:** IF the data service rejects a change, THEN the app shall keep the screen as it was before the change.

## Invariants & Boundaries

- Binding invariants: `INV-1` (own data only): another account's changes never reach this owner's screen.
- Must not change: progress, status and edit behaviour from Track a topic. No editing while offline (epic out of scope).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-05 | Laptop and phone signed in to one account; tick a step on the phone | Laptop shows the new progress within 10 seconds, no reload | Manual, timed |
| REQ-05 | Add, rename and delete a topic on the laptop | Phone shows each change within 10 seconds | Manual, timed |
| INV-1 | A second account adds a topic while the first is signed in on another device | First account's screen does not change | Manual |
| REQ-06, REQ-07 | Switch the phone offline | Last loaded topics stay; "Offline — read-only" banner shows | Manual (airplane mode or browser offline mode) |
| REQ-08 | While offline, try add, rename, delete and tick | Every control is disabled | Manual |
| REQ-09 | Change data on the laptop, then bring the phone back online | Banner goes; controls work; laptop's change shows | Manual |
| REQ-10 | Data service rejects a tick (e.g. session expired or request blocked) | Error message shows; step stays as before | Manual with forced failure, or automated test with a failing data call |

Verify: Tick a step on the phone and the laptop shows it within 10 seconds without a reload; switch the phone offline and the banner shows with every control disabled.

## References

- parent — _bmad-output/epic-todo-app/epic-todo-app.md, sections Requirements, Done when, Notes
- prd — _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md, sections UJ-2, UJ-3, Rules edge cases and failure modes

## Notes

- Assumption: A-1 (last save wins when two devices edit the same item) from the epic's Notes is revisited at this story.
