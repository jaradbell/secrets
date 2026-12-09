# xy Project Affordance and Transition (Board face) — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- Do not snap: chip radius 26→24, panel 248→240, label 13.5→14, task label 11.5→12, chevron `#9a9a9a`→ink-tertiary, check `#171717`→ink, card press 0.98→0.97, chip press 0.96→0.98.

---

## Synopsis

One root, two faces. The four-dot corner glyph flips Home ↔ Board; the glyph itself morphs dots ↔ X and answers the tap **instantly** while the outgoing face takes its time. Leaving Home is a lift — the sheet scales toward the viewer and blurs out, like a page picked up to see what's under it. The Board beneath is 5E's project grid: a two-column masonry of frosted cards (hero card with photo, text cards, a dashed New-project tile), each fingerprinted by provider discs, with one open task previewed as a live check row. The board titles itself with a **shelf chip** in the island slot — a pill that *is* its own popover, caught mid-morph: it grows into a menu of shelves (Active / Archived) plus Sort / Filter / View sections, and the whole shelf replays its entrance when any lens changes. Every card is a doorway: tapping one raises a frosted veil, a goo loader beats through the hold, the conversation mounts beneath, and the veil melts. That same goo doorway serves the Landing list's project rows.

---

## Source

| | |
| --- | --- |
| Hash route | `/#secrets-demo-menu` |
| `id` / `tag` / `label` | `secrets-demo-menu` / `xy` / `Secrets Demo (5E Menu)` |
| `ambient` | `composer` |
| Named interaction | Home ↔ Board face swap; the project grid (cards, shelf chip); card → conversation goo transition |
| Design-spec | not resolved locally — all mappings Gap |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/components/demo/SecretsDemoMenuHome.tsx` (face swap, corner chrome, board mount)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/home/ProjectGridHome.tsx` (`ProjectGrid`, `ProjectHeroCard`, `ProjectCard`, `NewProjectCard`, `ThreadRow`, `BoardOptionsChip`)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/voice/GooTransition.tsx` (the doorway veil)

---

## Principles (do not break)

1. **The control answers instantly; the faces take their time.** The corner glyph swaps dots → X the moment it is tapped, while the outgoing face plays its exit (Home 320ms, Board 240ms) before the incoming face mounts. The thumb and the screen deliberately disagree mid-swap.
2. **Each face leaves in its own material.** Home lifts toward the viewer (scale 1 → 1.06, blur 0 → 10px, fade) — a sheet picked up. The lift is the outgoing Home's own material (scale + **blur of that face itself**, not a backdrop effect). The Board is not sitting underneath and is not revealed mid-lift — it mounts after the 320ms commit and plays its own card stagger. The Board leaves on one quick fade. The incoming face always plays its natural entrance; arrival is a fresh composition.
3. **A project is a room, not one button.** The photo/lockup opens the conversation. The task **circle** checks off in place without leaving the board. The task **label** is a second doorway into the same conversation. Hero photos clip to the card's 24px top radius — do not leave square photo corners.
4. **The chip is the popover.** The shelf chip and its options panel are one object at every altitude — it grows in place (container morph), material deepening as it opens. Never a separate dropdown.
5. **Any lens change replays the shelf.** Switching shelf / sort / filter / view swaps the whole shelf with a rise (exit up, enter from below); live typing filters without re-entrance.
6. **Doorways pass through the goo.** Entering a conversation is: veil rises to frost → screen swaps unseen → loader beats → loader dies → veil melts. Never a push transition.
7. **The New-project tile is a door, not content** — it never filters or sorts away; it is always the shelf's last word.

---

## Interaction paradigm

```
home (resting) → dots tap → glyph morphs to X (instant) → home lifts out (320ms)
  → board mounts, cards develop in (staggered masonry)
board → X tap → glyph morphs to dots (instant) → board fades (240ms) → home develops in

