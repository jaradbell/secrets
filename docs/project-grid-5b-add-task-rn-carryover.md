# 5B Todo — add-task ghost row (update) — RN carryover

Delta hand-off for one update to the 5B Todo board: **adding a task to a project from the board**. It extends `project-grid-5b-rn-carryover.md` (behavior contract) and `project-grid-5b-todo-ui-spec.md` (measured pattern library); both already carry this pattern — this file isolates the update so it can be built or reviewed on its own. Same rules apply: this is a behavior, geometry, and theming contract, not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME).

---

## For the building agent

- Every measured value is in this document. Source paths are provenance from the prototype repo; you do not need to read them.
- No local design-spec was available: every **Spec token** is **Gap (resolve in destination)** — resolve against your repo's `design-spec/tokens.json`; map only exact value matches; unmatched distinctive values stay literals in `StyleSheet` (dimensions) or need a THEME/`className` decision in your repo (colors). Never hex in RN, never color in `style`, never function-form `style` on NativeWind components.
- The row inherits the board's global type facts: body letter-spacing −0.01em; press feedback in this view is fill/scale, never an opacity dip.
- Choose your own animation/input handling; this doc records motion and interaction intent only.

---

## Synopsis

The board could complete a task (the check circle) but not create one — tasks were only born inside a project's conversation. This update adds the board-level verb in the view's existing grammar: **dashed is where something new is born** (the New-project tile, the empty provider disc), so every Active project card's task block now ends with a **ghost row** — a dashed 15px circle in the same 27px slot a check circle uses, and "Add a task" in the quietest ink. Tapping it wakes an inline field *in place* (the row is the field; no box, no underline). Committing turns the ghost row's words into a real check row that rises in above it — immediately completable, exactly like a seeded task. Cards with no open tasks grow the hairline task block just to hold the ghost row. Archived cards stay read-only. Nothing navigates, nothing re-sorts.

---

## Source

| | |
| --- | --- |
| Hash route | `/#project-grid-5b` |
| `id` / `tag` / `label` | `project-grid-5b` / `5B` / `Todo · Do · Decide` |
| `ambient` | `composer` (unchanged) |
| Named interaction | The add-task ghost row on Active-shelf project cards (this update only) |
| Design-spec | not resolved locally — all mappings Gap |
| Base documents | `project-grid-5b-rn-carryover.md` · `project-grid-5b-todo-ui-spec.md` |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/components/home/ProjectGrid5B.tsx` (`AddTaskRow`, `TaskPreview`, `ProjectHeroCard`, `ProjectCard`, Active-shelf wiring)

---

## Principles (do not break)

1. **Dashed is the birth mark.** The ghost circle is dashed because the New-project tile and the empty provider disc are dashed — it marks where something new will exist. Do not substitute a plus icon, a filled circle, or a button chrome.
2. **The row is the field.** The inline input appears in the ghost row's own box with the task-row type. No text box, no underline, no focus ring chrome, no sheet, no modal.
3. **Same slot as a check circle.** The dashed circle sits in the identical 27px slot and 8px gap a real task row uses, so a committed task replaces ghost-ambiguity with check-ability without the row grid shifting.
4. **Commit is quiet and local.** The new row rises in above the ghost row; the ghost row returns to its resting label. No navigation, no re-sort, no card re-entrance, no meta-line update (status copy is static in the prototype).
5. **Active only.** Every Active-shelf project card carries the ghost row as its task block's tail — including cards with zero open tasks, which grow the hairline block just to hold it. Archived cards are read-only; the Conversations shelf has no cards.
6. **The card stays a room.** The ghost row is its own control inside the card, like the check circles: pressing it does not open the conversation, and the whole-card 0.98 press-scale still applies from any child press.

---

## Interaction paradigm

```
ghost row (resting): [ dashed 15px circle ]  "Add a task" (ink-tertiary)
  └─ tap → editing: [ dashed circle stays ]  inline field, placeholder "New task"
       ├─ Enter, or blur with words  → commit:
       │     • a real task row rises in above the ghost row (fade + 4px rise)
       │     • the new row is a full check row (toggle done, label opens the conversation)
       │     • field clears, ghost row returns to resting
       └─ Escape, or blur while empty → resting (nothing created)
