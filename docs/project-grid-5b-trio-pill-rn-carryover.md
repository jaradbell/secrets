# 5B trio pill (Todo · Do · Decide segmented control) — RN carryover

> **Grammar note (added with the xy handoff):** the xy. Secrets Demo (5E Menu) carryover **retires this control** — Todo moves behind the corner dots ingress, Do becomes the unnamed ground, Decide becomes a contextual ingress. If you are building the xy grammar, follow `docs/secrets-demo-menu-nav-restructure-rn-carryover.md` and do not build this pill. This doc remains the accurate record of 5B.

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement. The destination app already has a Todo / Do / Decide segmented control; this doc is the contract for bringing it to 5B's style and behavior.

This doc supersedes the "trio pill (sibling chrome, context)" rows in `project-grid-5b-rn-carryover.md` — the pill is the subject here, measured in full.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. Unmatched **dimensions** stay literals in `StyleSheet` — do not snap them to a nearby token. Unmatched **colors** do not go in `style` (native ignores `hsl()` in `style`; never paste hex) — they need a destination `className` or bound `THEME` key after your spec lookup. This doc does not invent that key.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- Do not snap: 64→60/68 segment width, 34→32/36 segment height, 24→20/28 pill radius, 13px→14 labels, `#a3a3a3`→ink-secondary/ink-tertiary, `rgba(250,250,250,0.7)`→plain white, segment press→opacity dip.
- Do not grow the 34×64 seats to meet a 44pt tap-target rule — the pill's outer 44px height already includes padding and border, and taps in the 4px inset hit nothing by design. Adding hit-slop into the inset is an escalate, not a silent fix.
- Do not copy CSS shadow blur values into native shadow radii 1:1, and do not stack an elevation on top of an explicit shadow — see the shadow translation note under Color and material. The prototype's shadows are barely perceptible; stronger-than-measured shadows are a known failure mode of this handoff.
- Do not copy the label's line-height 1 into a native line height — see the label centering note under Typography. Off-center segment labels are a known failure mode of this handoff: the seat centers the label; the text node carries no line height, offsets, or font padding.
- The thumb slide is a **shared element travelling between segments**, not a per-segment fade. If your animation stack cannot express a shared element, animate the one thumb's x-position between segment seats — never crossfade two thumbs.

---

## Synopsis

