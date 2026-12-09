# 5B Todo board + board-options popover — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- Press feedback in this interaction is a **fill change** (panel rows: black 4%, 150ms; thread rows: white 50%, 150ms), not an opacity dip. When a token matches, express it as a `className` `active:` background. Do not substitute `active:opacity-80`. Do not use function-form `style` on NativeWind pressables.
- Do not snap: 26→24, 248→240, 13.5→14, 11.5→12, 12.5→12, 15→16, 1.5px→hairline-width, `#171717`→ink, `#141118`→ink, `#9a9a9a`→ink-tertiary, `#a3a3a3`→ink-secondary, or press fills→opacity-80.
- **Icon weights are effective, not authored.** Every glyph is authored in a 24 viewBox and rendered at 8–14px, so the on-screen stroke is authored × (render ÷ viewBox) ≈ **1.0–1.65px**. Rendering the authored strokeWidth (2–3.6) at 1:1, or substituting icon-library glyphs (filled carets, standard-weight chevrons), makes every mark 2–3× too heavy. The chip chevron is two stroked segments with round caps at an effective 1.25px — never a filled caret. Dashed circles/tile borders are true 1.5px CSS-dashed borders (fine ≈3px dash/gap), not scaled SVG. The full per-mark table lives in `project-grid-5b-todo-ui-spec.md` → "Icon marks — authored vs effective weight".

---

## Synopsis

5B's Todo room is a board under one segmented pill (Todo · Do · Decide — a black thumb slides between equal 64px segments; the pill, not the board, names the place). The board itself draws no title and no tabs: all wayfinding inside the shelf condenses into one **board-options chip** seated at the board's left edge — bare text ("Active ⌄") until tapped, when the chip *itself morphs* into a Photos-style popover panel on a spring, material deepening from nothing into frosted white. One object at every altitude: chip → root menu (shelf picks: Active / Conversations / Archived, then Sort / Filter / View doors) → section popover with a back header. Every pick applies live and lets the panel go — the board answering is the feedback. Shelf, sort, filter, or view changes swap the whole shelf (fade/rise re-entrance, staggered card develop); a shelf switch resets the filter. Content: a two-column weight-balanced masonry of project cards (hero photo card, text cards, dashed New-project tile that never filters away), loose-thread rows, three views (grid / stacked / list), and inline task check-off with a sprung checkmark.

---

## Source