```

- Multiple adds in a session stack in commit order above the ghost row.
- The ghost row never moves from the block's last position.
- Masonry note: Active card height estimates include the ghost row (hero 268, text 155, text + 2 task rows 206); session-added rows are not re-estimated — the prototype accepts slight column drift within a session.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**. All Spec tokens are Gap (no local design-spec); RN expression stays empty until your repo maps the value.

### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Row box | identical to a task row: circle slot 27px (visible mark 15px), 8px gap, label/field fills the remainder; 6px between rows in the block | Gap (resolve in destination) | | yes |
| Ghost circle | 15px, border 1.5px **dashed**, fully rounded — same diameter and slot as the check circle | Gap (resolve in destination) | | yes |
| Block growth (taskless card) | the standard task block appears to hold the row: hairline top border, 10px above the row; text card: block 8px under the lockup; hero card: block outside the 14px lockup (14px horizontal + bottom, −6px top pull) | Gap (resolve in destination) | | yes |
| Field | borderless, transparent, fills the label's box; no added padding | Gap (resolve in destination) | | yes |

### Typography

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Resting label | "Add a task" — 11.5px / 15px, 400, ink-tertiary (inherits −0.01em body tracking) | Gap (resolve in destination) | | yes |
| Field text | 11.5px / 15px, 400, ink | Gap (resolve in destination) | | yes |
| Placeholder | "New task" — ink-tertiary | Gap (resolve in destination) | | yes |

### Color and material

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Ghost circle border | ink @ 25% dashed — same value as the undone check-circle border (`rgba(23,23,23,0.25)`) and the empty provider disc. The dash is **fine and even**: a true 1.5px border with CSS-`dashed` rhythm (dash ≈ gap ≈ 3px), reading as a faint stitched outline — not long dashes, not dots, not a heavier stroke | Gap (resolve in destination) | | yes |
| Resting label / placeholder | ink-tertiary `#969696` | Gap (resolve in destination) | | yes |
| Field text | ink `#0d0d0d` | Gap (resolve in destination) | | yes |
| Field chrome | none — no fill, no border, no underline, no focus ring | Gap (resolve in destination) | | yes |

### Motion intent

| Role | Prototype | Notes |
| --- | --- | --- |
| Committed row entrance | opacity 0→1, y +4→0, 0.22s, cubic-bezier(0.32, 0.72, 0, 1) | Rises in above the ghost row |
| Ghost row label ↔ field | **no animation** — instant swap in place | Deliberate: the row waking is the feedback |
| Ghost circle | **never animates** — no press scale of its own, no dash rotation | The whole-card 0.98 press-scale still applies |
| New row's check behavior | identical to seeded task rows: colors 0.16s, checkmark spring k480 d22, circle 0.82 while pressed, label strike 0.2s | One grammar for all task rows |

### Content contract

- Resting label: `Add a task`. Field placeholder: `New task`.
- Committed text is used verbatim as the task label (trimmed; empty commits are discarded).
- A committed row is a full task row: circle toggles done in place; label is a doorway into the project's conversation.
- Session-scope in the prototype: added tasks live on the card instance and reset with the shelf swap (each lens change remounts the shelf). The destination decides persistence — that is product wiring, not this contract.

---

## Do not carry

- The web `<input>` element, `autoFocus`/`blur` mechanics, and Enter/Escape as *keys* — carry the verbs: commit on submit-or-blur-with-words, cancel on dismiss-or-empty-blur. Express them with the platform's text-input grammar (return key, tap-away, keyboard dismiss).
- React state shape (`added` array on the block) — session wiring, not design.
- The masonry weight numbers as data (height estimates only).

---

## Sibling / confusion hazards

| Surface | Why it is not this |
| --- | --- |
| New-project tile | Births a *project* (a conversation), not a task; shares only the dashed grammar. |
| Check circle (task row) | Stateful toggle on an existing task — solid border, fills `#171717` when done. The ghost circle is dashed, never fills, never toggles. |
| Empty provider disc | Same dashed grammar at 24px in the card's provider slot — a different slot and size; do not unify the two marks. |
| Panel pick check (board-options popover) | Selection mark in the popover, unrelated grammar. |
| Conversation-side task creation | Tasks born inside the thread are the original path; this update adds the board-level door, it does not replace that one. |

---

## Grill resolutions

This update extends the already-grilled 5B Todo HLD; the standing resolutions apply directly (dashed-birth grammar, press-fill-not-opacity, do-not-snap list, three darks, inherited −0.01em tracking, whole-card press-scale from any child). No new product questions — Active-only placement, read-only Archived, and the static meta line were settled in conversation.
