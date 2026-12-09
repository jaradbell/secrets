# 5B Todo — explicit UI pattern spec

Companion to `project-grid-5b-rn-carryover.md` (the behavior/motion contract). This document is the **measured pattern library** for the Todo view: every component's box model, per-side spacing, type, color, material, and state — as written in the prototype source.

Source of truth: `/Users/jaradbell/Documents/Secrets.dev/src/components/home/ProjectGrid5B.tsx` (+ `src/styles/globals.css`, `src/components/shell/MobileAppShell.tsx`). All units px unless noted. `EASE = cubic-bezier(0.32, 0.72, 0, 1)`.

---

## 0. Foundations

### Ink scale and literals

| Name | Value | Used for |
| --- | --- | --- |
| ink | `#0d0d0d` | primary text, pill thumb fill |
| ink-secondary | `#636363` | card meta, captions, timestamps, panel glyphs |
| ink-tertiary | `#969696` | done task labels, empty-state copy |
| mark dark | `#171717` | check-circle fill/border, panel checkmarks, overflow dots |
| mark dark (alpha) | `rgba(23,23,23,0.25 / 0.55 / 0.6)` | undone circle border / plus glyph / thread glyph stroke |
| ink-disc dark | `#141118` | ink provider disc fill |
| chevron grey | `#9a9a9a` | all chip/panel chevrons and back arrows |
| pill inactive grey | `#a3a3a3` | inactive segment labels |
| hairline | ink @ 10% | task divider, panel divider |

Three distinct darks and two distinct greys coexist on purpose. Never merge.

### Type

Font stack: `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`. Body letter-spacing **−0.01em globally** (inherited everywhere; a few roles restate it).

| Role | Size / line | Weight | Color |
| --- | --- | --- | --- |
| Card title | 14 / 18 | 600 | ink |
| Card meta | 11 / auto | 400 | ink-secondary |
| Task label | 11.5 / 15 | 400 | ink (done: ink-tertiary + line-through, strike = ink @ 25%) |
| Tile title | 13 / 17 | 500 | ink |
| Tile caption | 11 / 15 | 400 | ink-secondary |
| Thread row title | 14 / auto | 400 | ink (truncate, 1 line) |
| Thread row time | 11 / auto | 400 | ink-secondary |
| Chip label / pick & section rows | 13.5 / auto | 500 | ink |
| Submenu header | 13.5 / auto | 600 | ink |
| Pill segment label | 13 / 1 | 500 | white (active) / `#a3a3a3` (inactive) |
| Overflow menu rows | 14 / auto | 500 | ink |
| Empty state | 12.5 / auto | 400 | ink-tertiary, centered |

### Icon marks — authored vs effective weight

**The single most common porting mistake on this view.** Every glyph is authored in a large viewBox (usually 24) and rendered small (8–14), so the stroke that lands on screen is the authored `strokeWidth` × (render ÷ viewBox) — **~1.0–1.65px, not the authored 2–3.6**. Render the paths below scaled, or author at 1:1 using the *effective* weight. Do not substitute icon-library glyphs: library chevrons/carets are filled or heavier, and they will read 2–3× too bold against this board.

| Mark | Render | viewBox | Authored stroke | **Effective stroke** | Notes |
| --- | --- | --- | --- | --- | --- |
| Chip chevron-down ("Active ⌄") | 10 | 24 | 3 | **1.25** | `m6 9 6 6 6-6` — two stroked segments, round caps + joins, spans 12×6 viewBox units (5 × 2.5 rendered): a wide, shallow chevron. **Not a filled caret.** |
| Panel chevron-right / back-left | 11 | 24 | 3 | **1.38** | `m9 5 7 7-7 7` / mirrored; round caps + joins |
| Panel pick checkmark | 13 | 24 | 3 | **1.63** | `m4 12.5 5.5 5.5L20 6.5` |
| Task-row checkmark | 8 | 24 | 3.6 | **1.20** | `m5 12.5 5 5L19 7`, white |
| New-project plus | 14 | 24 | 2 | **1.17** | `M12 4v16 M4 12h16`, round caps — hairline cross, arms ≈ 9.3 rendered |
| Thread-row speech bubble | 11 | 24 | 2.2 | **1.01** | |
| Filter glyphs (open tasks, reservations) | 14 | 24 | 2 | **1.17** | |
| View glyphs (grid / stacked / list) | 14 | 24 | 2 | **1.17** | rect corner r 1.5 → ≈ 0.9 rendered |
| Filter all-items dots | 14 | 22 | fill r 1.9 | r ≈ **1.2** rendered | fills, no stroke |
| Drawer handle (3 bars) | 22 | 22 | 2 | **2.0** | the one glyph authored 1:1, deliberately, for crisp bars |
| Overflow dots | 20 | 20 | fill r 1.7 | 1:1 | fills |
| Help glyph | 22 | 24 | 1.8 | **1.65** | |