5B's wayfinding is one frosted pill floating on the frame layer, centered at the top band — it is both the segmented control and the name of the room you're in. Three rooms, three equal 64px segments (Todo · Do · Decide — label-fit widths would seat the middle room off the pill's true center), with a solid black thumb that slides between segments as one shared element on a stiff spring (k480 d38); the active label reverses to white, inactive labels sit at a deliberate grey (`#a3a3a3`, not the ink scale). The pill itself is frosted material: 70% near-white fill, 1px white border, soft 40px shadow, 12px blur, 4px inner padding, 24px radius with a fully rounded thumb. Switching rooms is a sibling move, never a page slide: the old floor fades fast (0.18s), the new floor fades in (0.15s) and its elements develop in place on their own staggered rises. Do is the implicit home, seated center. The pill's morph into a conversation chip is out of scope.

---

## Source

| | |
| --- | --- |
| Hash route | `/#project-grid-5b` |
| `id` / `tag` / `label` | `project-grid-5b` / `5B` / `Todo · Do · Decide` |
| `ambient` | `composer` for Todo and Do (white canvas, mesh reduced to a glow at the frame's base); `full` only in the Decide room — the ambient answers the room, the pill does not own it |
| Named interaction | The trio pill: the segmented control's geometry, material, thumb behavior, and the room-switch it drives |
| Design-spec | not resolved locally — all mappings Gap |
| Host config | `<ProjectGrid5B chrome="trio" draftVariant="ask" />` — pill `mode="segments"` at the root |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx` (registration)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/home/ProjectGrid5B.tsx` (`TrioChrome`, `TRIO_SEGMENTS`, host place-switching)
- `/Users/jaradbell/Documents/Secrets.dev/src/styles/globals.css` (ink color token)

---

## Principles (do not break)

1. **The pill names the place.** It is the only wayfinding at the root — the floors beneath it draw no title, no tabs of their own. One pill, one truth about where the user is.
2. **Equal segments, always.** Three segments at a fixed 64px width each, regardless of label length. Label-fit widths would seat the middle room off the pill's true center, and the centered pill is the anchor of the whole top band.
3. **One thumb, travelling.** The active-segment thumb is a single shared element that slides between seats on a spring. It never fades out in one segment and in at another, and it never resizes (all seats are equal).
4. **Switching rooms is a sibling move.** Old floor fades fast, new floor's elements develop in place on their own entrance grammar. Explicitly **no page slide, no lateral swipe, no paging gesture** — rooms are not a carousel.
5. **The pill floats on the frame layer.** It belongs to the frame (seated relative to the safe area), above the scrolling floor; floors scroll under it. It is a sibling of the frame-corner buttons on the same band, not a child of any floor.
6. **Do is the implicit home, seated center.** The app arrives with Do active. Todo and Decide flank it.
7. **Tap is the only verb.** A segment answers a tap; there is no drag-the-thumb gesture, no swipe-between-rooms. Re-tapping the active segment does nothing (no re-entrance replay).

---

## Interaction paradigm

```
root (pill in segments mode, Do active by default)
  ├─ tap Todo   → thumb slides left on spring · Do floor fades out (0.18s)
  │              · Todo board fades in (0.15s) + its elements develop staggered
  ├─ tap Decide → thumb slides right · same floor-swap grammar
  ├─ tap active segment → nothing (no replay, no bounce)
  └─ conversation starts → pill morphs into context chip  [OUT OF SCOPE — see Do not carry]
```

- **Press feedback:** the whole segment compresses to scale 0.95 while the finger is down (200ms ease-out). The thumb itself has no separate pressed state.
- **Label color answers the thumb:** active label white, inactive `#a3a3a3`, crossfading over 200ms as the thumb arrives/leaves. The label color change and the thumb slide run together — the label does not wait for the thumb to land.
- **The floor swap waits for the exit:** the outgoing floor completes its 0.18s fade before the incoming floor's 0.15s fade begins (exit-then-enter, not a crossfade). The incoming floor then runs its own staggered element entrances — the swap's acknowledgment is the new room developing, not the pill.
- **Switching rooms resets nothing on the pill** — it is stateless beyond which segment is active. (Floor-level state consequences, e.g. the Todo board's filter reset, are the board's contract, documented in `project-grid-5b-rn-carryover.md`.)
- **Accessibility facts carried from the prototype:** each segment is a button labeled with its room name and exposes a pressed/selected state for the active room.
- **Ownership:** the pill owns which room is visible; the host above it owns the place state (the pill reads and requests, it does not store). Floors never move the thumb themselves.

### Sibling chrome on the same band (context, not scope)

- Left corner: 3-bar drawer handle, 44px square button, 18px from the frame's left edge — present only in segments mode, entering/exiting with the pill's grammar.
- Right corner: 3-dot overflow, 44px square button, 18px from the right edge — persists across modes; opens a separate top-right menu.
- Both are host chrome. They are listed so the band's geometry stays honest; do not build them from this doc.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. Design-spec was not available locally, so every row is **Gap (resolve in destination)** and RN expression is left empty — resolve against your `tokens.json`; unmatched distinctive values stay literals in `StyleSheet` (dimensions) or need a THEME/className decision in your repo (colors).

### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Band seat | pill top = safe-top + 28px, centered horizontally on the frame; the band floats above the floor (floors scroll under it). (The prototype shell floors its safe-top at 22px for the desktop frame only — do not carry that floor onto a device.) | Gap (resolve in destination) | | yes |
| Pill radius | 24px | Gap (resolve in destination) | | yes |
| Pill inner padding | 4px all sides | Gap (resolve in destination) | | yes |
| Pill border | 1px | Gap (resolve in destination) | | yes |
| Segment | 34px tall × 64px wide, all three equal — fixed, not label-fit | Gap (resolve in destination) | | yes |
| Pill outer size (derived) | 202px × 44px (3 × 64 + 2 × 4 padding + 2 × 1 border = 202; 34 + 8 + 2 = 44) — derived for layout checks only, the segments / padding / border are the source values | Gap (resolve in destination) | | yes |
| Thumb | fills the active segment exactly (34 × 64), fully rounded (capsule) | Gap (resolve in destination) | | yes |
| Corner buttons (context) | 44px square at 18px from each frame edge, vertically centered on the pill's band (44px button against 44px pill) | Gap (resolve in destination) | | yes |

### Typography

Prototype body letter-spacing is **−0.01em globally** — the label inherits it. An omitted tracking value is not 0.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Segment label | 13px, weight 500, letter-spacing −0.01em, line-height 1 (solid) — but see the centering note: the line-height value is a web mechanic, the contract is the glyphs optically centered in the seat | Gap (resolve in destination) | | yes |

Native tracking is in px, not em: −0.01em at the 13px face converts to **−0.13px**. That is a unit conversion, not a snap — do not round it to 0.

**Label centering (do not copy line-height 1 into a native line height).** In the prototype, `line-height: 1` collapses the line box so the segment's flex centering can optically center the glyphs — the line-height is the *mechanic*, centered glyphs are the *contract*. On native, a line height equal to the font size mis-seats text: the native line box accounts for ascenders/descenders differently, and Android adds extra font padding above and below by default. Carry it as:

- The **seat centers the label** (the 34×64 segment centers its child both axes); the text node itself carries no vertical offsets, no explicit line height, and no margins.
- Suppress the platform's extra font padding where it exists (Android's default ascent/descent padding), so the glyph box is what gets centered.
- **Visual check:** the cap height should sit optically centered in the 34px seat — equal air above the caps and below the baseline, same seat position whether the label is on the black thumb or bare pill. If a label rides high or low (commonly ~1–2px high on Android), the line box is leaking into the centering.
- Do not fix drift by nudging the text with padding or a baseline offset per label — that breaks the moment the font or platform changes. Fix the line box, then let the seat center it.

### Color and material

Prototype ink: `#0d0d0d`. **Distinctive fact:** inactive labels are `#a3a3a3` — not ink-secondary `#636363`, not ink-tertiary `#969696`. Do not collapse without an exact spec match.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Pill fill | rgba(250,250,250,0.7) | Gap (resolve in destination) | | yes |
| Pill border color | white `#ffffff` (1px) | Gap (resolve in destination) | | yes |
| Pill shadow | 0 2px 40px rgba(0,0,0,0.1) — CSS box-shadow values; see shadow translation note below | Gap (resolve in destination) | | yes |
| Pill frost | background blur 12 | Gap (resolve in destination) | | yes |
| Thumb fill | solid ink `#0d0d0d` | Gap (resolve in destination) | | yes |
| Thumb shadow | 0 1px 6px rgba(0,0,0,0.16) — CSS box-shadow values; see shadow translation note below | Gap (resolve in destination) | | yes |
| Active label | white `#ffffff` | Gap (resolve in destination) | | yes |
| Inactive label | `#a3a3a3` | Gap (resolve in destination) | | yes |

The prototype was measured in **light scheme only**. Do not invent a dark inversion of this material; if the destination ships the control on a dark surface and no exact token match exists, escalate (see Open questions).

Frost (background blur 12) is measured material, not a web technique. If the destination platform cannot frost a surface, keep the measured fill, border, and shadow as the surface. Do not invent a different fallback.

**Shadow translation (do not copy CSS numbers into native props 1:1).** The measured shadows are CSS `box-shadow` values, and CSS blur is not the same unit as a native shadow radius: a CSS blur of *b* is a Gaussian of roughly sigma *b*/2, while the native radius ≈ the sigma itself. Copying blur 40 into a native shadow radius doubles the spread; stacking a platform elevation on top compounds it further — the result reads as a heavy grey halo the prototype does not have.

- **Visual target, pill:** a broad, barely-perceptible ambient halo — black at only 10%, offset 2px down. On a white canvas it should be just enough to separate the pill from the floor; if you can point at a distinct grey ring or blob, it is too strong. Approximate native translation: opacity 0.1, offset (0, 2), radius ≈ 20 (half the CSS blur).
- **Visual target, thumb:** a tight lift under the black capsule — black 16%, offset 1px down, radius ≈ 3. It should read as the thumb sitting a hair above the pill, not casting onto it.
- Do not *also* apply a platform elevation on top of an explicit shadow — pick one expression per surface. Where only elevation is available and it cannot paint a 40px 10% halo, prefer the dimmest level that still separates the pill; too little shadow is closer to the prototype than too much.

### Motion intent

Shared ease `EASE = cubic-bezier(0.32, 0.72, 0, 1)` unless noted. Springs given as stiffness k / damping d as written.

| Role | Prototype | Notes |
| --- | --- | --- |
| Thumb slide | shared element travels between segment seats, spring k480 d38; no fade, no resize | The one thumb; it never crossfades between positions |
| Label color swap | active ↔ inactive color crossfade 200ms, concurrent with the thumb slide | Label never waits for the thumb to land |
| Segment press | whole 34×64 seat (including the thumb inside it) scale →0.95 while pressed, 200ms ease-out, origin: center of the seat | On the segment, not the thumb alone; never an opacity dip |
| Room switch (host floor swap) | old floor: opacity→0, 0.18s EASE; new floor: opacity 0→1, 0.15s EASE; exit completes before enter | Explicit non-animation: **no page slide, no lateral swipe** between rooms |
| Floor develop (floors' shared entrance, not the pill's motion) | opacity 0→1, y +16→0, delay 0.1s + index×0.06s, 0.38s EASE | Runs after the floor swap; per-room content of this develop lives in each floor's own doc |
| Pill entrance / exit | opacity 0→1 + y −6→0, 0.3s EASE in; opacity→0 + y→−6, 0.15s out | Fires when the frame layer shows/hides the pill (e.g. entering a thread that carries its own header) |
| Corner buttons entrance / exit (context) | same grammar: opacity + y ∓6px, in 0.3s EASE, out 0.15s | |
| Non-animations | re-tapping the active segment does nothing; the thumb never fades or scales on arrival; the pill does not resize in segments mode (width reflow belongs to the out-of-scope chip morph) | |

### Content contract

- **Segments, in order:** `Todo` · `Do` · `Decide`. Todo = the projects board; Do = the assistant home (default on arrival); Decide = the open-calls room.
- Labels are single words, title-case, fixed — the control does not accept arbitrary or overflowing labels (equal 64px seats depend on short words).
- Each segment carries its room name as its accessible label and exposes selected state.
- The pill holds no badge, no count, no icon in segments mode.

---

## Do not carry

- Hash routing / prototype registration; DOM layering mechanics (`z-30` stacking contexts, `position: absolute` frame math as a technique — carry the *floats-on-the-frame-layer, floors-scroll-under* intent natively).
- **The pill → context-chip morph.** When a conversation starts, the prototype morphs this same pill (same material, width reflowing on a spring k380 d32) into a chip carrying the conversation's name. That moment is a different interaction and is out of scope here — but do not build the segmented control in a way that forecloses the pill being one persistent surface (e.g. do not make the segments the root surface; the pill is the surface, the segments are one of its faces).
- `framer-motion` `layoutId` / `AnimatePresence` and every other web library mechanic — carry only the shared-element thumb behavior and exit-then-enter floor swap they express.
- The prototype shell's 22px safe-area floor — a desktop-frame fallback, not a device value.
- The drawer handle, overflow menu internals, pencil button, ticket badge, and the chip face's inner 0.16s opacity face-swap — sibling chrome and chip-morph internals; the band geometry above is their only trace here.
- `pointer-events-none` on the band is a web recipe. Carry the fact behind it: the band does not steal the floor's taps — only the three 34×64 seats (and the corner buttons) receive touches; taps in the pill's 4px inset hit nothing.
- Measured hide cases, without destination routes: the pill exits (opacity + y −6, 0.15s) when a full-frame surface takes over (menu, receipts fan) and on screens that carry their own header (threads). Carry the grammar, not the prototype's screen list.
- The floors themselves (Todo board, Do briefing, Decide empty state) — each room's content is its own story; the Todo board already has its own carryover doc (`project-grid-5b-rn-carryover.md`).

---

## Sibling routes / confusion hazards

| Route / surface | File | Why it is not this |
| --- | --- | --- |
| `/#project-grid-5c` ("5C") | `src/components/home/ProjectGridHome.tsx` | The original trio; 5B is a 1:1 fork allowed to drift. Measure 5B only. |
| 5B board tabs (`island` chrome) | same file (`ProjectGrid5B.tsx`) | A *different* tab grammar: in-board text chips under a "Projects" pill, for shelves (Active / Conversations / Archive) — not the room segments. Do not blend. |
| Board-options chip / popover | same file | The board's own chrome (documented in `project-grid-5b-rn-carryover.md`), not the pill. Different radius (26 vs 24), different material weights. |
| Pill → context-chip morph | same file (`TrioChrome` `mode="chip"`) | Conversation-start moment — same surface, different face, out of scope. |
| 5E drawer (`chrome="menu"`) | same file | Alternative wayfinding (drawer instead of pill); shares the floor-swap grammar but has no segmented control. |

---

## Grill resolutions

Grilled by a Principal RN architect (Expo + NativeWind + THEME). Resolutions below are written into the sections above; one product question remains open (see Open questions).

- **Derived pill width corrected 200 → 202px** (3×64 + 2×4 padding + 2×1 border); height 44 confirmed. Derived, for layout checks only.
- **Unmatched colors never land in `style`/`StyleSheet`** — only unmatched *dimensions* stay literals; unmatched colors need a destination `className`/`THEME` decision after spec lookup. Building-agent guidance tightened accordingly.
- **Press feedback is on the segment, not the thumb:** the whole 34×64 seat (thumb included) compresses to 0.95, origin center — never an opacity dip. Do-not-snap wording fixed.
- **Do not grow 34×64 for a 44pt tap-target rule:** the pill's outer height is already 44px; taps in the 4px inset hit nothing by design; hit-slop into the inset is an escalate.
- **Tracking converts, never drops:** −0.01em at 13px = −0.13px on native — unit conversion, not a snap to 0.
- **Composite material rows split** (pill fill / border color / shadow / frost; thumb fill / shadow) so the destination can match each value independently.
- **Frost and frame-layer ownership are carries, not web mechanics:** blur 12 is measured material (fallback: measured fill + border + shadow, nothing invented); the portal is dropped but "floats on the frame, floors scroll under, band steals no taps" is the contract.
- **Thumb slide is a carry, `layoutId` is the dropped mechanic:** one shared thumb travelling between equal seats on spring k480 d38 — never two thumbs crossfading; no shared-element stack means translating the one thumb's x between seats.
- **Floor swap is exit-then-enter**, not a crossfade: 0.18s out completes before 0.15s in begins; the floors' staggered develop is their own grammar, recorded separately from the pill's motion.
- **`#a3a3a3` inactive labels are off the ink scale on purpose** — do-not-snap alongside 64/34 seats, radius 24, 13px labels.
- **Source-comment hazard:** `TrioChrome`'s doc comment says "white thumb"; the painted class is ink `#0d0d0d`. Believe the class, not the comment.
- **Designer correction after first destination build:** the shipped control's shadows came out visibly stronger than the prototype. Root cause: CSS blur copied 1:1 into native shadow radius (a ~2× overspread) and/or elevation stacked on an explicit shadow. The shadow translation note (unit conversion, visual targets, one-expression-per-surface) was added in response.
- **Designer correction after first destination build:** segment labels sat off-center in their seats. Root cause: the prototype's `line-height: 1` carried literally into a native line height (and platform font padding left in), so the line box — not the glyphs — got centered. The label centering note (seat centers the label, bare text node, suppress font padding, cap-height visual check) was added in response.
- **The pill is the surface, segments are a face:** building a throwaway tab bar would foreclose the (out-of-scope) chip morph — carried as a do-not-foreclose note, not implementation guidance.
- **Default room is Do (center)** — arrival state, not a web artifact. **Re-tap of the active segment is silence.** **No swipe paging** is an explicit designer non-animation, not an omission.

---

## Open questions

- **Dark scheme.** The prototype is light-only (70% near-white frost, white border, ink thumb, white active label, `#a3a3a3` inactive). If the destination ships this control on a dark surface by default: (A) keep the measured light frost on any scheme, or (B) wait for spec tokens and a designer call. Recommend **A** until a spec exists — do not invent a dark inversion.
