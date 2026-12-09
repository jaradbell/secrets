# List Results 8A — Flights (time-led ticket) — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- **What is new here is the ticket.** The pile it sits on, the airline chips above it, and the island over the list already have destination contracts (`face-up-list-preview`, `provider-chip-bar`, `context-island`). 8A was drawn on the same numbers. Build those from the contracts; this doc lists the few places the prototype differs and says which side wins.
- **The route spread is time-led.** The designer amended 8A for this hand-off: the departure and arrival **times** are the headline on each side of the route, and the **airport codes** are the caption under them. The code-led ticket (airport code large, time small) still exists elsewhere in the prototype and in the Figma source. It is not this hand-off.
- **This is a domain-shaped card, and the spec has a rule about that.** `ia.no-hardcoded-domain` (underspecified) and the `result-card` contract (`hardcodedDomainType` → forbidden) say cards resolve from backend return types through the registry, and the client names no domain. This doc defines what a flight result looks like once the registry hands it one. It does not license a client that decides "this is a flight" on its own, and it does not license a client-side table of airlines: every mark, wordmark, name, and brand colour arrives with the payload. If no flight return type exists to register the ticket against, stop and escalate — the fallback is the generic card, not this ticket.
- **The airline's colour is payload paint.** The price pill is filled with the airline's brand colour, which is provider data resolved at runtime. It is not a theme token and not a literal in a component. `surface.receipt-ticket-object` already names this case for receipts; a result ticket needs the same treatment recorded for it. Extend the spec in the same change — do not ship it as an unrecorded exception.

### Do not "fix" (closed list — the RN agent must not tidy these)