board card tap (photo/lockup) → goo doorway → conversation
board task-circle tap → check toggles in place (no navigation)
board task-label tap → same goo doorway as the lockup
chip tap → panel morphs open (scrim = whole frame, invisible) → pick → panel closes, board answers
notch find tap → dock search chip appears → typing filters live; lenses: Has tasks / Reservations
```

Ownership: the corner chrome (hamburger + dots/X) belongs to the **host**, not the board — the board renders 44px spacers in its own chrome band and yields those corners. The shelf chip owns the island slot (top-center). The dock stays live under everything.

Structural note: the dots/X ingress **replaces the production Todo · Do · Decide segmented control** in this grammar — see `docs/secrets-demo-menu-nav-restructure-rn-carryover.md`. Do not mount the trio pill alongside this chrome.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

All Spec token cells are **Gap (resolve in destination)**.

### Face swap and corner chrome

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Corner buttons | 44px hit boxes at the frame's top corners (10px side insets, safe-top + 6); press scale 0.90, 200ms ease-out | Gap | | resolve |
| Dots glyph (Home face, opens Board) | 2×2 grid in a 22px box: four 3.8px dots (r 1.9) centered at the four corners of an 11px square (5.5 / 16.5 in a 22 viewBox) — generous negative space is the mark; ink fill | Gap | | resolve |
| X glyph (Board face, returns Home) | 18px box, two 2.2-stroke rounded strokes corner-to-corner (authored 24 viewBox → effective ~1.65px); ink stroke | Gap | | resolve |
| Glyph swap | outgoing: opacity→0, scale→0.6, rotate ±45°; incoming mirrors; 180ms house ease; dots→X rotates one way, X→dots the other | Gap | | resolve |
| Home exit | 300ms ease-in to: opacity 0, scale 1.06, blur 10px (commit at 320ms). The blur is of the outgoing face itself, not a backdrop effect; the Board is not pre-mounted under Home | Gap | | resolve |
| Home entrance | 450ms house ease from: opacity 0, scale 0.97, blur 5px | Gap | | resolve |
| Board exit | 200ms ease-in fade (commit at 240ms) | Gap | | resolve |
| Board entrance | no wrapper move — the cards' own stagger is the entrance | Gap | | resolve |

### Grid

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Board gutter | 16px frame gutter (host-provided); no extra horizontal padding inside | Gap | | resolve |
| Scroll top | safe-top + 6px | Gap | | resolve |
| Bottom dissolve | content fades to transparent over the last 72px of the scroll viewport (mask), so cards melt into the dock band instead of hard-cutting | Gap | | resolve |
| Columns | 2, 10px gap (between and within); masonry: each card lands in the currently-shorter column (weights: hero 232, text card 118, kyoto 170, tile 150) | Gap | | resolve |
| Chrome band | one row: 44px spacer · island content centered · 44px spacer | Gap | | resolve |
| Card entrance | per card: opacity 0→1, y 16→0; delay 100ms + 60ms per index, 380ms house ease | Gap | | resolve |
| Shelf swap | whole shelf: enter y 12→0 / exit y→−8, 220ms house ease, on any shelf/sort/filter/view change | Gap | | resolve |

### Cards

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Card surface | radius 24px, border 1px `rgba(255,255,255,0.7)`, fill `rgba(255,255,255,0.6)`, shadow `0 2px 20px rgba(0,0,0,0.05)`, background blur 10px (frosted over the ambient) | Gap | | resolve |
| Press | whole card scales to 0.98, 200ms ease-out | Gap | | resolve |
| Hero photo | 118px tall, full-bleed to the card's top radius; provider discs overlay top-right (10px inset) | Gap | | resolve |
| Hero lockup | 14px padding; title 14px weight 600 letter-spacing −0.01em line 18px; meta 11px ink-secondary | Gap | | resolve |
| Text card | 16px padding; fingerprint row (discs / dashed disc) above a 12px gap, then the same lockup type | Gap | | resolve |
| Provider disc | 24px circle, white fill, 1px white ring, shadow `0 1px 4px rgba(0,0,0,0.14)`, stacked at −6px overlap. Board shadow alpha is 0.14; the Landing list's discs are 0.12 — do not unify. Ring + shadow must both read; if clipping the circle kills the shadow, the shadow sits on a wrapper, the ring stays 1px white | Gap | | resolve |
| Planning (empty) disc | 24px dashed circle, 1.5px border, ink 25% | Gap | | resolve |
| Task preview | divider 1px ink-10% above, 10px padding top, rows 6px apart | Gap | | resolve |
| Task check | 15px circle, 1.5px border ink-25%; done: fills `#171717`, white check draws on a spring (stiffness 480 / damping 22); tap target 27px; press scale 0.82 | Gap | | resolve |
| Task label | 11.5px / 15px; done → tertiary ink + strikethrough ink-25%, 200ms | Gap | | resolve |
| New-project tile | radius 24px, dashed border 1.5px ink-20%, 16px padding; plus glyph 14px stroke `rgba(23,23,23,0.55)`; `New project` 13px/17px weight 500; `Any conversation can grow into one.` 11px/15px ink-secondary | Gap | | resolve |
| Thread row (Conversations / Archive) | identical anatomy to the Landing convo row: 22px glyph circle, 14px title, 11px timestamp, 18px radius, press tint white-50% | Gap | | resolve |

