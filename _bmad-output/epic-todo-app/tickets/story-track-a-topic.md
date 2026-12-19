---
id: 1
type: story
title: "Track a topic"
parent: epic-todo-app
covers: [REQ-01, REQ-02, REQ-03, REQ-04, REQ-11, REQ-12, REQ-13, REQ-14, REQ-15, REQ-16, REQ-17, REQ-18, REQ-19, REQ-20, REQ-21, REQ-22, REQ-23, REQ-29]
okrs: []
invariants: [INV-1, INV-2]
context: [_bmad-output/epic-todo-app/epic-todo-app.md, _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md]
after: []
refined: true
hitl: true
risk: medium
---

# Track a topic

## Description

The owner signs in with Google on the live GitHub Pages site and adds, renames, deletes and ticks topics and steps, with progress and status computed from the steps. A person creates the Supabase project, sets up Google sign-in in Supabase, and turns on GitHub Pages; Same data everywhere and Focus and tidy build on this story's data store and save path.

## Requirements

Sign-in
- **REQ-01 — Signed-out screen:** WHILE the owner is signed out, the app shall show only the "Sign in with Google" screen.
- **REQ-02 — Google sign-in:** WHEN the owner chooses "Sign in with Google", the app shall sign the owner in with the owner's Google account.
- **REQ-03 — Show own topics:** WHEN the owner signs in, the app shall show the topics of that Google account.
- **REQ-04 — Sign out:** WHEN the owner chooses "Sign out", the app shall remove the owner's topics from the screen.
- **REQ-04 — Back to sign-in:** WHEN the owner chooses "Sign out", the app shall show the "Sign in with Google" screen.

Topics
- **REQ-11 — Add topic:** WHEN the owner submits a topic name, the app shall add the topic with progress 0% and status "Not started".
- **REQ-12 — Reject empty topic name:** IF the owner submits an empty or spaces-only topic name, THEN the app shall not add the topic.
- **REQ-13 — Rename topic:** WHEN the owner confirms a new topic name, the app shall save the new name.
- **REQ-14 — Confirm topic delete:** WHEN the owner chooses to delete a topic, the app shall ask for confirmation.
- **REQ-14 — Cancel topic delete:** WHEN the owner cancels the delete confirmation, the app shall keep the topic and its steps.
- **REQ-15 — Delete topic:** WHEN the owner confirms a topic delete, the app shall remove the topic and all its steps.

Steps
- **REQ-16 — Add step:** WHEN the owner submits a step name in a topic, the app shall add an unticked step to that topic.
- **REQ-12 — Reject empty step name:** IF the owner submits an empty or spaces-only step name, THEN the app shall not add the step.
- **REQ-17 — Tick step:** WHEN the owner ticks or unticks a step, the app shall save the new step state.
- **REQ-18 — Rename step:** WHEN the owner confirms a new step name, the app shall save the new name.
- **REQ-19 — Delete step:** WHEN the owner deletes a step, the app shall remove the step from its topic without confirmation.

Progress and status
- **REQ-20 — Progress value:** The app shall show each topic's progress as ticked steps divided by all steps, rounded down to a whole percent.
- **REQ-20 — No steps:** The app shall show progress 0% for a topic with no steps.
- **REQ-21 — Not started:** The app shall show status "Not started" for a topic with zero ticked steps.
- **REQ-22 — In progress:** The app shall show status "In progress" for a topic with some, but not all, steps ticked.
- **REQ-23 — Done:** The app shall show status "Done" for a topic with at least one step and all steps ticked.

Layout and delivery
- **REQ-29 — Phone layout:** The app shall show every control without horizontal scrolling on screens 360 px wide or wider.
- **Saved data:** WHEN the owner reloads the page, the app shall show the topics and steps as last saved.
- **Live site:** The app shall load from the owner's GitHub Pages address.

## Invariants & Boundaries

- Binding invariants: `INV-1` (own data only), `INV-2` (computed progress)
- Must not change: no offline handling, live sync between devices, filters or active-days count here; those belong to Same data everywhere and Focus and tidy.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-01 | Open the live site signed out | Only the "Sign in with Google" screen shows | Manual on live site |
| REQ-02, REQ-03 | Sign in with Google | Topic list of that account shows | Manual on live site |
| REQ-04 | Choose "Sign out" | Topics leave the screen; sign-in screen shows | Manual on live site |
| INV-1 | Sign in with a second Google account after the first added topics | Empty topic list | Manual on live site |
| INV-1 | Second account's session requests the first account's topics from Supabase directly | No rows returned | Manual query with the second account's session |
| REQ-11 | Submit "TypeScript" | Topic shows 0%, "Not started" | Manual |
| REQ-12 | Submit "" and "   " as topic and as step name | Nothing added | Manual |
| REQ-13, REQ-18 | Rename a topic and a step, then reload | New names show after reload | Manual |
| REQ-14, REQ-15 | Delete a topic: cancel, then confirm | Cancel keeps it; confirm removes topic and steps | Manual |
| REQ-16, REQ-19 | Add a step; delete a step | Step added unticked; delete asks nothing | Manual |
| REQ-17 | Tick a step, reload | Step still ticked | Manual |
| REQ-20 | 1 of 4, 2 of 3, 299 of 300, 0 steps | 25%, 66%, 99%, 0% | Unit test |
| REQ-21 – REQ-23, INV-2 | 0 of 3; 1 of 3; 3 of 3; 0 steps; untick from Done; add step to Done | Not started; In progress; Done; Not started; In progress; In progress | Unit test |
| REQ-29 | 360 px wide viewport | No horizontal scroll; every control reachable | Manual in browser device mode |

Verify: On the live site the owner signs in, adds TypeScript with four steps, ticks one and sees 25% In progress; a second Google account sees an empty list.

## References

- parent — _bmad-output/epic-todo-app/epic-todo-app.md, sections Requirements, Done when, Notes
- prd — _bmad-output/epic-todo-app/prd-epic-todo-app/prd-epic-todo-app.md, sections UJ-1, Rules edge cases and failure modes, Seams

## Notes

- Person's steps (hitl): create the Supabase project on the free tier; turn on Google sign-in in Supabase with a Google sign-in client; turn on GitHub Pages for the repository and give the builder the site address.
- Assumption: A-3 (no name length limit) and A-4 (supported browsers) from the epic's Notes are revisited at this story.
- Decision (2026-12-19): the data service is Supabase (epic Notes, OQ-4).