### Dashed marks — true borders, not scaled SVG

The three dashed marks are CSS borders drawn at 1:1 — their 1.5 weight is exact, and the dash pattern is fine and even (CSS `dashed`: dash ≈ gap ≈ 2× the stroke, so ≈ 3 dash / 3 gap at 1.5):

| Mark | Size | Stroke | Color |
| --- | --- | --- | --- |
| New-project tile border | radius 24 | 1.5 dashed | ink @ 20% |
| Empty provider disc | 24 circle | 1.5 dashed | ink @ 25% |
| Add-task ghost circle | 15 circle | 1.5 dashed | ink @ 25% |

Long dashes, heavy weight, or a dotted pattern all break the mark — it should read as a faint, finely-stitched outline, visually ~12 dashes around the 24 disc.

### Radii

| Surface | Radius |
| --- | --- |
| Cards, New-project tile, trio pill | 24 |
| Board-options chip/panel (constant through the morph) | 26 |
| Overflow menu | 22 |
| Thread row | 18 |
| Check circles, discs, thumb, chips | full |

### Materials (fill + border + shadow + frost)

| Surface | Fill | Border | Shadow | Blur |
| --- | --- | --- | --- | --- |
| Card | white @ 60% | 1px white @ 70% | 0 2 20 black @ 5% | 10 |
| Chip (closed, bare — this host) | transparent | 1px transparent (box present) | none | none |
| Chip (closed, pill variant — not this host) | `rgba(250,250,250,0.7)` | 1px white | 0 2 40 black @ 10% | 12 |
| Chip (open panel) | `rgba(250,250,250,0.94)` | 1px white | 0 12 60 black @ 18% | 24 |
| Trio pill | `rgba(250,250,250,0.7)` | 1px white | 0 2 40 black @ 10% | 12 |
| Pill thumb | ink | none | 0 1 6 black @ 16% | — |
| Overflow menu | `rgba(250,250,250,0.94)` | 1px white | 0 12 60 black @ 18% | 24 |
| Provider disc (white) | white | 1px white ring | 0 1 4 black @ 14% | — |
| Provider disc (ink) | `#141118` | 1px white ring | 0 1 4 black @ 20% | — |
| Scrim | none (fully invisible) | — | — | — |

Frost is measured material; where a platform cannot blur, keep fill + border + shadow.

---

## 1. Frame and vertical layout

**Measured rendered rhythm** (DOM-probed in the running prototype; 393×852 frame, safe-area top = 22 in the desktop shell — on device, the chain hangs off the real inset). This is the contract; the nested paddings below it are provenance.

```
frame top
│
├─ 51  (inset + ~29)  TRIO PILL BAND — frame furniture, floats, never scrolls
│        pill outer 44 tall (42 + 1px borders) → bottom 95
│        the board's own 44-tall chrome row (empty spacers in trio)
│        is COINCIDENT with the pill: board content starts at the
│        same y as the pill, with the pill painting over it.
│        The pill is NOT a stacked banner — do not reserve a band
│        for it above the board content.
│
├─ 95   ── 16 gap ──
├─ 111  "Active ⌄" chip top (chip 35 tall: 9 pad + 17 label + 9 pad)
├─ 146  ── 13 gap ──
├─ 159  first card row top
│        … shelf scrolls; bottom padding 200 (run-out under dock)
│        last 72 of scroll viewport: content dissolves to transparent
└
```

**The two gaps that set the rhythm: pill bottom → +16 → chip top; chip bottom → +13 → first card top.**

Provenance (how the prototype composes it): board scroll container top ≈ inset + 1, padding-top = inset + 6; then a 44 spacer chrome row (lands exactly behind the pill), 12 margin, 36 chip slot (chip seated at slot top + 3, overflowing the slot by 2), 16 margin, shelf. The compounding is why the measured chain above — not the class math — is the carry.