### Shelf chip (island slot)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Closed pill | label 13.5px weight 500 letter-spacing −0.01em ink + 10px chevron `#9a9a9a`; padding 9px vertical, 20px leading / 16px trailing; radius 26 (constant through the morph) | Gap | | resolve |
| Closed surface | border 1px white, fill `rgba(250,250,250,0.7)`, shadow `0 2px 40px rgba(0,0,0,0.1)`, background blur 12px | Gap | | resolve |
| Open panel | 248px wide, 8px vertical padding; fill `rgba(250,250,250,0.94)`, shadow `0 12px 60px rgba(0,0,0,0.18)`, blur 24px; same radius 26 | Gap | | resolve |
| Container morph | one surface morphs pill ↔ panel: spring stiffness 440 / damping 36; faces crossfade 140ms; anchored to the row's **top** (panel grows downward) | Gap | | resolve |
| Label ticker | shelf name swaps with y 8 → 0 / exit −8, 160ms | Gap | | resolve |
| Scrim | whole frame, invisible; tap closes | Gap | | resolve |
| Optical seat | chip root sits 3px below the island row's top; the panel grows **down** from that top. Do not vertically center the open panel (it would shove past the frame) | Gap | | resolve |
| Label window | the shelf name swaps inside a 17px-tall clipped window | Gap | | resolve |
| Closed press | scale 0.96 | Gap | | resolve |
| Panel content | shelves: `Active`, `Archived` (check on the picked row); divider; `Sort` (Recent activity / A to Z), `Filter` (All items / Open tasks / Reservations), `View` (Grid / Stacked / List) as drill-in sections with a back header. xy does **not** offer a Conversations shelf. Shelf switch resets filter to All; sort and view persist | Gap | | resolve |
| Pick behavior | one tap applies and closes — the board answering **is** the feedback | Gap | | resolve |
| Chevron | 10px, stroke 3, `#9a9a9a` (not ink-tertiary `#969696`), **static** — it does not rotate with the morph | Gap | | resolve |

### Goo doorway (card / project row → conversation)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Veil | full frame, `rgba(255,255,255,0.92)` + progressive background blur 0 → 18px, 600ms ease-in-out | Gap | | resolve |
| Loader birth | 240ms after the veil starts — frost first, ink emerges through it | Gap | | resolve |
| Screen swap | at 650ms, under the opaque veil — never seen raw | Gap | | resolve |
| Hold | loader lives 1800ms total (reads as a pause, stays a transition) | Gap | | resolve |
| Reveal | loader dies (buds home, core collapses), then the veil fades + un-blurs over 500ms | Gap | | resolve |
| Loader | the goo loader mark at 80px (its own carryover; treat as a slotted brand component) | Gap | | resolve |

### Content contract