- **Time is the headline, code is the caption.** Each side of the route reads top to bottom: city, time, airport code. Do not swap them back, and do not promote the code to match the receipt ticket's stacked airport codes — that is a different object (see Confusion hazards).
- **The time is one line in two sizes on one baseline.** The clock (`8:15`) is 22 px extrabold. The meridiem (`AM`) is 12 px extrabold, 3 px after it, sitting on the same baseline — not superscript, not centred, not a separate line. It shares the clock's ink. It is the ticket's own date/duration style on purpose. Designer-confirmed.
- **The ticket's text does not scale with the system text size.** Designer-confirmed. The fixed height and the time-fit rule depend on it, and the item's detail sheet is where the same facts scale. This is a new exception to the destination's text-scaling rules — record it in the spec in the same change; do not ship it silently, and do not swap it for a 1.35 cap (at 1.35× the widest time hits the track).
- **Never shrink, truncate, ellipsize, wrap, or auto-fit the time.** Never drop the meridiem to make room. If a time is wider than its column, it runs toward the centre of the ticket into the empty air beside the track. It must never touch the track.
- **The same goes for the city and the airport code.** Each is one line at its own size. A long city name runs toward the centre into the air beside the date. The end column is where the text starts, not a box that clips it.
- **The fare line is one line.** The label never wraps and never shrinks; a longer price grows the pill leftward.
- **A time with no meridiem is still valid.** A 24-hour time (`17:45`) is the clock alone at 22 px. Nothing is reserved for a missing `AM`/`PM`.
- **The left side is left-aligned and the right side is right-aligned**, all three lines. Do not centre either column.
- **The middle column is fixed at 159 wide; the two ends share what is left.** The ends flex with the ticket's width. The middle does not.
- **The ticket is a fixed height: 196 as a card, 200 as a list row.** Its four rows (header, route, perforation, fare) are spread with equal gaps between them. The gaps are whatever is left over, not a spacing value. Do not let the ticket grow with its content.
- **Same ticket, two scales.** The list row is the card with its shell taken off — no fill, no radius, no shadow, no side padding of its own — printed straight on the canvas. Do not put cards in the list. Do not redesign the row as a table line.
- **Peeks carry no printing.** A ticket behind the front one is the blank slab alone.
- **The price pill is the only brand colour on the ticket** (plus the airline's own mark in the header). The track, plane, perforation, and inks stay neutral. Do not tint the ticket with the brand.
- **Date sits above the track, duration below it.** Both 12 px extrabold. They bracket the plane; they are not captions under the times.
- **The plane rides the middle of the track on a 30 px disc that matches the ticket's fill**, so the dashed line appears to pass behind it. The track's start is a hollow ring; its end is a filled dot. The plane does not move.
- **One airline selection, two places.** The chips in the thread and the chips over the list are the same choice. Changing either changes both.
- **The list's hairlines run edge to edge** while the rows themselves sit inside a 20 px gutter.

### Inexpressible on native (web techniques in the prototype — carry the intent, not the technique)

1. Hex / rgba literals in components — all colour goes through `className` or `THEME`, and the airline's colour through the payload.
2. A CSS `clip-path` morph. The list opens by un-clipping a full-screen surface from the View More pill's exact bounds (corner radius 22 → 0). Carry the intent: **the list grows out of the pill and folds back into it**.
3. CSS `filter: blur()` on the peeks (1.2 px, then 2.4 px). The destination's pile has no blur and does not need one. Drop it.
4. An inset `box-shadow` used as the peeks' hairline. The destination's pile already owns that hairline (`faceup.peek-separation`).
5. `backdrop-filter` on the list's island and on the two melt bands (top 40 px, bottom 164 px). Carry "rows dissolve as they leave under the sort row, and melt before they reach the dock"; use the destination's own materials.
6. SVG images for the track, the plane disc, the perforation, the heart, and the seat glyph. Their dash patterns and radii are recorded below as geometry. Redraw them; do not ship the prototype's files.
7. A stretched image for the perforation. The intent is a **1 px dashed line, 6 on / 6 off, round caps**, spanning the ticket's inner width at any width.
8. `whitespace: nowrap` on every route line. The intent is single-line text, sized to its content, that is never compressed and never clipped by the column it starts in. Do not let the platform ellipsize it.
9. Two font sizes sharing one baseline inside one line of text. This holds on iOS as written. On Android, check that the small meridiem still sits on the clock's baseline before shipping — platform font padding can lift it.

---

## Synopsis

8A is the flights answer to a list result. The user asks for flights; the assistant replies in a line of prose, names its sources as airline chips, and fronts its best fare as a ticket on a swipeable pile. The ticket is the object: airline mark, a route spread on either side of a dashed track with a plane riding it, a perforation, then cabin, seats, and the price in a pill dyed the airline's colour. In this hand-off the route spread leads with *when*, not *where*: departure and arrival times are the 22 px headline on each side, and the airport codes drop to the caption beneath. The clock is set large and AM/PM rides its baseline small, so the longest time still fits its column. Swiping pages the pile and wraps; switching airline re-deals every ticket. View More grows the full list out of its own pill: the same ticket printed flat on the canvas, one per row, split by hairlines, under the same airline chips and a sort row. Voice stays live over the list. Back folds it into the pill again.

---

## Source

| | |
| --- | --- |
| Hash route | `/#list-results-8a` |
| `id` / `tag` / `label` | `list-results-8a` / `8A` / `Flights` |
| `ambient` | `composer` |
| Named interaction | Primary `render()` moment (default): the flights result turn (prose → airline chips → ticket pile → View More) and the full list it opens. **Amended by the designer for this hand-off:** the route spread leads with times, not airport codes. |
| Design-spec | `/Users/jaradbell/NewTechCo/design-spec`, pinned `spec-manifest.version` **0.27.0** |

All measurements were taken at a 391 × 850 frame, in the system font (San Francisco), light scheme. The prototype has no dark painting of this surface.

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx`
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/FlightsView.tsx`
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/FlightTicket.tsx`
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/FlightListView.tsx`
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/flightData.ts`

---

## Principles (do not break)

1. **A list result is an object, not a table.** One ticket anatomy at two scales: a card on the pile in the thread, a flat row in the full list. The reader should recognise the row as the card they just saw.
2. **When leads, where captions.** On a search for one route on one day, every ticket has the same two airports. The times are what differ, so the times are the headline.
3. **The answer comes first, then its sources, then the object.** Prose, then airline chips, then the pile, then the way into the full list. This is the order in `ia.latest-result-in-do`.
4. **The pile is the destination's face-up stack.** Hosted, radius 32 on every layer, inset 0, untilted, wraps, never spent — `faceup.stack-geometry`, `faceup.swipe-through`, `faceup.peek-separation`, `radius.face-up-hero`, `surface.host-owns-chrome`. The ticket is the guest: it owns its own 16 px padding and paints no second surface.
5. **Chips re-source, they do not decorate.** Choosing an airline swaps whose flights every ticket below carries, in the thread and in the list — `control.provider-chips`. One source means no chips.
6. **The full list belongs to the result.** It opens from the turn's own affordance and closes back into it; it is never global chrome and never a place of its own — `ia.nav-ground-and-ingresses`, `ia.decide-scoped-in-do`. Its island names the inquiry, one line, no badge — `control.context-island`.
7. **Voice stays live over the list.** The dock sits above it — `overlay.chat-actions-above-sheets`. The list clears the dock by the dock's own occlusion height, not a guessed number — `overlay.scroll-clears-dock-not-scrim`, `space.dock-clearance`.
8. **Nothing on the ticket is a button unless it does something** — `ia.no-dead-affordances`.
9. **Brand colour is the provider's, resolved at runtime.** Everything else on the ticket is a semantic colour that follows the scheme — `color.semantic-only`, `color.scheme-required`.
10. `ia.no-hardcoded-domain` is **underspecified** and stays named: the ticket is registered against a backend return type, never chosen by client-side domain logic.

---

## Interaction paradigm

Two views of one result. The thread owns the moment until View More; the list then owns the screen under the dock until Back.

```
thread
  pile at rank 1 (the airline's lead fare)
  ├─ swipe hero left / right ......... next / previous ticket; wraps
  ├─ tap hero ........................ opens that flight's detail (destination rule; the prototype advances the pile instead)
  ├─ tap an inactive airline chip .... chip opens its name; the pile re-deals from that airline's rank 1
  ├─ tap the active airline chip ..... nothing
  └─ tap View More ................... the list grows out of the pill

list
  opens on the same airline, sort = Best match
  ├─ tap an inactive airline chip .... rows re-source in place; the thread's chips follow
  ├─ change the sort ................. rows slide to their new order
  ├─ scroll .......................... rows melt under the sort row and before the dock
  ├─ tap a row ....................... opens that flight's detail (destination rule; rows are inert in the prototype)
  └─ close ........................... the list folds into the pill; the thread shows the list's airline
```

Facts the diagram cannot hold:

- **Tap opens detail; it does not advance.** `ia.item-detail-is-sheet` and `faceup.swipe-through` are resolved rules: a tap on the front ticket or on a list row opens that item's detail sheet. 8A's tap-to-advance and inert rows are prototype shortcuts. If the registered return type has no detail to show, the ticket and the rows take no tap at all (`ia.no-dead-affordances`) and the pile's hint mentions only swiping — and that missing detail is something to escalate, not to paper over with tap-to-advance.
- **Sorting.** The destination's own sort and filter controls sit in the sort row's position. In the prototype, "Best match" and "no sort" show the same order — the airline's own ranking — and "Cheapest" orders by price, low to high. Sort is the list's own state: it starts at the default every time the list opens and is never carried back to the thread's pile.
- **Closing.** The job is "close this expansion and return to the turn." The prototype paints it as a left chevron in a 44 px target. If the destination's list surface already has its own close control, that control wins. Its name says what it does; it never names the ground as a place (`ia.nav-ground-and-ingresses`).
- **Re-dealing the pile.** Changing airline replaces the whole pile and starts it again at rank 1. The position the user had swiped to is not kept.
- **The pile shows three layers** in the prototype: the hero and two peeks, for any airline with three or more flights.
- **Voice over the list.** The dock stays where it is and stays usable. Its resting hint line stands down while the list is open and returns when the list closes.
- **Reduced motion.** The pile flattens to one plane and changes by an opacity-only crossfade. Swiping is disabled in the prototype under reduced motion; the destination's rule keeps swipe-to-page under reduced motion and wins.

### Counts and empty

The prototype always has three airlines with four flights each. These cases come from the destination's contracts, not from 8A:

- **One flight for the active airline:** the ticket alone. No peeks, no swipe, pile box height 196 (`faceup.stack-geometry`). Two flights: the hero and one peek.
- **One airline with results:** no chip bar (`control.provider-chips`). The ticket's own header still shows whose offer it is.
- **No flights:** not designed. The prototype would break. Use the destination's existing empty state for a list result; do not draw an empty ticket.
- **Loading:** not designed. The destination's pile has its own skeleton. The ticket has no loading painting of its own and must not invent one.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. **Spec token** is a `tokens.json` path when the value matches, else `Gap (resolve in destination)`. **RN expression** is NativeWind `className`, a bound `THEME` key (color props), or `StyleSheet` (layout) — empty when Spec token is Gap. Do not invent token ids. Do not paste hex into RN. Do not snap distinctive sizes onto a nearby token. Do not put color in `style`.

### Geometry and spacing

**The ticket (card on the pile)**

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Ticket width | Full content width: 359 at a 391 frame (16 px thread gutters) | Host-owned | | The pile's host sets the width. Destination reference width is `number.faceUp.referenceWidth` (353). See "How the time fits" below. |
| Ticket height | 196, fixed | Gap (resolve in destination) | | Literal. Does not grow with content or text size. |
| Corner radius | 32 | `dimension.radius.faceUpHero` | `StyleSheet` | Hosted: the ticket adopts the host's radius, it does not choose one (`radius.face-up-hero`). |
| Padding | 16 on all four sides → inner box 327 × 164 | Gap (resolve in destination) | | The guest's own padding. Host inset is 0. |
| Row order | Header · route spread · perforation · fare line | — | | |
| Row heights | Header 14.4 · route 76 · perforation 1 · fare 24 | Gap (resolve in destination) | | Header and route heights come from their content; perforation and fare are fixed. |
| Gaps between rows | Three equal gaps, 16.2 each at these heights | Gap (resolve in destination) | | Not a spacing value: (164 − sum of row heights) ÷ 3. Distribute; do not hard-code 16. |
| Header | Airline mark left, heart right, vertically centred | — | | |
| Airline wordmark | 13 tall, width follows the art (Southwest 84.9 wide) | Gap (resolve in destination) | | |
| Airline with no wordmark | 15 px mark + 6 px gap + the airline's name as text | Gap (resolve in destination) | | See Typography. |
| Heart | Displayed 15 wide × about 14.4 tall | Gap (resolve in destination) | | Art only in the prototype. Built only if saving exists — see Grill resolutions. |
| Route spread | Three columns, vertically centred against each other: end · middle · end | — | | |
| Middle column width | 159, fixed, never shrinks | Gap (resolve in destination) | | Literal. |
| End column width | Each end takes half of what is left: 84 at 327 inner | Gap (resolve in destination) | | Flexes with ticket width. |
| End column stack | City · time · code, 5 px apart. Heights 18 / 26.4 / 18 → 72.4 | Gap (resolve in destination) | | Left end left-aligned, right end right-aligned. |
| Middle column stack | Date · track · duration, 5 px apart, centred. Heights 18 / 30 / 18 → 76 | Gap (resolve in destination) | | |
| Track box | 113 × 30, centred in the 159 column (23 px of air each side) | Gap (resolve in destination) | | |
| Track line | 113 × 8, 10 px down from the top of the track box | Gap (resolve in destination) | | So the line's centre is the box's centre minus 1. |
| Track start | Hollow ring: radius 3.5, 1 px stroke, centred 4 px in from the left | Gap (resolve in destination) | | |
| Track dashes | From 17 to 96 across the 113 width; 1 px stroke, 4 on / 4 off, round caps | Gap (resolve in destination) | | |
| Track end | Filled dot: radius 4, centred 4 px in from the right | Gap (resolve in destination) | | |
| Plane disc | 30 × 30 circle, 41 px from the track box's left edge, flush to its top | Gap (resolve in destination) | | Sits over the dashes. |
| Plane glyph | About 15 wide inside the disc, nose pointing right | Gap (resolve in destination) | | Solid aeroplane silhouette. |
| Perforation | 1 px tall, full inner width; dashes 6 on / 6 off, round caps | Gap (resolve in destination) | | Not the `separator` primitive — it is the ticket's tear line. |
| Fare line | Seat glyph + label left, price pill right, vertically centred | — | | |
| Seat glyph | 14 × 14, 5 px before the label | Gap (resolve in destination) | | A person silhouette. `dimension.size.iconDefault` is also 14 but is the icon primitive's default, not this glyph's size — do not bind it for the number alone. |
| Price pill | 24 tall, minimum width 53, 8 px horizontal padding | Gap (resolve in destination) | | Grows with a longer price: `$360` 53, `$1,248` 56.5, `$12,480` 64.6. |
| Price pill radius | Fully round | `dimension.radius.full` | `StyleSheet` | Also the View More pill and the sort chips. |
| Fare line fit | Label 164.8 + pill 53 in 327: 109 of clear space between them | — | | Measured. The longest label tried ("Premium Economy · 2 seats") is 181.2. |

**How the time fits** (this is the part the swap changed)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Clock → meridiem gap | 3 | Gap (resolve in destination) | | Literal. |
| Hero line height | 26.4 (22 × 1.2) | Gap (resolve in destination) | | Unchanged from the code-led ticket, so the route spread is the same height either way. |
| Widest time in the seed data | 81.5 in an 84 column | — | | Measured on every seeded ticket, all three airlines, pile and list. |
| Widest time a 12-hour clock can print | 82.3 in an 84 column | — | | Measured across `10:00 AM`, `12:00 PM`, `10:08 AM`, `12:28 PM`, `10:40 PM`, `11:11 AM`. |
| Clear space, widest time to the track | 24.7 (1.7 left in the column + the 23 px of air beside the track) | — | | Derived: column − time + 23. |
| At the destination's 353 reference width | End column becomes 81. The widest time (82.3) runs 1.3 past it, into the middle column's 23 px of side air. Clear space to the track about 21.7 | — | | Derived from the measurements above, not measured. |
| At a 343-wide ticket (375 pt screen, 16 px gutters) | End column becomes 76. Widest time runs 6.3 past it. Clear space to the track about 16.7 | — | | Derived. Still clear. |
| In the list row (351 wide, no side padding) | End column is 96 | — | | The list always has room. |
| City line | "San Diego" 56.4, "San Francisco" 78 in the 84 column. Longer names tried: "Fort Lauderdale" 87.8, "Washington, D.C." 95.2 | — | | Measured. A city that overruns its column runs toward the centre on the date's line. |
| Date line | "Fri May 24th" is 74 wide, centred in 159: 42.5 of air each side | — | | Measured. So "Washington, D.C." in a 76 column still clears the date by about 23. A much longer date string is not designed — escalate rather than shrink. |
| Airport code | 24.9 wide | — | | Measured (`SDG`). Never a fit problem. |

The rule that survives every width: **the time is never compressed and never touches the track.** The end column is a starting position, not a box the time must stay inside.

Three limits on that rule, so nobody is surprised:

- **Every width above was measured in San Francisco.** Another system typeface will set the clock wider or narrower. Measure the widest 12-hour time at 22 / 800 in the destination's Android typeface before trusting the clearances.
- **The arithmetic assumes no text scaling.** At 1.35× the widest time is about 111 wide. In an 81 column that is 30 of overrun into 23 of air: it hits the track. This is why the ticket's text is locked (see Do not "fix").
- **Right-to-left is not designed.** Origin is on the left and the plane flies left to right. Follow the destination's own direction rules; do not invent a mirrored ticket here.

**The pile**

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Peek offsets | Depth 1: 20 down · depth 2: 36 down | `dimension.space.faceUpPeek1Y`, `dimension.space.faceUpPeek2Y` | `StyleSheet` | |
| Deepest layer | Depth 2 (hero + two peeks) | `number.faceUp.stackDepth` is **3** (offset `dimension.space.faceUpPeek3Y`, 48) | | **Destination wins.** The prototype stops one layer short. |
| Peek scale | 1 − depth × 0.045, about the layer's centre (0.955, 0.91) | `number.faceUp.peekScaleStep` | `StyleSheet` | |
| Peek opacity | 1 − depth × 0.06 (0.94, 0.88) | `number.faceUp.peekOpacityStep` | `StyleSheet` | |
| Pile box height | Hero height + the deepest visible offset: 196 + 36 = 232 | Per `faceup.stack-geometry` | | "Stack bottom padding = the deepest visible offset." With depth 3 it is 196 + 48. |
| What shows under the hero | 15.6 of the first peek, then 11.6 more of the second (27.2 total) | — | | Derived from offset and scale; here so you can check your build against the screenshot. |
| Tilt | None, ever | `face-up-list-preview.layout.swipe.rotateDeg` = 0 | | |

**The turn (thread)** — host layout. Recorded so the rhythm is known; the thread itself is the destination's.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Assistant turn stack | Prose · chips · pile · View More, 14 px apart | Gap (resolve in destination) | | |
| Extra air above the pile | +4 (18 from chips to hero) | Gap (resolve in destination) | | |
| Pile → View More | 14 below the pile box (so 50 below the hero's bottom edge) | Gap (resolve in destination) | | |
| View More pill | Hugs its copy: 108.2 × 38. Padding 16 horizontal, 10 vertical. Label → chevron gap 6. Fully round. Centred | Gap (resolve in destination) | | 38 tall is under `dimension.size.minHitTarget` (44). Keep the 38 painting; make the pressable area at least 44 tall (`space.min-hit-target`, underspecified). |
| View More chevron | 11 × 11, 2.5 stroke, round caps, pointing right | Gap (resolve in destination) | | |

**Airline chips** — the destination's `provider-chip-bar`. Measured values match the contract.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Chip height | 42 (32 disc + 4 padding + 1 border, top and bottom) | `dimension.size.providerChipH` | `StyleSheet` | |
| Inactive chip | 42 × 42 circle, mark only | `provider-chip-bar.layout.inactive` | | |
| Logo disc / art | 32 / 18, art contained | `dimension.size.providerLogo` / `provider-chip-bar.layout.logoArt` | `StyleSheet` | |
| Gap between chips | 8 | `dimension.space.providerChipGap` | `StyleSheet` | |
| Active label capsule | 32 tall, 12 px horizontal padding, 4 px after the disc. "Southwest" chip measures 132.8 wide | Per `provider-chip-bar` | | Width hugs the name. |
| Alignment | Left-aligned with the prose and the pile | — | | |

**The list**

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Surface | Covers the whole screen under the dock | — | | |
| Header top inset | Safe-area top + 10 | Gap (resolve in destination) | | Same as the list painting in the context-island hand-off. |
| Header side inset | 16 | Gap (resolve in destination) | | |
| Close control | 44 × 44, left; 20 px left chevron inside | `dimension.size.minHitTarget` | `StyleSheet` | The prototype's painting of "close this expansion". See Interaction paradigm. |
| Island | Centred between the close control and an empty matching column. Hugs its copy: measures 116.9 × 40 for "Flights to SFO". Padding 16 horizontal, 10 vertical. Radius 24 | `context-island` (list painting, badge-less) | | Build from the contract. Write no width and no height — 40 is what the padding and one line of type add up to. |
| Header → chips | 16 | Gap (resolve in destination) | | |
| Content gutter (chips, sort row, rows) | 20 | Gap (resolve in destination) | | Not the thread's 16. |
| Chips → sort row | 12 | Gap (resolve in destination) | | |
| Sort row | 40 tall; scrolls sideways and bleeds through both gutters; 8 px between items | Gap (resolve in destination) | | The destination's own sort and filter controls go here. These three rows record what 8A drew so the position and rhythm are known; they are not a second control set to build. |
| Filter disc | 40 × 40 circle, 15 px glyph (two sliders) | Gap (resolve in destination) | | Inert in the prototype. Not built as drawn. |
| Sort / filter chip | 40 tall, 16 px horizontal padding, fully round, hugs its label ("Best match" 100.3 wide) | Gap (resolve in destination) | | |
| Sort row → first row | 8 | Gap (resolve in destination) | | Top padding of the scrolling area. |
| List row | 351 wide (20 px gutters) × 200 tall. 16 px top and bottom padding, none at the sides → inner 351 × 168 | Gap (resolve in destination) | | Same four rows, same equal-gap rule (17.5 each here). |
| Row hairline | 1 px, full screen width, between rows only (none after the last) | `separator.layout.height` (1) | `StyleSheet` | Colour: see Color. |
| Row pitch | 201 (200 + hairline) | — | | |
| Bottom clearance | Safe-area bottom + 160 | `space.dock-clearance` | | **Destination wins.** Use the dock's occlusion height, not 160. |
| Top melt band | 40 tall, over the top of the scrolling area | Gap (resolve in destination) | | |
| Bottom melt band | 164 tall, over the bottom of the surface | Gap (resolve in destination) | | Under the dock. Its job is to cover the dock's occlusion; if the destination's occlusion height differs, the band follows it rather than staying 164. |
| List row press | None in the prototype | `number.opacity.pressScale` over `duration.pressScale` | `className` | Only when rows open detail: the destination's list press, 0.97 over 120 ms and back (`control.pressed-feedback`). |

### Typography

All text is the system font. Tracking is given in px.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| **Time — clock** (headline) | 22 / 800 / line 26.4 / tracking −0.44 | Gap (resolve in destination); weight `fontWeight.extrabold` | | 22 has no token. Literal. |
| **Time — meridiem** | 12 / 800 / tracking −0.24, same baseline as the clock, same ink | Gap (resolve in destination); weight `fontWeight.extrabold` | | Same style as date / duration. |
| City (caption above) | 12 / 500 / line 18 / tracking −0.24 | `dimension.type.xs`, `fontWeight.medium` | `StyleSheet` | Tracking is a literal. |
| **Airport code** (caption below) | 12 / 500 / line 18 / tracking −0.24 — identical to the city line | `dimension.type.xs`, `fontWeight.medium` | `StyleSheet` | Uppercase as given by the data. |
| Date, duration | 12 / 800 / line 18 / tracking −0.24 | `dimension.type.xs`, `fontWeight.extrabold` | `StyleSheet` | |
| Fare label | 12 / 600 / tracking −0.24 | `dimension.type.xs`, `fontWeight.semibold` | `StyleSheet` | |
| Price | 12 / 500 / tracking +0.12 | `dimension.type.xs`, `fontWeight.medium` | `StyleSheet` | |
| Airline name (no-wordmark fallback) | 13 / 700 / line = size / tracking −0.13 | Gap (resolve in destination) | | No 13 and no 700 in the spec. |
| Chip label | 12 / 500 / tracking +0.2, does not scale | `provider-chip-bar.layout.activeLabel` | | Scaling lock per `control.provider-chips`. |
| View More | 12 / 500 | `dimension.type.xs`, `fontWeight.medium` | `StyleSheet` | |
| Sort / filter chip | 13 / 500 | Gap (resolve in destination) | | No 13 in the spec. |
| Island title | 12 / 500 / tracking +0.12, one line | `context-island.layout.title` | | |
| Assistant prose | 14 / line 22.75; the opening clause 600 | **Not carried** | | The destination's reading text is 16 (`type.body-16`). Use the thread's own body style; keep the opening clause semibold. |

Text scaling: none on the ticket, by decision. Every size in the ticket rows above is fixed regardless of the system text size. The assistant prose, the island, and the detail sheet follow the destination's own scaling rules.

### Color and material

No ticket colour is a designed brand of its own except the airline's. The neutrals are the Figma kit's and miss the destination's semantic greys by a few points. `color.semantic-only` forbids carrying them as literals, so they are **bound by role** (settled in the grill). The visible difference from the prototype: inks a touch darker and more neutral, the track and perforation a touch lighter, the list's row hairline a touch darker. In return the ticket follows the scheme. The prototype has no dark stops.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Slab fill (hero and peeks) | `#FFFFFF` | `color.surface.raised` | `bg-card`, **painted by the pile's host** | Named by `faceup.peek-separation`. The ticket is the guest and paints no fill of its own (`surface.host-owns-chrome`). |
| Plane disc fill | `#FFFFFF` — the ticket's fill | `color.surface.raised` on the pile; `color.surface.canvas` in the list | `bg-card` / `bg-background` | The disc must match whatever is behind the ticket's printing. In the prototype's list it is white on a `#FCFCFC` canvas — a one-step miss nobody designed. Match the surface. |
| Plane glyph | `#000000` | `color.content.primary` — by role | The bound `THEME` foreground key (a JS colour prop) | Hex differs (`#0A0A0A`). |
| Headline ink (time, date, duration, fare label) | `#1A1C1E` | `color.content.primary` — by role | `text-foreground` | Hex differs (`#0A0A0A`). |
| Caption ink (city, airport code) | `#6C7278` | `color.content.secondary` — by role | `text-muted-foreground` | Hex differs (`#737373`): neutral, where the prototype's grey is slightly cool. |
| Track, perforation | `#D9D9D9` | `color.border.default` — by role | `border-border`, or the bound `THEME` border key where the line is drawn with a colour prop | Hex differs (`#E5E5E5`): lighter. |
| Heart | Fill `#F5F5F5`, stroke `#D8D8D8` about 1.6 wide at display size | Gap (resolve in destination) | | `#F5F5F5` equals `color.surface.muted` by number; the role (an unset save mark) is not a surface. Do not bind for the number. Only relevant if the heart is built. |
| Seat glyph | `#4365DE` | **Designer decision:** `color.content.secondary` | The bound `THEME` muted-foreground key (a JS colour prop) | The prototype's blue is a Figma-kit leftover and is not carried. Neutral, so the price pill stays the only colour on the ticket. Not the airline's colour, not an accent. |
| Price pill fill | The airline's brand colour: Delta `#C01933`, Southwest `#304CB2`, United `#0033A0` | Payload paint — no token | | Provider data, resolved at runtime. Never a theme token, never a literal. Does not change with the scheme. |
| Price text | `#FFFFFF` | Payload paint — the contrast ink **for that fill** | | White suits these three. A light brand colour needs a dark ink; resolve the pair with the brand, as the receipt ticket does. Do not bind `color.action.destructiveLabel`, `color.action.primaryForeground`, or any other white for the number. |
| Airline name fallback text | The airline's brand colour | Payload paint — no token | | A different contrast pair from the pill: brand ink **on the slab**, and the slab changes with the scheme. United's `#0033A0` on the dark slab (`#212121`) will not read. **Designer decision:** use the brand colour only where it is readable against the slab in the active scheme; otherwise set the name in `color.content.primary` (`text-foreground`) and let the mark and the price pill carry the brand. Whether a brand colour is readable is decided with the payload's contrast data, not by a list of airlines. |
| Hero shadow | 0 / 11 / 20, black 10 % | **Destination wins:** `faceup.peek-separation` — 0 / 18 / 44 of `color.shadow.input` on layers carrying copy | `style` + `Platform.select` | Same colour and opacity; the prototype's offset and blur are not carried. **Do not bind `shadow.elevated`** (0 / 11 / 10): it looks like the prototype's shadow and `faceup.peek-separation` rules it out on any face-up layer. |
| Peek shadow + hairline | 0 / 6 / 20 black 6 %, plus a 1 px inset line black 5 % | **Destination wins:** 0 / 6 / 24 of `color.shadow.input`; hairline `color.border.default` at 60 % (light) / foreground at 15 % (dark) | | |
| Peek blur | 1.2 px, 2.4 px | **Not carried** | | Web technique; not in the destination's pile. |
| Chip shell | Black 4 % fill, 1 px white 20 % border | Per `provider-chip-bar` | | Build from the contract. |
| Chip logo disc | White fill, 1 px white border | Per `provider-chip-bar` | | |
| Chip active label | White 80 % capsule, ink `#0D0D0D` | Per `provider-chip-bar` | | |
| View More fill | Black 5 % | Gap (resolve in destination) | | `color.home.menuRowActive` is the same number and a different role. Do not bind it. |
| View More label | `#0D0D0D` | Gap (resolve in destination) | | Role: primary content. |
| View More chevron | `#9A9A9A` | Gap (resolve in destination) | | `color.board.chevron` is the same hex and is scoped to the Board. A JS colour prop when resolved. |
| List canvas | `#FCFCFC` | `color.surface.canvas` | `bg-background` | |
| Row hairline | `#F5F5F5` | **Destination wins:** `color.border.default` | `border-border` | `feedback.separator-hairline` is a resolved rule: separators are 1 px `color.border.default` (`#E5E5E5`), never a muted fill. The prototype's line is lighter; it is not carried. |
| Sort chip, active | Fill `#0D0D0D`, label white | Gap (resolve in destination) | | Role matches `color.action.primary` / `primaryForeground` (`#171717` / `#FAFAFA`); hex is one step off. |
| Sort chip, inactive; filter disc | Fill black 5 %, label and glyph `#0D0D0D` | Gap (resolve in destination) | | |
| Island | 70 % near-white over a 12 px blur, 1 px white hairline, 0 / 2 / 40 black 10 % shadow; title `#171717` | `color.navIsland.fill`, `color.navIsland.border`, `color.navIsland.shadow`, `color.contextIsland.title` | Per `context-island` | |
| Top melt | Canvas at 90 % fading to clear by 70 % of the band, over a progressive blur | Gap (resolve in destination) | | Tint is the canvas colour. |
| Bottom melt | Canvas at 70 % → 25 % at 45 % → clear at 80 %, bottom up, over a progressive blur | Gap (resolve in destination) | | |

### Motion intent

Record duration, delay, from/to, transform origin, easing character or measured curve, spring stiffness/damping as written in the prototype, and **what must not animate**. Do not name animation libraries or RN APIs.

| Role | Prototype | Notes |
| --- | --- | --- |
| Swipe the hero | Follows the finger horizontally at half its travel; springs home on release | `number.faceUp.dragElastic` 0.5. Horizontal only. No tilt. |
| Commit | 40 px of travel or 380 px/s, either direction | `number.faceUp.commitDistance`, `number.faceUp.commitVelocity`. Left = next, right = previous. Wraps. |
| Restack | Every layer retargets its offset, scale, and opacity on one spring: stiffness 300, damping 28 | `number.spring.restack`. Damping ratio 0.81 — clears `motion.no-overshoot`. |
| Card leaving the front | **Prototype:** vanishes at once; the layer arriving at the back drops in from 40 px above, fading up | **Destination wins.** `faceup.stack-geometry` / `faceup.swipe-through`: the departing card sinks through the deepest peek (offset 56, opacity 0). Do not carry the drop-in from above. |
| Peek printing | Fades to 0 over 300 ms as a ticket leaves the front; fades back as it arrives | Destination: copy opacity follows depth and reaches 0 by depth 0.6. Destination wins; the intent is the same. |
| Pile first appears / re-deals on airline change | Each visible layer comes from 40 px above its place, opacity 0 → its resting value, on the restack spring. No stagger | The re-deal is a replacement, not a restack: no card travels between airlines. |
| Airline chip | The shell's width springs: stiffness 380, damping 32. The label fades in; it is removed with no fade | `provider-chip-bar.layout.shellSpring`, `labelMotionMs` (enter 200, exit 0). No press scale, no press dim. |
| Prose on airline change | Changes instantly | See Do not carry. |
| View More press | Scales to 0.97 over 200 ms, ease-out; returns the same way | `number.opacity.pressScale` is 0.97 by number; its paired duration is `duration.pressScale` (120), scoped to Decide list presses. Gap — do not bind for the number. |
| List opens | The surface is revealed from the View More pill's exact bounds, corners 22 → 0, over 500 ms on (0.32, 0.72, 0, 1). Opacity stays 1 throughout | Carry the measured curve and duration as literals. The curve equals `cubicBezier.easeDrawer` by number, but `motion.easing-roles` scopes that token to sheets — do not bind it, and do not swap in `easeInOut` because the role table says "morph". 500 equals `duration.projectOpenReveal` by number; wrong role, do not bind. Record this morph in the spec in the same change. |
| List rows arrive | Each row: opacity 0 → 1 and 16 px up to rest, 350 ms on the same curve, delayed 80 ms + 50 ms per row | They arrive while the surface is still opening. Also plays for rows that arrive on an airline change. |
| List closes | The surface shrinks back to the pill's bounds over 400 ms on (0.4, 0, 0.2, 1); it fades out over the last 140 ms (starting at 260 ms) | The pill is where it was; the thread has not moved. Neither the curve nor 400 is a spec value for this role — literals. |
| Rows on airline change | Old rows are replaced at once; new rows play the arrival above | No exit motion. |
| Rows on sort change | Rows slide to their new positions: stiffness 340, damping 36. No fade | Damping ratio 0.98. |
| Sort chip toggle | Fill and label colour change over 200 ms, ease-out; press scales to 0.97 | Prototype record only — the destination's sort controls keep their own feedback. |
| Close press | Scales to 0.90 over 200 ms, ease-out | Literal. No 0.90 in the spec. |
| Tap on the hero or a row | — (not in the prototype) | The destination's own: detail opens as a sheet; a list row presses to 0.97 over 120 ms and back. |
| Reduced motion | Pile: no offset, no scale; layers appear by opacity over 250 ms | `duration.faceUpReducedEnter`. `motion.reduced-opacity-only` governs the rest: the list open/close and row arrival become opacity-only. The prototype does not implement that for the list; the destination rule wins. |
| **Must not animate** | The ticket's contents when it is the hero (no counting prices, no travelling plane). The pile's height. The thread, while the list opens over it. The dock. | |

### Content contract

**The ticket's slots.** Jobs first; the flight values are what fill them in 8A.

| Slot | Job | 8A value |
| --- | --- | --- |
| Provider mark | Whose offer this is | Airline wordmark, or mark + name when no wordmark exists |
| Save mark | Keep this one | Heart. Not wired in the prototype; present only if the destination can save an item |
| Origin label | Where it starts, in words | `San Diego` |
| **Origin headline** | **When it starts** | **`8:15` + `AM`** |
| **Origin caption** | **Where it starts, as a code** | **`SAN`-style airport code** |
| Destination label / headline / caption | The same three, for the far end | `San Francisco` / `10:30` + `AM` / `SFO` |
| Above the track | The day | `Fri May 24th` |
| Below the track | How long | `2h 15m` |
| Fare label | What you get and for how many | `{cabin} · {seats} seats` — an en-space either side of the middle dot |
| Price | What it costs | `$360` — whole dollars in the prototype |
| Brand colour | The provider's colour, with a readable ink on it | Payload |

**Time format.** The data gives each time as one string, `h:mm AM` / `h:mm PM`: no leading zero on the hour, a single space, capitals. The ticket splits it at the space into clock and meridiem. A string with no space is treated as clock only. Whoever supplies the time decides 12- or 24-hour; the ticket does not convert.

**Copy.**

- User turn (demo): "Find flights to San Francisco for Friday".
- Assistant prose shape: **"{Airline}'s {departs} nonstop"** is the best fit — lands at {to code} by {arrives}, ${price} for {seats} seats. Book it, or see more departures? The bold opening names the lead fare; the sentence ends on the two things the user can do next.
- Affordance: `View More`.
- Island on the list: `Flights to SFO` — the inquiry, as given.
- Sort chips: `Best match`, `Cheapest`. Filter chips (inert): `Nonstop`, `Time`, `Bags`.

**Data shape the chrome expects.** A set of providers, each with: a name, a round mark, an optional wordmark, a brand colour, and its own ranked list of offers. Each offer: an id, the two cities, the two codes, the two times, a date line, a duration line, a cabin, a seat count, a price. The first offer in a provider's list is its lead fare and the pile's rank 1.

**Accessibility.** This is the destination's contracts restated for this card. It is not what the prototype does — the prototype exposes the pile as a generic carousel group and is not a model here.

- The hero is one element: role button, a name that reads the ticket in order and its place in the pile ("Southwest, San Diego 8:15 AM to San Francisco 10:30 AM, Friday May 24th, 2 hours 15 minutes, Economic Class, 2 seats, 360 dollars, 1 of 4"), and a hint that swiping moves through the stack and a tap opens details — `face-up-list-preview`, `a11y.labelled-pressable`. The hint must match what a tap really does: if there is no detail, the hint mentions only swiping. Read the time as a time; do not read the clock and the meridiem as two items.
- A list row that opens detail is one button with the same name, without the position.
- Chips: role tab, the provider's name, selected state.
- The list's island: in 8A it is a static label. `control.context-island` has two cases — a static, badge-less label on a full-list surface, and a badge-less island that stays tappable on the destination's Decide surface. Which one applies depends on how the destination presents this list; follow the rule for that surface. Either way: no badge, one line, the inquiry's name.
- The close control is a button named for what it does.
- Peeks are hidden from assistive technology.

---

## Do not carry

- Web-only mechanics: hash routing, portalling the header and list into the device frame, measuring the pill with DOM rects, `clip-path`, CSS `filter`, `backdrop-filter`.
- Library and stack choices from the web prototype.
- **The code-led route spread** (airport code at 22 px, time as the caption). It is the ticket's default in the prototype and what 2E / 2F / 2H still show. 8A opts into the time-led spread; that is the one to build.
- **Seed data.** `SDG` is not San Diego's airport code, "Economic Class" is not a cabin name, and "Fri May 24th" is a fixed string. Demo copy only.
- **The assistant's prose rewriting itself when the airline changes.** In the prototype the sentence is assembled from the active airline's lead fare, so it changes with the chip. The assistant's answer is the server's; a chip does not re-author it.
- **Tap-to-advance on the hero, and inert list rows.** A tap opens detail.
- **The pile's exit and entrance choreography** (vanish, drop in from above), its shadows, its two-peek depth, and its blur — the destination's face-up contract owns all four.
- **Disabling swipe under reduced motion.**
- **The inert controls as shipped:** the heart, the filter disc, and the `Nonstop` / `Time` / `Bags` chips do nothing in the prototype. Under `ia.no-dead-affordances` a control that answers a tap with nothing is not built.
- **A second sort row.** The destination's own sort and filter controls take the position; the prototype's two sort chips and their toggle-off behaviour are not rebuilt beside them.
- **The ticket's Figma greys and the list's lighter hairline.** Bound by role instead (see Color and material).
- **The 160 px bottom padding** in the list. Use the dock's occlusion.
- **The thread's own chrome:** the user bubble, its timestamp, the conversation header and its island. Host surfaces with their own contracts.
- **The dock, the orb, and the hint line.** 8A only asks that the hint stand down while the list is open.
- **The other things that share these files:** the booking flow, the flight-detail drill-in, the celebration glow colours on each airline.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#transaction-2e`, `-2f`, `-2h` | `FlightBookingView.tsx` | Same ticket, pile, chips, and list — but **code-led**, and there the hero and the list rows are doorways into one flight and on to booking. 8A stops at the result: a tap opens the item's detail by the destination's own rule, and booking is not part of this hand-off. |
| `/#list-results-8b` (Places) | `PlaceCardStack` and friends | The same pile grammar with a different card body. 8A's pile was copied from it; neither is the source of truth — the destination's face-up contract is. |
| `/#list-results-8c` (Sports), `-8d` (Stays) | Their own views | Same turn shape (prose, chips, object, View More, list), different objects and list bodies. |
| Receipt ticket — `/#receipt-objects-4e`, `surface.receipt-ticket-object` | Receipt objects | A **receipt** for a booked flight: a brand-coloured squircle with real cut-outs, hero = stacked airport codes at 58, designed at width 351, no press states. 8A's ticket is a **search result**: a neutral slab on a pile, hero = times at 22. Do not merge them, and do not borrow the receipt's code-led hero. |
| Context island hand-off | `docs/context-island-rn-carryover.md` | Already covers the thread island and the list island's painting. 8A only places the list island. |
| Provider chips hand-off | `docs/provider-chips-filter-banner-rn-carryover.md` | Already covers the chip bar. 8A's airline chips are that bar pointed at airlines. |
| The Figma ticket (node 2331:82360) and list row (2331:83404) | Figma | Code-led. This doc supersedes the Figma for the route spread's hierarchy. |

---

## Grill resolutions

Settled by the architect grill and written into the sections above.

- **Hierarchy (kept):** time is the headline, airport code the caption, on both sides, in the pile and in the list. The receipt ticket's code-led hero and the Figma's code-led spread are named hazards, not sources.
- **Overflow, not fit (kept, widened):** the time, the city, and the code are single lines sized to their content. The end column is where they start. They may run toward the centre; they are never clipped, shrunk, or ellipsized. The fare line is one line and the pill grows.
- **Tap (settled — destination wins):** a tap on the front ticket or a list row opens that item's detail (`ia.item-detail-is-sheet`, `faceup.swipe-through`). Tap-to-advance and inert rows are prototype shortcuts and are not built. With no detail to open, there is no tap and the hint says only "swipe"; that case is escalated.
- **Pile (settled — destination wins on six points):** depth 3, shadows 0 / 18 / 44 and 0 / 6 / 24 of `color.shadow.input`, the departing card sinking through the deepest peek, copy fading with depth, no blur, swipe still paging under reduced motion. None of the six is a flights decision; the prototype's pile was borrowed from the Places prototype. `shadow.elevated` is a look-alike and is not bound.
- **Host and guest (corrected):** the slab fill (`color.surface.raised`) is painted by the pile's host. The ticket paints no fill, no radius of its own choosing, and no shadow.
- **Neutrals (settled — bound by role):** headline ink → `color.content.primary`; caption ink → `color.content.secondary`; track and perforation → `color.border.default`; plane glyph → `color.content.primary`. Hexes differ from the prototype by a few points; `color.semantic-only` leaves no other route short of new tokens, and these greys were never a designed distinction.
- **Row hairline (settled — destination wins):** `color.border.default`, per `feedback.separator-hairline`. The prototype's lighter `#F5F5F5` is not carried.
- **Seat glyph (designer-settled):** secondary content ink. The grill refused to bind the blue to primary ink on its own; the designer chose the neutral.
- **Brand colour (settled as payload paint, in two pairs):** the pill's fill with its own contrast ink, and the fallback airline name against the slab. Both are provider data. The name uses the brand colour only where it is readable against the slab, and falls back to primary content ink otherwise (designer-settled). The spec records result-ticket payload paint in the same change.
- **Domain rule (settled):** describing what a registered flight result looks like does not break `ia.no-hardcoded-domain`. A client that picks the ticket by domain name, or keeps its own airline table, does. No return type to register against means stop and escalate.
- **Heart (settled):** built only if the destination can save an item; otherwise omitted, and nothing takes its place (`ia.no-dead-affordances`).
- **Sort row (settled):** the destination's own sort and filter controls take the position. The inert filter disc and the `Nonstop` / `Time` / `Bags` chips are not built. The prototype's 40 px chips are a record of rhythm, not a second control set.
- **List surface (settled):** it is the result's expansion, opened from the turn and closed back into it, with no backdrop and no map (flights have no place to plot). The doc names no destination route. Flat rows, 20 px gutter, edge-to-edge hairlines, and the two melt bands are 8A's and are kept. Rows are never the `card` primitive.
- **Island (corrected):** static in 8A. The destination rule has a tappable, badge-less case on its Decide surface; the building agent follows the rule for the surface it lands on. No written width or height.
- **Close control (corrected):** described by its job. The prototype's left chevron is one painting of it.
- **List morph timing and curve (settled as literals):** 500 ms on (0.32, 0.72, 0, 1) open; 400 ms on (0.4, 0, 0.2, 1) with a late 140 ms fade to close. Not bound to `cubicBezier.easeDrawer` or `duration.projectOpenReveal` (number matches, wrong roles), and not swapped for `easeInOut`. The spec records the morph in the same change.
- **View More press (settled as Gap):** 0.97 over 200 ms. `number.opacity.pressScale` matches the scale only; its 120 ms pairing belongs to list presses.
- **Springs (checked):** restack 300 / 28 (ratio 0.81), chip shell 380 / 32 (0.82), row re-order 340 / 36 (0.98). All clear `motion.no-overshoot`. Only the first two have spec homes.
- **Assistant prose (settled — destination wins):** 16 px body per `type.body-16`; the opening clause stays semibold. The prose does not rewrite itself on an airline change.
- **Bottom clearance and melt (settled — destination wins):** the dock's occlusion height, not 160; the bottom melt band covers that occlusion.
- **Counts (added):** one flight, one airline, no flights, and loading are covered under Counts and empty.
- **Plane (grill claim rejected):** the grill read the plane as rotated 43°. It is not — the 43° is a clip box in the source art. The plane sits level with its nose to the right, as recorded.
- **Text scaling (designer-settled):** the ticket's text is locked. The grill was right that neither `a11y.dynamic-type-cap` nor `control.provider-chips` permits this by analogy, and that the 1.35 cap breaks the time-fit rule — so the lock is a new, recorded exception, with the detail sheet as the place the same facts scale.
- **Small AM/PM (designer-settled):** clock at 22, meridiem at 12 on the same baseline. A smaller whole time and a narrower middle column were offered and declined.