- **Horizontal gutter: 0 on the board.** The host frame supplies ~16–17 each side (cards measured at 17 from frame edge); the chip button sits at 22, its "Active" label at 26 — the label indents 9 inside the cards' left edge.
- Scrollbar hidden. Scroll region is the board only; the pill band and corner buttons do not scroll.
- Stacking order (back → front): shelf content → chip slot (raised) → open panel → trio pill band → overflow menu.

---

## 2. Trio pill (top chrome)

Band: centered row at `top = safe-top + 28`. Corner buttons sit on the same band, 18 from each frame edge, 44×44 hit area.

```
[≡ 44×44]        ( Todo │ Do │ Decide )        [⋯ 44×44]
  18 from left        centered pill             18 from right
```

- Pill: 4 inner padding all sides, radius 24, pill material (above).
- Segments: exactly 3 × **64 wide × 34 tall**, equal width (label-fit widths would seat the middle room off the pill's true center). Total pill ≈ 200 × 42.
- Thumb: fills the active segment, fully rounded, ink fill, shadow 0 1 6 black @ 16%. Slides between segments as a shared element, spring **k480 d38**.
- Segment label: 13 / 1, 500; active white, inactive `#a3a3a3`; color transition 200ms. Press: segment scales 0.95 (200ms ease-out).
- Drawer glyph (left): 3 bars, 22×22 viewbox, stroke 2, round caps, bars at y = 5.5 / 11 / 16.5 spanning x 3→19.
- Overflow glyph (right): 3 dots r 1.7 at x = 4 / 10 / 16 on a 20×20 viewbox, fill ink (inherited — not the `#171717` literal used by the board's own, unused dots button).
- Band entrance/exit: opacity + y ∓6; in 0.3s EASE, out 0.15s. Buttons press-scale 0.9.
- Hidden whenever the drawer or receipts overlay owns the frame, and on pushed screens.

### Overflow menu (root altitude)

Anchored top-right under the dots: 48 below band top, right-aligned to the button.

- Panel: **220 wide**, radius 22, 6 vertical padding, overflow-menu material, transform-origin top-right.
- Enter: opacity 0→1, y −6→0, scale 0.96→1, spring **k480 d34**. Exit: 0.14s to y −4 / scale 0.98.
- Rows: 44 tall, 16 horizontal padding, 10 gap, 14 / 500 ink. Press: black @ 4% fill, 150ms.
- Root altitude rows: Help (question-in-ring glyph 22, stroke 1.8) and Report a problem. Invisible full-frame tap-away closes.

---

## 3. Board-options chip + popover (the named pattern)

### Closed chip (bare — this host)

```
┌────────────────────┐   anchored: slot top + 3, left 4
│ 4 │ Active  6 │ 8 │   vertical padding 9 top + 9 bottom
└────────────────────┘   height = 9 + 17 + 9 = 35
```

- Label: 13.5 / 500 ink, current shelf name, clipped inside a **17-tall** overflow-hidden window.
- Chevron: 10×10, stroke 3 `#9a9a9a`, pointing down, **static** (never rotates).
- No fill, no border paint, no shadow (bare) — but the 1px border *box* is always present so the morph never changes box size; only paint transitions.
- Press: scale 0.96 while pressed.
- Label swap on shelf change: old word exits up (opacity→0, y→−8), new enters from below (opacity 0→1, y +8→0), 0.16s EASE.

### The morph

One surface at every altitude — chip → root panel → section panel:

- Container size reflows on spring **k440 d36**; radius constant **26**.
- Paint transition (fill, border color, shadow): 200ms. Open paint = panel material (fill `rgba(250,250,250,0.94)`, 1px white border, shadow 0 12 60 black @ 18%, blur 24).
- Faces crossfade 0.14s EASE inside the container; faces are counter-scaled during the morph (type never balloons).
- Origin: the chip's top-left seat — the surface grows **down and to the right**, never from center.
- Invisible full-frame catch-all behind the panel; outside tap closes (no dim, no swipe-dismiss).

### Panel (all faces)

- Width **248**, vertical padding 8 top + 8 bottom. Height is content-driven.
- Row heights **40**; press feedback black @ 4% fill, 150ms.

**Root face** (in order):

```
┌ 248 ───────────────────────────────┐
│ ✓  Active                          │  pick row
│    Conversations                   │  pick row
│    Archived                        │  pick row
│  ──────────────────────────        │  divider: hairline ink@10%,
│ Sort                            ›  │           inset 16 L/R, 6 margin T/B
│ Filter                          ›  │  section rows
│ View                            ›  │
└────────────────────────────────────┘
```

**Pick row:** 16 horizontal padding, 10 gap. Leading check slot fixed **16 wide** (reserved even when unchecked); checkmark 13×13, stroke 3 `#171717`. Optional glyph 14×14 in ink-secondary (filter/view faces only). Label 13.5 / 500 ink.

**Section row:** 16 horizontal padding, label left, trailing chevron-right 11×11 stroke 3 `#9a9a9a`.

**Submenu header** (sort/filter/view faces, first row): 12 horizontal padding, 6 gap; chevron-left 11×11 `#9a9a9a`, then the section name 13.5 / **600** ink. Tapping anywhere on the header returns to the root face.

**Face contents:**

| Face | Rows (glyph) |
| --- | --- |
| Sort | Recent activity · A to Z (no glyphs) |
| Filter | All items (4 dots r1.9 at the corners of a 22 viewbox) · Open tasks (circled check, stroke 2) · Reservations (ticket outline, stroke 2, dashed perforation 2.5/2.5) |
| View | Grid (2×2 rounded squares 7×7, r1.5) · Stacked (2 bars 17×7, r1.5) · List (3 lines, stroke 2) |

**Behavior:** any pick applies immediately and closes the whole panel (no apply step). Shelf pick resets filter to All. Sort/view persist across shelves. Doors crossfade faces — no lateral slide, no accordion.

---

## 4. The shelf (content region)

### Views

| View | Layout |
| --- | --- |
| Grid | 2 columns, **10 gap both axes**; cards drop into the currently shorter column by estimated height (estimates, each Active card including its ghost add-row: hero 268, text 155, text+2 tasks 206, tile 150, fallback 120); thread rows stack in one list below the columns, 12 above them when both present |
| Stacked | 1 column, full-width cards, 10 gap |
| List | everything flattened to thread rows, **2 gap**; a project renders as a thread row with its meta line in the time slot; New-project tile omitted |

### Shelf swap (shelf / sort / filter / view change)

Out: opacity→0, y→−8. In: opacity 0→1, y +12→0, 0.22s EASE, waits for exit. Then items replay the develop entrance: opacity 0→1, y +16→0, delay **0.1 + index × 0.06**, 0.38s EASE, index ordered down the board. Search-query filtering (if a host wires one) never replays entrances.

### Empty states

Centered, 48 below the chip row, 12.5 ink-tertiary: `Nothing here matches "query"` / `Nothing matches this filter` / `Nothing here yet`.

---

## 5. Project hero card

```
┌─ radius 24, card material, clipped ────────┐
│ photo: full-bleed, 118 tall                │
│   discs: 10 from top/right, overlap −6     │
│ body: 14 padding all sides                 │
│   title 14/18 600 ink                      │
│   2 gap                                    │
│   meta 11 ink-secondary                    │
│ task block: 14 L/R + bottom, −6 top pull   │
│   ── hairline ink@10% ──  10 above rows    │
│   task rows, 6 between                     │
└────────────────────────────────────────────┘
```

- Whole card scales **0.98** while pressed — from any child press (lockup or task rows), 200ms ease-out.
- Photo + lockup are one doorway (opens the conversation); task rows carry their own controls.

## 6. Project text card

- Radius 24, card material, **16 padding all sides**.
- Stack: provider discs (or placeholder) → **12 gap** → title/meta lockup (2 gap) → **8 gap** → task block (hairline + 10 + rows at 6).
- Provider slot variants: overlapping white discs (−6); a single ink disc (goo-born project); or a dashed placeholder — 24 circle, 1.5 dashed border, ink @ 25%.

## 7. Provider discs

- 24 circle, content clipped, 1px white ring.
- White disc: white fill, image fills the disc (24), shadow 0 1 4 black @ 14%.
- Ink disc: `#141118` fill, mark 14 centered, shadow 0 1 4 black @ 20%.
- Overlap row: each subsequent disc offset −6.

## 8. Task check row

```
[ ○ 15 visible / 27 hit ]  8 gap  [ label 11.5/15, fills ]
```

- Circle: 15, border 1.5. Undone: transparent fill, border `rgba(23,23,23,0.25)`. Done: fill + border `#171717`; checkmark 8×8, white, stroke 3.6, round caps.
- Toggle: colors 0.16s; checkmark springs in opacity 0→1 + scale 0.4→1, spring **k480 d22**; circle compresses 0.82 while pressed.
- Label: ink → (done) ink-tertiary + line-through (strike ink @ 25%), 0.2s. Label is its own button → opens the conversation.
- Checking never navigates, removes, or re-sorts.

### Add-task ghost row (Active cards only)

The last row of every Active project card's task block; a card with no open tasks grows the hairline block just to hold it. Archived cards are read-only.

```
[ ◌ dashed 15 / 27 hit ]  8 gap  [ "Add a task"  11.5/15 ink-tertiary ]
```

- Circle: 15, border **1.5 dashed** ink @ 25% — the board's birth mark (same grammar as the New-project tile and the empty provider disc), seated in the same 27 slot as a check circle.
- Tap → the label becomes an inline field in place: same 11.5 / 15 row type, typed text ink, placeholder "New task" in ink-tertiary. No box, no underline — the row *is* the field.
- Enter, or blur with words → commits: a real check row rises in above the ghost row (opacity 0→1, y +4→0, 0.22s EASE). Escape, or blur empty → back to the quiet label.
- The ghost row itself does not animate between label and field states; the card's meta line does not update (prototype).

## 9. New-project tile

- Radius 24, **1.5 dashed border** ink @ 20%, no fill, 16 padding, left-aligned stack at **8 gap**: plus glyph (14 cross, stroke 2 `rgba(23,23,23,0.55)`, in a 22 box) → "New project" 13/17 500 ink → caption 11/15 ink-secondary.
- Press: 0.98 scale, 200ms ease-out.
- Exempt from filter; pinned last under A-to-Z; absent from list view.

## 10. Thread row

```
[ ◯ 22 glyph ]  14 gap  [ title 14 ink, truncates ]  [ time 11 ink-secondary ]
```

- Row: radius 18, 12 padding all sides. Press: white @ 50% fill, 150ms.
- Glyph: 22 circle, 1.5 border ink @ 25%; speech-bubble mark 11×11, stroke 2.2 `rgba(23,23,23,0.6)`.

---

## 11. Motion summary (all clocks in one place)

| Clock | Value |
| --- | --- |
| Shared ease | cubic-bezier(0.32, 0.72, 0, 1) |
| Develop entrance | delay 0.1 + i×0.06 · 0.38s · y +16 |
| Shelf swap | out y −8 / in y +12 · 0.22s · waits for exit |
| Chip morph (size) | spring k440 d36, radius constant 26 |
| Chip morph (paint) | 200ms |
| Face crossfade | 0.14s |
| Chip label swap | ±8 in a 17 clip · 0.16s |
| Check toggle | colors 0.16s · checkmark spring k480 d22 · label 0.2s |
| Added task row | opacity 0→1, y +4→0 · 0.22s (ghost row itself never animates) |
| Pill thumb | spring k480 d38 |
| Overflow menu | in spring k480 d34 · out 0.14s |
| Chrome bands | in 0.3s / out 0.15s · y ∓6 |
| Press scales | card 0.98 · chip 0.96 · segment 0.95 · corner buttons 0.9 · circle 0.82 (all ~200ms ease-out; row fills 150ms) |
| Never animates | chevron rotation · search-filter re-entrance · re-sort on check-off · lateral slide between faces or rooms |

---

## 12. Press-state matrix

| Element | Pressed state |
| --- | --- |
| Project card (any child) | whole card scale 0.98 |
| Closed options chip | scale 0.96 |
| Panel / overflow rows | fill black @ 4%, 150ms |
| Thread row | fill white @ 50%, 150ms |
| Check circle | scale 0.82 (+ fill toggle on release) |
| Pill segment | scale 0.95 |
| Corner buttons (≡ / ⋯) | scale 0.9 |
| New-project tile | scale 0.98 |

No hover states anywhere; every interactive state is press or selection.