| | |
| --- | --- |
| Hash route | `/#project-grid-5b` |
| `id` / `tag` / `label` | `project-grid-5b` / `5B` / `Todo · Do · Decide` |
| `ambient` | `composer` (Todo board sits on white canvas with the color mesh reduced to a glow at the frame's base; only the Decide room floods the full mesh) |
| Named interaction | The Todo room (board) and its board-options popover: shelf switching (Active / Conversations / Archived) plus Sort / Filter / View sections |
| Design-spec | not resolved locally — all mappings Gap |
| Host config | `<ProjectGrid5B chrome="trio" draftVariant="ask" />` — board rendered with `island={false}` `chips={false}` `menuDots={false}`; options chip `align="left"` `bare` `withConversations` |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx` (registration)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/home/ProjectGrid5B.tsx` (board `ProjectGrid`, `BoardOptionsChip`, `TrioChrome`, host `ProjectGrid5B`)
- `/Users/jaradbell/Documents/Secrets.dev/src/styles/globals.css` (ink color tokens)

---

## Principles (do not break)

1. **One object at every altitude.** The closed chip IS the popover, caught mid-morph. It is never a separate menu floating near a button: the same surface reflows (width, height, radius-held corners) on a spring between chip, root menu, and section panel. Material deepens as it grows (more fill, more shadow) so the panel reads as a surface, not a label.
2. **The board answers; the menu says its piece.** A pick applies instantly and closes the panel. No "apply" step, no confirmation. The shelf's full re-entrance animation is the acknowledgment.
3. **Sections are doors, not folds.** Sort / Filter / View swap the panel's face for that section's own popover with a back header — never an accordion, never a nested flyout beside the panel.
4. **The host owns the lens state; the chip and board read one truth.** Shelf, sort, filter, and view live above both. The chip only owns whether it is open and which section is showing.
5. **A shelf switch is a fresh context.** Changing shelf resets the filter to All (carrying a facet across shelves would land on a bare "nothing here" for no visible reason). Sort and view persist across shelves.
6. **The New-project tile is a door, not content.** It never filters away, it sorts last under A-to-Z, and it has no row form (it sits the list view out).
7. **The pill names the place, so the board is bare.** In trio chrome the board draws no island title, no tab chips, no overflow dots of its own. Its one piece of chrome is the options chip at its left edge.
8. **Every card is a room, not one button.** The lockup (photo + title area) opens the conversation; the task rows inside carry their own controls (check circle toggles in place, task label also opens the conversation). The press-scale rides the whole card and bubbles up from any child press.
9. **No horizontal padding on the board floor.** The host frame provides the 16px gutter; every board child spans it fully.

---

## Interaction paradigm

### Board-options chip (the named popover)

```
chip (closed, bare label "Active ⌄")
  └─ tap → root panel (morph: same object grows to 248px-wide menu)
       ├─ pick Active / Conversations / Archived → apply + close (morph back to chip; label swaps)
       ├─ Sort door   → sort panel   (face crossfade inside the same surface)
       ├─ Filter door → filter panel
       ├─ View door   → view panel
       │     each: back header → root panel; pick → apply + close
       └─ tap anywhere outside (full-frame invisible catch-all) → close, nothing applied
```

- The open panel paints **over** the shelf content below (the chip's slot is raised above the board for exactly this reason). The catch-all spans the full frame.
- Opening the panel is not modal to the pill or dock — only outside-tap closes it; there is no drag/swipe dismissal.
- The closed chip's label is the current shelf name; when the shelf changes, the old word exits up (−8px) while the new one rises in (+8px → 0) inside a fixed 17px-tall clipped window — the chip does not resize per word beyond natural width reflow.
- The chevron beside the label is static — it never rotates with open state (the morph into a panel is the open state).

### Shelves (content contract per pick)

| Shelf | Contents |
| --- | --- |
| Active | Project cards (1 hero photo card + text cards), session-born planning cards, then the dashed New-project tile last |
| Conversations | Loose-thread rows only (conversations that never grew into projects) — no cards, no tile |
| Archived | Completed project cards + archived thread rows |

### Lenses

- **Sort:** Recent activity (authored order) / A to Z (title sort; New-project tile pinned last).
- **Filter:** All items / Open tasks / Reservations — narrows cards to a facet; tile exempt; empty result shows "Nothing matches this filter".
- **View:** Grid (two-column masonry) / Stacked (one full-width column) / List (everything flattened to thread rows — a project row carries its status line as the trailing timestamp; tile omitted).

### Shelf swap

Any change to shelf, sort, filter, or view swaps the whole shelf: outgoing fades and lifts (−8px), incoming fades in rising (+12px → 0), then cards replay their staggered develop entrance. Live search typing (when a host provides a query) filters **without** re-entrance — item identity holds steady per keystroke. (In this trio chrome there is no search field wired; the board merely answers a query if its host provides one.)

### Task check-off (on cards)

```
undone (hollow 15px circle, hairline border)
  └─ tap circle → done: circle fills near-black, white checkmark springs in,
                        label strikes through and dims (0.2s color/decoration)
  └─ tap again → reopen (reverse)
```
Tap target is 27px (over-sized beyond the visible 15px circle). The circle compresses to 0.82 scale while pressed. Checking off is local to the card — it does not navigate, does not remove the row, does not re-sort the board.

The card still compresses to 0.98 when the finger is on a task row or the lockup. (The prototype gets this via `:active` bubbling — that mechanic is not the contract; the whole-card scale from any child press is.)

### Task add (on Active cards)

```
ghost row (dashed 15px circle + "Add a task" in ink-tertiary, last row of the task block)
  └─ tap → inline field wakes in place (same 11.5px row type, "New task" placeholder)
       ├─ Enter, or blur with words → commits: a real check row rises in above the ghost row
       └─ Escape, or blur empty → the field goes back to sleep
```

- Dashed is the board's birth grammar (New-project tile, empty provider disc) — the ghost row reuses it: dashed circle where the check circle will be.
- Every **Active**-shelf project card carries the ghost row as its task block's tail; a card with no open tasks grows the hairline block just to hold it. **Archived cards are read-only** (no ghost row); the Conversations shelf has no cards.
- Adding never navigates, never re-sorts the board, and does not update the card's meta line in the prototype.

### Sibling chrome owning the moment (context, not scope)

- The **trio pill** (Todo · Do · Decide) floats on the frame layer above the board: three equal segments, a solid black thumb sliding between them on a spring, active label reversed to white, inactive labels grey. Switching rooms is a sibling move — old floor fades fast, new floor's elements develop in place (no page slide). The pill morphs into a conversation's context chip when one starts — **that morph is outside this document's scope**.
- Frame corners on the same band: a 3-bar drawer handle (left) and a 3-dot overflow (right, opening a separate 220px top-right menu: Help / Report a problem at root). Both are host chrome, not the board's.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. Design-spec was not available locally, so every row is **Gap (resolve in destination)** and RN expression is left empty — resolve against your `tokens.json`; unmatched distinctive values stay literals in `StyleSheet` (dimensions) or need a THEME/className decision in your repo (colors).

### Geometry and spacing — board

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Vertical rhythm (measured, authoritative) | pill band top = inset + ~29; pill outer 44; **pill bottom → 16px → chip top; chip (35) bottom → 13px → first card top**. The board's 44px chrome row is *coincident* with the pill band (content starts at the pill's own y; the pill floats over it) — the pill is not a stacked banner, so never reserve a band for it above the board content | Gap (resolve in destination) | | yes |
| Board top padding (provenance) | scroll container ≈ inset + 1 with padding-top = inset + 6; the nested paddings compound — build from the measured rhythm row above, not this class math | Gap (resolve in destination) | | yes |
| Horizontal gutter | 0 on the board — host frame supplies 16px | Gap (resolve in destination) | | yes |
| Chrome row spacers | 44px square (balance slots; board draws no buttons in trio) | Gap (resolve in destination) | | yes |
| Options-chip slot | 36px tall row, 12px below chrome row; chip anchored to slot top + 3px, left offset 4px | Gap (resolve in destination) | | yes |
| Shelf top margin | 16px below the chip row | Gap (resolve in destination) | | yes |
| Shelf bottom padding | 200px (scroll run-out under the dock) | Gap (resolve in destination) | | yes |
| Bottom dissolve | content fades to transparent across the last 72px of the scroll viewport (mask, not overlay) | Gap (resolve in destination) | | yes |
| Masonry | 2 columns, 10px gap both axes; each card drops into the currently shorter column by estimated height. Prototype estimates for these cards (each Active card includes its ghost add-row): hero 268, text 155, text + 2 task rows 206, tile 150, fallback 120 — height estimates, not type tokens | Gap (resolve in destination) | | yes |
| Stacked view | 1 column, full-width cards, 10px gap | Gap (resolve in destination) | | yes |
| List view / row stacks | rows at 2px gap; card-grid → rows gap is 12px when both present | Gap (resolve in destination) | | yes |
| Card radius | 24px | Gap (resolve in destination) | | yes |
| Card body padding | text card 16px; hero card body 14px; hero photo 118px tall, full-bleed to card edges | Gap (resolve in destination) | | yes |
| Provider discs | 24px circles, overlapping −6px, hero: 10px from photo's top/right corner | Gap (resolve in destination) | | yes |
| Task divider block | hairline top border, 10px padding above first row, 6px between rows | Gap (resolve in destination) | | yes |
| Check circle | visible 15px, border 1.5px; tap target 27px; checkmark glyph 8×8, stroke 3.6, white — a different mark from the panel's pick check (13px, stroke 3); do not share one glyph | Gap (resolve in destination) | | yes |
| Add-task ghost row | same row box as a task row: dashed 15px circle (1.5px, ink @ 25%) in the 27px slot, 8px gap, label/field 11.5px / 15px; label ink-tertiary, typed text ink, placeholder ink-tertiary | Gap (resolve in destination) | | yes |
| Text-card lockup | 12px between provider discs and title block; 2px between title and meta | Gap (resolve in destination) | | yes |
| Hero task block | sits outside the 14px lockup padding: 14px horizontal and bottom, −6px top pull | Gap (resolve in destination) | | yes |
| New-project tile | 24px radius, 1.5px dashed border, 16px padding; plus glyph 14px in a 22px box; 8px between plus, title, caption | Gap (resolve in destination) | | yes |
| Thread row | 18px radius, 12px horizontal + 12px vertical padding, 14px gap between glyph and title; glyph 22px circle, 1.5px border, 11px speech-bubble mark | Gap (resolve in destination) | | yes |
| Empty state | centered, 48px below the chip row | Gap (resolve in destination) | | yes |

### Geometry and spacing — options chip / popover

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Surface radius | 26px constant — same at chip size and panel size (the corner never re-rounds mid-morph) | Gap (resolve in destination) | | yes |
| Closed chip (bare) | 9px vertical padding; 4px left / 8px right padding; 6px gap label→chevron; label clipped to a 17px-tall window | Gap (resolve in destination) | | yes |
| Chevron (closed) | 10px, stroke weight 3, pointing down, static | Gap (resolve in destination) | | yes |
| Panel width | 248px, all faces (root, sort, filter, view) | Gap (resolve in destination) | | yes |
| Panel vertical padding | 8px | Gap (resolve in destination) | | yes |
| Pick row | 40px tall, 16px horizontal padding, 10px gap; leading check slot fixed 16px wide (reserved even unchecked); check mark 13px, stroke 3 | Gap (resolve in destination) | | yes |
| Pick row glyph | 14px, between check slot and label (filter/view faces only); drawn in ink-secondary | Gap (resolve in destination) | | yes |
| Section row | 40px tall, 16px horizontal padding, label left / 11px chevron-right trailing | Gap (resolve in destination) | | yes |
| Submenu header | 40px tall, 12px horizontal padding, 6px gap; 11px chevron-left then section name | Gap (resolve in destination) | | yes |
| Divider | hairline, inset 16px each side, 6px vertical margin | Gap (resolve in destination) | | yes |

### Geometry and spacing — trio pill (sibling chrome, context)

Context only — these rows exist so the board's empty 44px chrome row and left-bare chip stay honest. Do not build the pill, Do, or Decide from them.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Pill band | top = safe-top + 28px, centered; corner buttons 44px at 18px from frame edges on the same band | Gap (resolve in destination) | | yes |
| Pill | 24px radius, 4px inner padding | Gap (resolve in destination) | | yes |
| Segments | 3 × (34px tall × 64px wide), equal width — label-fit widths would seat the middle room off the pill's true center | Gap (resolve in destination) | | yes |
| Thumb | fills the active segment, fully rounded | Gap (resolve in destination) | | yes |

### Typography

Prototype body letter-spacing is **−0.01em globally** — every role below inherits it unless a row says otherwise. An omitted tracking value is not 0.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Card title | 14px / 18px, 600, letter-spacing −0.01em, ink | Gap (resolve in destination) | | yes |
| Card meta / row timestamp | 11px, ink-secondary | Gap (resolve in destination) | | yes |
| Task label | 11.5px / 15px, ink; done → ink-tertiary + line-through (strike color: ink at 25%) | Gap (resolve in destination) | | yes |
| Tile title | 13px / 17px, 500, ink; tile caption 11px / 15px, ink-secondary | Gap (resolve in destination) | | yes |
| Thread row title | 14px, letter-spacing −0.01em, ink, single line truncated | Gap (resolve in destination) | | yes |
| Chip label / pick & section rows | 13.5px, 500, letter-spacing −0.01em, ink | Gap (resolve in destination) | | yes |
| Submenu header label | 13.5px, 600, letter-spacing −0.01em, ink | Gap (resolve in destination) | | yes |
| Pill segment label | 13px, 500, letter-spacing −0.01em, line-height 1; active white, inactive #a3a3a3 | Gap (resolve in destination) | | yes |
| Empty-state copy | 12.5px, ink-tertiary, centered | Gap (resolve in destination) | | yes |

### Color and material

Prototype ink scale: `ink #0d0d0d`, `ink-secondary #636363`, `ink-tertiary #969696`. **Distinctive fact:** the prototype holds **three darks** — ink `#0d0d0d`; mark `#171717` / `rgba(23,23,23,…)` (check circles and fills, panel check marks, plus glyph, thread-glyph strokes); and ink-disc fill `#141118`. Likewise the greys: chevrons are `#9a9a9a` (not ink-tertiary `#969696`); inactive pill labels are `#a3a3a3` (not ink-secondary `#636363`). Do not collapse any of these without an exact spec match for each.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Card surface | white at 60% fill, 1px border white at 70%, shadow 0 2px 20px black-5%, background blur 10px | Gap (resolve in destination) | | yes |
| Chip surface (open panel) | fill rgba(250,250,250,0.94), 1px solid white border, shadow 0 12px 60px black-18%, blur 24px | Gap (resolve in destination) | | yes |
| Chip surface (closed, bare) | transparent fill, transparent border (border box present so the morph never changes box size — only paint transitions) | Gap (resolve in destination) | | yes |
| Pill surface | fill rgba(250,250,250,0.7), 1px white border, shadow 0 2px 40px black-10%, blur 12px | Gap (resolve in destination) | | yes |
| Pill thumb | ink fill, shadow 0 1px 6px black-16%, active label white | Gap (resolve in destination) | | yes |
| Chevrons / back arrows | #9a9a9a stroke | Gap (resolve in destination) | | yes |
| Check circle undone | transparent fill, border rgba(23,23,23,0.25) | Gap (resolve in destination) | | yes |
| Check circle done | fill and border #171717, checkmark white | Gap (resolve in destination) | | yes |
| Panel pick checkmark | #171717 stroke | Gap (resolve in destination) | | yes |
| Row press feedback | panel rows: black 4% fill while pressed (150ms); thread rows: white 50% fill while pressed (150ms) | Gap (resolve in destination) | | yes |
| Dashed strokes | tile border ink-20%; empty provider disc border ink-25%; plus glyph rgba(23,23,23,0.55) | Gap (resolve in destination) | | yes |
| Provider disc | white fill, shadow 0 1px 4px black-14%, 1px white ring; ink variant: fill #141118, mark 14px, shadow 0 1px 4px black-20% (do not reuse the white disc's 14%) | Gap (resolve in destination) | | yes |
| Task divider / panel divider | ink at 10% | Gap (resolve in destination) | | yes |
| Outside-tap catch-all | fully invisible (no dim, no tint) — the popover does not darken the board | Gap (resolve in destination) | | yes |

Frost (background blur 10 / 12 / 24) is measured material, not a web technique. If the destination platform cannot frost a surface, keep the measured fill, border, and shadow as the surface. Do not invent a different fallback.

### Motion intent

Shared ease `EASE = cubic-bezier(0.32, 0.72, 0, 1)` unless noted. Springs given as stiffness k / damping d as written.

| Role | Prototype | Notes |
| --- | --- | --- |
| Card develop (entrance) | opacity 0→1, y +16→0; delay 0.1s + index×0.06s; 0.38s; EASE | Replays after every shelf/lens change; index orders down the board |
| Shelf swap | out: opacity→0, y→−8; in: opacity 0→1, y +12→0, 0.22s EASE; swap waits for exit | Triggers on shelf, sort, filter, or view change — never on search keystrokes |
| Chip ↔ panel morph | container size reflows on spring k440 d36; radius constant 26px; paint (fill/shadow/border color) transitions 200ms | The one object; faces crossfade 0.14s EASE inside it; each face is counter-scaled during the morph so type never balloons. Origin: the closed chip's top-left seat (slot top + 3px, left 4px) — the surface grows down and to the right, never from center |
| Face swap (root ↔ section) | crossfade 0.14s EASE, same container, no slide | Doors, not pushes — no lateral motion |
| Chip label swap (shelf change) | old word: opacity→0, y→−8; new: opacity 0→1, y +8→0; 0.16s EASE; clipped to 17px window | |
| Chip press | scale →0.96 while pressed | On the closed chip only |
| Scrim | opacity fade in/out, invisible paint | Exists for the tap target, not for looks |
| Card press | whole card scale →0.98, 200ms ease-out, from any child press | |
| Check circle toggle | fill/border color 0.16s; circle →0.82 while pressed; checkmark opacity 0→1 + scale 0.4→1 on spring k480 d22 | Label color + strikethrough transition 0.2s |
| Added task row entrance | opacity 0→1, y +4→0, 0.22s EASE | Rises in above the ghost row on commit; the ghost row itself does not animate between label and field |
| Pill thumb slide | shared-element slide between segments, spring k480 d38 | |
| Pill/corner chrome entrance/exit | opacity + y ∓6px; in 0.3s EASE, out 0.15s | |
| Room switch (Todo ↔ Do ↔ Decide) | old floor: opacity→0, 0.18s; new floor: opacity 0→1, 0.15s, then its elements develop | Explicit non-animation: **no page slide, no lateral swipe** between rooms |
| Non-animations | chevron never rotates on open; picks close with no outgoing flourish beyond the morph; search filtering never replays entrances; checking a task never re-sorts or removes the row | |

### Content contract

- **Chip label** = current shelf name: `Active` / `Conversations` / `Archived`.
- **Root panel rows (in order):** Active · Conversations · Archived (Conversations row only in hosts with no other doorway to loose threads — this host includes it) → divider → Sort · Filter · View.
- **Sort panel:** `Recent activity`, `A to Z`. **Filter panel:** `All items` (4-dot glyph), `Open tasks` (circled check), `Reservations` (ticket). **View panel:** `Grid` (2×2 squares), `Stacked` (2 wide bars), `List` (3 lines).
- **Card slots:** optional hero image; title; one-line meta (status · date fragment, e.g. "Jul 25 – 27 · 3 of 4 done", "Planning · 2 tasks open"); provider marks (overlapping discs; dashed empty disc when none; ink disc for brand-born projects); open-task rows under a hairline, tailed by the ghost add-row on Active cards ("Add a task"; field placeholder "New task").
- **Thread row slots:** speech-bubble glyph, title (truncating), trailing timestamp ("Tuesday", "Jul 30", "Archived · May").
- **List view:** a project flattens to a thread row with its meta line in the timestamp slot.
- **Tile copy:** "New project" / "Any conversation can grow into one."
- **Empty-state copy:** search: `Nothing here matches "query"`; filtered: `Nothing matches this filter`; otherwise `Nothing here yet`.
- Items carry facet flags (has open tasks / has a reservation) that the filter reads; items without a flag disappear under that facet.

---

## Do not carry

- Hash routing / prototype registration; DOM portals to `#app-viewport` / `#app-screen`; `position: fixed` scrim resolution tricks; CSS `mask-image` as a technique (carry the *dissolve-at-the-dock* intent, express it natively).
- But note: **the board-options panel is not a portal.** It is the same object in the chip's slot, raised so it paints over the shelf. Carry that stacking contract. Drop only the portal targets used by sibling chrome and the scrim's `position: fixed` span.
- The prototype shell's 22px safe-area floor — a desktop-frame fallback, not a device value.
- The web counter-scale workaround ("press-scale through framer, not CSS") — carry only: closed chip compresses to 0.96 while pressed, and panel faces must not inherit the container's mid-morph scale.
- `framer-motion` layout projection, `AnimatePresence` modes, and every other web library mechanic.
- Masonry's `weight` numbers as data — they are per-card height estimates for shortest-column packing. Carry the packing *behavior* (cards fill the shorter column; no stranded holes), not the literal weights, unless your cards match these heights.
- The goo/zoom screen transitions, draft conversations, BriefingHome (Do room), DecideFloor, drawer menu, overflow menu internals, wallet/receipts — all siblings in the same file.

---

## Sibling routes / confusion hazards

| Route / surface | File | Why it is not this |
| --- | --- | --- |
| `/#project-grid-5c` ("5C") | `src/components/home/ProjectGridHome.tsx` | The original trio; 5B is a 1:1 fork allowed to drift. Measure 5B only. |
| 5E `chrome="menu"` branches | same file (`ProjectGrid5B.tsx`) | Drawer-based wayfinding; centered non-bare options chip; shelf state also set from drawer rows. Same components, different seating — do not blend its config in. |
| 5B `chrome="island"` default | same file | "Projects" title pill + three tab chips + dock search; the registered 5B route uses `trio`, which hides all of those. |
| Pill → context-chip morph | same file (`TrioChrome`) | Conversation-start moment, not the Todo board. |
| Overflow (⋯) menu, drawer (`SideMenu`) | same file | Separate chrome with its own grammar (anchored dropdown / slide-out floor), not the board-options popover. |
| `TaskPreviewRow` vs panel `PickRow` checks | same file | Two different check grammars: card circles are stateful toggles (#171717 fill); panel checks are selection marks (leading 13px check). Don't unify. |

---

## Grill resolutions

Grilled by a Principal RN architect (Expo + NativeWind + THEME). All resolutions are written into the sections above; no open product questions remain.

- **Morph origin added:** the panel grows down-and-right from the chip's top-left seat (slot top + 3px, left 4px), never from center.
- **Panel overlay is not web-only:** the popover is not portaled in the prototype — the one-object stacking over the shelf is a carry, only the scrim's `position: fixed` span is a web mechanic.
- **Three darks, not two:** `#0d0d0d` (ink) / `#171717` (marks) / `#141118` (ink disc); plus `#9a9a9a` chevrons ≠ `#969696` ink-tertiary and `#a3a3a3` pill labels ≠ `#636363` ink-secondary.
- **Global −0.01em body tracking** is inherited by every type role; omitted tracking ≠ 0.
- **Safe-top 22px floor** is the prototype shell's desktop fallback — device uses the real inset + 6px.
- **Masonry weights** are per-card height estimates (fallback 120), not type tokens; the shortest-column packing behavior is the carry.
- **Press feedback is a fill change**, never an opacity dip — do-not-snap list extended accordingly (26→24, 248→240, off-grid type sizes, 1.5px strokes, two check-mark grammars).
- **Whole-card 0.98 press-scale from any child press** is the contract; CSS `:active` bubbling is the dropped mechanic.
- **Frost fallback:** where a platform cannot blur, keep the measured fill + border + shadow; invent nothing.
- **Micro-geometry added:** text-card lockup 12px / title-meta 2px, tile stack 8px, hero task block seated outside the 14px lockup (−6px pull), pick-row glyphs in ink-secondary, ink-disc shadow at 20%.
