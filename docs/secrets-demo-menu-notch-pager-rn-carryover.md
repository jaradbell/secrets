# xy Side Notch, Pages and Transition — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.

---

## Synopsis

The home's states stack on one **vertical axis**, and a molded ink notch cut into the frame's right edge is both the table of contents and the pager. The notch is a soft-waisted shape (34 × 120) that reads as the edge of a dark sheet parked off-frame; its cargo is one dash per state — the active dash longer and full-white, the rest short and dimmed. Tap a dash to jump; swipe the page vertically to step. Pages travel the axis the swipe implies: forward pages enter from below and exit upward, backward the reverse, with a long-ish slide (180px in, 170px out) under one house ease. The notch itself never moves during paging — only its dashes re-weight. On the Board face the **same molded shape** returns with different cargo: verbs instead of dashes (in xy, a single find/search glyph) — the handle stays put across the face swap while the furniture inside it changes, entering late (after the board's cards land) from a slight rightward offset.

---

## Source

| | |
| --- | --- |
| Hash route | `/#secrets-demo-menu` |
| `id` / `tag` / `label` | `secrets-demo-menu` / `xy` / `Secrets Demo (5E Menu)` |
| `ambient` | `composer` |
| Named interaction | The notch rail: paging the three home slots (tap + swipe), the page slide, and the board-face tool-notch variant |
| Design-spec | not resolved locally — all mappings Gap |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/components/voice/HomeStates.tsx` (rail, pager, page variants)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/demo/SecretsDemoMenuHome.tsx` (`ToolNotch` board variant; host pages `['landing', 'create', 'connect']`)

---

## Principles (do not break)

1. **One silhouette, two cargos, two measured entrances.** The molded 34×120 shape sits in the same seat on both faces. Home cargo is dashes; Board cargo is verbs. This is **not one persistent node**: the Home rail lives inside the Home face and exits in the Home lift's material (scale + blur); the Board notch is a sibling of both faces that enters late from x+10 after the cards land, and exits on its own 200ms ease-in. Do not invent a cargo-only swap that drops those timings. The shape never pages horizontally (the 5F pull is unwired).
2. **Vertical is the paging axis.** States live above/below each other; the swipe and the slide agree on direction. Horizontal is reserved (in sibling prototypes the notch pulls left to drag out receipts — not wired in xy, do not invent it).
3. **The notch is cut into the edge.** It must visually bleed to the physical frame edge (no gutter gap to its right) — it reads as molded into the bezel, not floating.
4. **Dashes re-weight, pages slide.** The active dash grows and brightens in place (~300ms); the page does the traveling.
5. **Tap jumps, swipe steps.** A dash tap can jump multiple states; the swipe moves one state per gesture, committed by distance or fling.
6. **The rail stands down when there is nowhere to page** — a single-page mount renders no notch at all (unless a host wires a pull verb).

---

## Interaction paradigm

```
page N → swipe up past threshold (or fling) → page N+1 enters from below
page N → swipe down → page N−1 enters from above
dash i tap → direct jump; travel direction follows index delta
under-threshold swipe → page snaps home (elastic, no commit)

board face: notch persists, cargo swaps to verbs
  find tap → dock search chip opens (toggles closed if already open)
```

- Swipe commit: vertical offset > 60px **or** fling velocity > 500 (px/s), evaluated on release; drag is direction-locked with 0.12 elasticity and no momentum.
- The home page container is the gesture surface (whole-screen swipe), not the notch.
- Page labels (accessibility): `Home`, `New project`, `Connect apps` — one per dash.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

All Spec token cells are **Gap (resolve in destination)**.

### Notch geometry

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Bounding box | 34 × 120, vertically centered on the frame, flush to the right edge (host content has a 16px gutter; the notch offsets 16px past it to reach the physical edge) | Gap | | resolve |
| Molded shape | vector path on the 34×120 box: `M34 0 C34 13, 4 15, 4 30 L4 90 C4 105, 34 107, 34 120 Z` — flat against the edge, swelling to a 30px-deep waist between y30–y90, with 30px ease-in/out shoulders | Gap | | resolve |
| Fill | `#131117` (notch ink — warmer than text ink `#0d0d0d`; shared with the menu's dark page). Once a token matches, the path fill is a `THEME` key (JS color prop) — never a hex literal, never `style` color | Gap | | resolve |
| Dash column | centered in the waist, offset 4px toward the edge (inset left 4px); 4px gap between dash hit-targets | Gap | | resolve |
| Dash hit target | 16 × 14 per dash | Gap | | resolve |
| Dash (active) | 16 × 2px, full radius, white | Gap | | resolve |
| Dash (inactive) | 10 × 2px, full radius, `rgba(255,255,255,0.35)` | Gap | | resolve |

### Page transition

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Enter | opacity 0→1, y = direction × 180 → 0; 450ms house ease | Gap | | resolve |
| Exit | opacity 1→0, y = 0 → direction × −170; 450ms house ease (enter and exit overlap — both pages animate simultaneously) | Gap | | resolve |
| Direction | +1 = forward (enter from below), −1 = backward (enter from above); follows swipe direction or dash index delta | Gap | | resolve |
| Dash re-weight | width 10↔16 and color white-35% ↔ white, ~300ms | Gap | | resolve |
| Snap-back | under-threshold drag returns to rest with the drag's elasticity (0.12), no page change | Gap | | resolve |

### Board-face tool notch (same shape, verb cargo)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Shape / fill / position | identical to the rail (34 × 120, same path, `#131117`, same seat) | Gap | | resolve |
| Entrance | opacity 0→1, x 10→0; **delay 450ms** (after the board's cards land), 350ms house ease | Gap | | resolve |
| Exit (face leaving) | opacity → 0, x → 10; 200ms ease-in | Gap | | resolve |
| Verb buttons | 24px hit boxes stacked center, 6px gap; white glyphs ~13px (find = magnifier, stroke 2.4); press scale 0.9, 200ms | Gap | | resolve |
| Capacity | **two verbs maximum** — past that it is a drawer, not a notch (xy ships one: find) | Gap | | resolve |

### Content contract

- Home rail: one dash per mounted page, order `landing, create, connect`; labels `Home`, `New project`, `Connect apps`.
- Board notch: verb list is host data (`id`, `label`, glyph, action); xy ships `find` (toggles the dock search chip).
- The dark sheet the notch implies (receipts space) exists in sibling prototypes via a leftward pull (`onNotchPull`); xy does **not** wire it — the rail only pages.

---

## Do not carry

- SVG-as-technique: the molded shape is a vector silhouette; render it natively however you like (the path data above is the contract).
- The 5F notch-pull (drag left to drag out the receipts sheet: 84px max travel, 48px commit, stub hints developing by 56px) — present in source, not wired in xy. Recorded here only so it is not invented or foreclosed; its geometry must not leak into this build.
- The `upcoming`/`files` pages (other hosts' slot sets); the suggestion-notch variant (chat prototype 10G) — same silhouette, different organ.
- framer-motion drag mechanics; DOM specifics.

---

## Inexpressible on native

- `hsl()` in `style` — native ignores it. Dash whites and the `#131117` fill resolve to tokens / `THEME`.
- Hex literals in components — never.
- Function-form `style` on NativeWind pressables — never; verb press scale is motion.
- SVG-in-DOM as a technique — the 34×120 path **is expressible** natively as a vector fill; carry the path data as the silhouette contract.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#home-states` (1B) / `/#altitude-home` (1C) | `src/components/voice/HomeStates.tsx`, `src/components/home/AltitudeHome.tsx` | same rail, different slot sets (`upcoming/files/connect`); 1C wires row doorways |
| `/#chat-interactions-10g` | `src/components/chatfeedback/ChatSuggestionStage.tsx` | same molded silhouette carrying **suggestions** with press-and-hold fan — different interaction |
| trip-file decks | `src/components/transaction/TripFile.tsx` | the notch grammar's origin (deck cycling), different surface |

---

## Grill resolutions

- The notch must bleed to the physical frame edge; in the prototype this is a −16px offset past the host gutter. Express as "flush right, outside the content gutter", not a magic −16.
- Enter 180 / exit −170 asymmetry is as-designed (the incoming page travels slightly farther than the outgoing) — carry both numbers; do not equalize.
- Both pages animate at once (cross-slide), not sequentially — if the destination's transition primitive is sequential, that is an escalation, not a silent fallback.
- The dash tap targets (16×14) are intentionally generous relative to the 2px dashes; keep hit box ≥ the measured size inside the 30px-deep waist.
- The board notch's late entrance (450ms delay) is choreography against the card stagger — it must arrive after the cards, whatever the destination's card timing is; carry the *ordering*, re-derive the delay if card timing changes.
- Velocity threshold 500 is px/s in web gesture units; calibrate to the platform's fling units rather than copying the number blindly — the intent is "a confident flick commits".
