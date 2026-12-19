---
id: 3
type: story
title: "Focus and tidy"
parent: epic-todo-app
covers: [REQ-24, REQ-25, REQ-26, REQ-27, REQ-28, REQ-30]
okrs: [OKR-1]
invariants: [INV-2]
context: [_bmad-output/epic-todo-app/epic-todo-app.md, _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md]
after: [2]
refined: true
hitl: false
risk: low
---

# Focus and tidy

## Description

The owner filters topics by All, Active or Done, clears Done topics after a confirmation, sees an empty-state message, and reads the active-days count. It uses the statuses and saved changes from Track a topic, and builds after Same data everywhere because both change the topic list screen and save path.

## Requirements

Filters
- **REQ-24 — All filter:** WHEN the owner picks "All", the app shall show every topic.
- **REQ-24 — Active filter:** WHEN the owner picks "Active", the app shall show only topics with status "Not started" or "In progress".
- **REQ-24 — Done filter:** WHEN the owner picks "Done", the app shall show only topics with status "Done".
- **REQ-24 — Status change:** WHEN a topic's status changes, the app shall show or hide the topic to match the picked filter.
- **REQ-27 — Remember filter:** WHEN the owner reopens the app on a device, the app shall show the filter last picked on that device.
- **REQ-28 — Empty state:** IF no topics match the picked filter, THEN the app shall show a message that names the filter.

Clear done
- **REQ-25 — Confirm clear done:** WHEN the owner chooses "Clear done", the app shall ask for confirmation.
- **REQ-25 — Cancel clear done:** WHEN the owner cancels the "Clear done" confirmation, the app shall keep every topic.
- **REQ-26 — Clear done:** WHEN the owner confirms "Clear done", the app shall remove every topic with status "Done".

Active days
- **REQ-30 (OKR-1) — Active days:** The app shall show the number of days, out of the last 7, on which the owner saved at least one change.
- **REQ-30 (OKR-1) — Main screen:** The app shall show the active-days count on the main screen.

## Invariants & Boundaries

- Binding invariants: `INV-2` (computed progress): filters read the computed status only.
- Must not change: sync, offline and failed-save behaviour from Same data everywhere. "Clear done" removes Done topics only; Not started and In progress topics stay.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-24 | Topics in each status; pick All, Active, Done | All shows every topic; Active shows Not started and In progress; Done shows Done only | Unit test on the filter rule, plus manual |
| REQ-24 | Active filter; tick the last step of a topic | Topic shows 100%, Done, and leaves the list | Manual |
| REQ-27 | Pick Done, close and reopen the app on the same device | Done filter is selected | Manual |
| REQ-27 | Pick Done on the laptop, open the phone | Phone keeps its own last filter (A-2) | Manual |
| REQ-28 | Done filter with no Done topics | Message names the Done filter | Manual |
| REQ-25 | Choose "Clear done", then cancel | Confirmation shows; every topic stays | Manual |
| REQ-26 | Choose "Clear done", then confirm | Every Done topic removed; others stay | Manual |
| REQ-30 (OKR-1) | Saved changes on 6 of the last 7 days | Main screen shows "Active days: 6 of the last 7" | Unit test on the day count with fixed dates, plus manual |
| REQ-30 (OKR-1) | Change saved 8 days ago only | Count is 0 | Unit test |

Verify: Pick Active and only unfinished topics show; "Clear done" removes Done topics after a confirmation; the main screen shows "Active days: N of the last 7".

## References

- parent — _bmad-output/epic-todo-app/epic-todo-app.md, sections Requirements, OKRs, Done when, Notes
- prd — _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md, sections UJ-4, Instrumentation

## Notes

- Assumption: A-2 (each device remembers its own last filter) from the epic's Notes is revisited at this story.
- Open question: which day boundary counts for active days (the device's local midnight is the plain reading). Owner: the owner; answer during the build.