- Active shelf: `Sisters Birthday Weekend` (hero: pool photo, 3 provider marks, meta `Jul 25 – 27 · 3 of 4 done`, open task `Order a birthday cake`), `Dinner with investors` (1 mark, `1 reservation · Thursday`), `Kyoto in the fall` (empty disc, `Planning · 2 tasks open`, tasks `Pick travel dates`, `Shortlist ryokans`), New-project tile last.
- Archived shelf: `Tahoe ski trip` (`Completed · Feb 12 – 15`), `Anniversary dinner` (`Completed · Mar 3`), `Marathon training plan` as a thread row (`Archived · May`).
- Card data shape: `title`, `meta` (one status line), `photo?`, `providers[0..3]`, `openTasks[0..2]`, plus the tile.
- Search (via the notch's find verb) filters by title live; facet lenses `Has tasks` / `Reservations` mirror the chip's Filter section — one filter truth shared by chip and dock.

---

## Do not carry

- The moodboard collage board (xx's board — replaced in xy by this grid).
- DOM portals, hash routing, CSS `backdrop-filter`/`mask` as techniques (frost and dissolve are the intents), framer-motion layout projection (the pill↔panel morph is the intent).
- 5E's drawer, zoom-navigation into drafts, and draft-naming flow — xy mounts the grid without the draft system (`drafts=[]`; the tile is an affordance).
- The board's own ⋯ menu and sort-chip row (disabled in this mount: `menuDots={false}`, `chips={false}`).
- SearchDock visual chrome (the dock hint slot) — out of scope except the find → filter contract above.
- The dock `+` switching the host to the Board — dock carryover, sibling hazard only.
- The wallet / receipts deck opened from the menu's Wallet row — out of scope.

---

## Inexpressible on native

- `hsl()` in `style` — native ignores it. Colors via `className` or `THEME` after spec match.
- Hex literals in components — never (`#171717` check, `#9a9a9a` chevron resolve to tokens / `THEME`).
- Function-form `style` on NativeWind pressables — never. Press fills are `className` `active:`; card/chip press scale is motion, not style.
- CSS `mask-image` on the scroller — technique only. The 72px dissolve is content-alpha, not a covering gradient.
- CSS `backdrop-filter` — technique only. Card / chip / veil frost materials still carry.
- Hero photo without clipping to the card's 24px top radius — not a platform limit; do not ship clip-less.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#project-grid-menu` (5E) | `src/components/home/ProjectGridHome.tsx` | same grid, different host: drawer chrome, draft zoom, briefing home |
| `/#project-grid-5b` / `/#project-grid-ask` (5B/5C) | `src/components/home/ProjectGrid5B.tsx`, `ProjectGridHome.tsx` | trio-pill chrome, sort chips on, island text instead of shelf chip |
| `/#secrets-demo` (xx) | `src/components/demo/SecretsDemoHome.tsx` | board face is the moodboard collage with unpin exit |
| `/#projects-moodboard` (5A) | `src/components/projects/MoodboardHome.tsx` | collage board, different story |

---

## Grill resolutions

- The instant-control / slow-face disagreement (glyph rides the *target* view, screen rides the *current* view) is load-bearing — carry the two-clock model, not a single synchronized transition.
- Card frost (`bg white/60 + blur 10`) sits over a near-white ambient: live card backdrop-blur may be dropped **only if** border white/70 + fill white/60 + soft shadow remain. Do **not** extend that permission to (a) the Home lift's blur of its own face, (b) the chip's 12/24px blurs, or (c) the goo veil's 0→18px blur — those are separate materials. Escalate if a dropped blur is the only way to ship.
- Radius 26 on the chip is constant through the morph (pill and panel) — do not swap radii mid-morph and do not snap to a sheet token.
- The bottom 72px dissolve is a scroll-viewport mask, not a gradient overlay painted above content — content must genuinely fade, not be covered. If the destination cannot alpha-mask scroll content, do not substitute a gradient overlay; escalate — covering the cards is a different product.
- Checking a task on a card is local state in the prototype (sketch); carry the interaction and its motion, bind to real task state in the destination.
- The goo loader's internal choreography is out of scope here — treat as a slotted component with birth/death hooks at the measured times.
