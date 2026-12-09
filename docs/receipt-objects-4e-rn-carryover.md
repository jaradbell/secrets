# 4E Receipt styles (ticket objects) — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- **Brand colors are data, not theme.** The domain field colors (United indigo gradient, OpenTable red, Uber black, Expedia paper, Warriors blue/gold) ride with the receipt's provider/domain payload, not the app theme. They do not re-ink in dark mode. They are still never hex literals in components — they arrive through the receipt's data contract.
- **Payload-bound paint (not a mapped token).** Domain field colors, gradients, per-ticket ink, the ride live-dot, and ink-on-white chips (`#111` on the provider pill and license plate) arrive on the receipt payload. They are not theme. They do not re-ink. They are not static NativeWind classes (NativeWind cannot paint runtime values; `bg-[#…]` is a hex smuggle — forbidden). They are never hex literals in components. Do not bind them to `THEME` / `useColorScheme()` — that would re-ink a United boarding pass in dark mode. Spec token stays `Gap (brand data)`; RN expression stays empty. The destination looks up its own brand/payload dictionary and feeds resolved paint through the receipt data contract (the slots the prototype calls `ink`, `labelInk`, field background, barcode color). The NativeWind / THEME / StyleSheet split applies to **mapped spec tokens** only — payload paint is a fourth case.
- **Do not "fix" (closed list):** squircle 28/smoothing 1 (not `borderRadius: 28`); shadow 0/18/30 `rgba(14,12,17,0.3)` silhouette (not a rect elevation); design width 351, in-thread scale 0.62 both axes; caps labels 9.5px tracking 0.14em; serial 10px tracking 0.2em; summary 12.5px; cancellation 10.5px sentence (never a grid field); stub values 15px vs flight values 14px; hotel title 21px; flight 58 / game 42 (leading 0.95) / dining 38 / ride ETA 26; provider disc 28 / pill disc 24; perf bites 24 at −12 vs flight 32 at −16; waypoint pairs: 8px inside each pair, 40px between pairs; FieldRows gaps 14 row / 12 column / 4 label→value vs flight grid 8px gap; body inset 24, header/stub pad 20, stub block gap 16, dining cancellation pulled −6px; plate radius 7 at 13px **extrabold**; live-dot 6px pulse 1→0.35→1 over 1.8s; hotel badge −6° / blur 3 / padding 14×4; flight gradient stop at **130%** (an overshoot crop — do not clamp); barcode bar widths 1.1/2.2/3.6, gaps 1.6/2.6/3.6, 236-unit pattern stretched to width; house ease `[0.32,0.72,0,1]`; entrance y18 / 0.95 / 500ms / 80ms stagger. Tracking stays in em.

### Inexpressible on native

- Hex / `hsl()` literals in components; `hsl()` in `style` (native no-op); NativeWind `bg-[#…]` as a hex smuggle — all forbidden.
- Function-form `style` on NativeWind pressables — never (the tickets are not pressable anyway).
- Static `className` for runtime per-receipt brand color; `THEME` for brand fields (would re-ink) — payload paint instead.
- Superellipse smoothing 1 via `borderRadius` — a rounded rect is a miss; platform continuous-corners are closer but not equal. The shape carries.
- Stock view-box shadows — they hug the view rect, not the squircle silhouette (or cut bites). The silhouette shadow carries.
- CSS `filter` / `backdrop-filter` / SVG-in-DOM as APIs — techniques only; the silhouette shadow, frosted badge, and hashed barcode all still carry.
- Dashed 2px single-edge border fidelity may degrade — the dashed tear intent carries; do not redesign it to solid or dotted stamps.

---

## Synopsis

One keepsake grammar, five domains. Every receipt is a **ticket object**: a max-smoothed squircle (radius 28, smoothing 1 — superellipse, not a rounded rect) floating on an 18/30 drop shadow, clipped hard so hero art and fields share one body. The anatomy repeats: the **provider always present by logo** (disc lockup on solid fields, white pill over photography); a **perforation** — 2px dashed tear with deep side bites punched to canvas — splitting hero zone from stub; a **stub field grid** of 9.5px caps labels over 15px bold values with justified alignment (first hugs left, last hugs right, middles center); then a serial strip or hashed barcode. Domain is expressed through field color and hero treatment only: flight stacks 58px airport codes over an indigo gradient; dining tears a photo into a red field; ride is black with a pulsing live-ETA; hotel is paper-grey with a rotated oval date badge; game is team-color with 42px matchup type. In-thread callers shrink the whole typeset **uniformly** (zoom 0.62 at pinned 351px width) so proportions never drift. Entrances deal up: y18, scale 0.95, 80ms stagger.

---

## Source

| | |
| --- | --- |
| Hash route | `/#receipt-objects-4e` |
| `id` / `tag` / `label` | `receipt-objects-4e` / `4E` / `Ticket` |
| `ambient` | `composer` (white canvas — the tear bites depend on it; see Principles 3) |
| Named interaction | The 4E receipt styling system: the ticket shell + shared anatomy + the five domain instances, as rendered by the gallery |
| Design-spec | not resolved locally — all mappings Gap |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/ReceiptGalleryTicket.tsx` (the whole system)
- `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx` (registry entry)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/TransactionView.tsx` (in-thread mount: uniform shrink)
- `/Users/jaradbell/Documents/Secrets.dev/src/styles/globals.css` (`--color-canvas: #ffffff`, system sans stack)

---

## Principles (do not break)

1. **One typeset, many sizes.** A ticket is designed once at full size (351px wide) and only ever scaled **uniformly** — both axes together (in-thread: 0.62). Never reflow, never re-set type at a smaller size, never scale one axis. Proportions are the keepsake.
2. **The ticket is one clipped body.** Hero photography, gradients, perforation, and stub all live inside one max-smoothed squircle (radius 28, smoothing 1). The shadow lives outside the clip (on a wrapper) so clipping never eats it. Edge-to-edge hero art with no inner radius of its own.
3. **The tear is a cutout — this is the contract, not a preference.** The bites are semicircular notches, each a circle centered on the ticket's edge (24px at −12px; flight 32px at −16px), showing whatever sits behind the ticket. The prototype fakes this with canvas-colored discs (`#ffffff`), which only holds on the white gallery canvas — and the product hosts (thread, trip-file fan, home pile) are **not** canvas. Do not ship painted discs; cut the notches for real so the shadow and background both behave.
4. **The provider is always present by logo — the real mark, never initials.** Solid fields get the disc lockup (logo disc + bold name + optional caps sub); photography gets the floating white pill. The disc is the provider's logo asset, clipped round on white. Do not substitute a two-letter monogram (`CR`), a generic avatar, or a text-only name. Never a logo-less receipt.
5. **Domain is paint *and* hero treatment — not a color swap on one stub.** All five tickets share the shell, the perforation grammar, and the stub *grid component*. They do **not** share one layout. Dining is a photo tearing into red; flight is stacked airport codes on indigo; ride is a live itinerary on black; hotel is a photo on paper with a date badge; game is matchup type on team blue. A generic black card with big type, a dashed tear, and a barcode is **not** 4E (it is closer to 4A's object-class direction — a sibling this handoff replaces). Serial vs barcode vs neither is **per domain**, not a shared footer you always paint.
6. **Labels whisper, values shout.** Caps micro-labels (9.5px, wide tracking, ~50–55% ink) over heavy values (15px bold). The hero type is display-scale extrabold (38–58px) with tight tracking (−0.02em). This contrast is the style; do not normalize the sizes toward a type scale.
7. **Brand fields do not re-ink.** Ticket field colors are the brand's, carried in data. App dark mode must not restyle a United boarding pass.

---

## Interaction paradigm

The 4E gallery is a vertical scroller of five sections; the receipts themselves are **objects, not controls** — no press states, no gestures in this prototype. The interaction is the entrance: tickets deal up in sequence as the gallery mounts.

```
gallery mounts → each ticket enters: opacity 0→1, y 18→0, scale 0.95→1,
                 delay 0.08 × index, 500ms, house ease
host choreographs (trip-file fan, home pile) → self-entrance skipped (index −1)
in-thread (booking confirms) → DiningTicket at uniform 0.62 of width 351,
                               index 0 — the self-entrance PLAYS
```

Ownership: the ticket owns its entire surface and its self-entrance when a non-negative index is passed; hosts that choreograph their own deal-up pass −1 to skip it. The in-thread booking mount passes 0 — the ticket self-enters, and the host's *wrapper* motion (tilt −3.5°, corner sticker, fan scale 0.74) is consumer chrome, not 4E anatomy. The ride ticket's pulsing live-dot is the only persistent motion.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. **Spec token** is a `tokens.json` path when the value matches, else `Gap (resolve in destination)`. **RN expression** is NativeWind `className`, a bound `THEME` key (color props), or `StyleSheet` (layout) — empty when Spec token is Gap. Do not invent token ids. Do not paste hex into RN. Do not snap distinctive sizes onto a nearby token. Do not put color in `style`.

### Shell (all tickets)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Body | squircle, cornerRadius 28, cornerSmoothing 1 (max — superellipse, not plain rounded rect), overflow clipped | Gap | | resolve |
| Shadow | **silhouette-hugging**: 0 / 18 / 30 / `rgba(14,12,17,0.3)`, on a wrapper **outside** the clip — it follows the superellipse contour (and the bite notches once cut), not the bounding rect. A rectangular view-shadow is a miss | Gap | | resolve |
| Full-size width | 351px — pinned by the in-thread mount (the typeset contract). The gallery column is 393 − 2×20 (`px-5`) = 353; do not treat "21px gutters" as a measurement. Smaller mounts scale uniformly from 351 | Gap | | resolve |
| Entrance | opacity 0→1, y 18→0, scale 0.95→1; delay 80ms × index; 500ms; house ease `cubic-bezier(0.32,0.72,0,1)` | Gap | | resolve |

### Shared anatomy

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Provider lockup (solid fields) | 28px white disc (logo fills, clipped round) + name 13px bold in field ink + optional sub 10px caps, tracking 0.12em, field ink at 55% opacity; 10px gap disc→text | Gap | | resolve |
| Provider pill (over photos) | floats 16px from top/left; white pill, radius full; padding 4px top/bottom, 4px left, 12px right; 24px logo disc + name 12px bold `#111`; shadow `0 2px 10px rgba(0,0,0,0.18)` | Gap | | resolve |
| Perforation | 2px dashed rule inset 28px each side; ink per ticket (white at 30–35% on dark fields, field-ink at 30% on paper); side bites: 24px discs centered on the rule at −12px outside each edge | Gap | | resolve |
| Flight's waypoint tear | no dashes — centered motif: 4px dot + 36px×2px bar, mirrored pair; 8px gap **inside** each pair, 40px gap **between** the pairs; white/60; bites upsized to 32px discs at −16px. Do not add dashes to the flight ticket | Gap | | resolve |
| Stub field grid | rows 14px apart; per row: equal columns, 12px column gap; label 9.5px caps, tracking 0.14em, muted ink; value 15px bold, tracking −0.01em, leading tight, nowrap; 4px label→value | Gap | | resolve |
| Stub justification | first column left-aligned, last right-aligned, middles centered — rows with different field counts share outer edges | Gap | | resolve |
| Flight's own grid | a second, deliberate grid — do not unify with FieldRows: 4 equal columns, 8px column gap, **all cells centered** (no justification rule), values 14px bold, labels white/50 | Gap | | resolve |
| Serial strip | centered, 10px, tracking 0.2em, field ink at 50%. **Dining and game only.** Do not put a serial on flight, ride, or hotel | Gap | | resolve |
| Barcode | 30px tall, full stub width, flat-top bars; **hotel only.** **Deterministic** — the same reference seed always paints the same bars (not decorative randomness): widths 1.1 / 2.2 / 3.6px, gaps exactly 1.6 / 2.6 / 3.6px, drawn on a 236-unit pattern width then **stretched non-uniformly** to the stub's content width (height stays 30 — the stretch is specified, do not "fix" to uniform aspect); bar color = field ink. Sample seed strings do not carry. **Dining never has a barcode** | Gap | | resolve |
| Body padding | content inset 24px each side (px-6); header seats 20px from top; stub pads 20px top / 20px bottom; stub **block** stack gap 16px (distinct from FieldRows' 14px row gap) | Gap | | resolve |
| Hairlines | flight + ride header rule: full-bleed `white/15`; flight stub rule: inset 24px (`mx-6`); game has no hairlines | Gap | | resolve |

### Domain instances (paint + hero treatment only — anatomy above)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Flight field | gradient 160°: `#0A1045` 0% → `#16226E` 55% → `#2438C9` 130% | Gap (brand data) | | resolve |
| Flight hero | stacked airport codes 58px extrabold, tracking −0.02em, white; full names 9.5px caps, tracking 0.22em, white/50, 10px below; hairlines `white/15` | Gap | | resolve |
| Flight header | lockup (United · sub `UA 1128`) + `Boarding` 10px caps tracking 0.14em white/55 | Gap | | resolve |
| Dining field | gradient to bottom `#C22F3B` → `#9E232E` | Gap (brand data) | | resolve |
| Dining hero | photo 230px tall on `#2A1215` under-fill; bottom 130px dissolve `linear-gradient(to top, rgba(160,29,38,0.92), transparent)` into the red; display name 38px extrabold uppercase white, tracking −0.02em, seated 16px up / 20px in; locality 10px caps tracking 0.2em white/70, 6px below | Gap | | resolve |
| Dining stub extras | summary line centered 12.5px medium white/75 (`Dinner reservation · Table for {n}`); cancellation is a **sentence**, centered 10.5px white/60, pulled 6px up toward the grid (`-mt-1.5`) — never a fourth grid field | Gap | | resolve |
| Ride field | `#0B0B0B` flat | Gap (brand data) | | resolve |
| Ride header | lockup (Uber · sub `UberX`) + fare 13px bold white at the right | Gap | | resolve |
| Ride live status | 6px `#4CD964` dot pulsing (opacity 1→0.35→1, 1.8s loop, ease-in-out) + `Driver en route` 9.5px caps tracking 0.22em white/50; ETA headline 26px extrabold white; pickup time 12px white/55 | Gap | | resolve |
| Ride itinerary | 18px glyph column (brand pin / rounded square, white on `#0B0B0B` centers) + 12px gap; stop names 14px bold white, addresses 11.5px white/55; 2px white/30 connector bar; trip meta 12.5px bold white | Gap | | resolve |
| Ride driver row | 40px round avatar, 2px white/25 ring; name+rating 13.5px bold; vehicle 11.5px white/55; license plate chip: white fill, 2px `#0B0B0B` border, radius 7, text 13px extrabold tracking 0.1em `#111`, outer 2px white/35 ring | Gap | | resolve |
| Hotel field | `#C9CFDA` paper; ink `#232A36` | Gap (brand data) | | resolve |
| Hotel hero | photo 210px on ink under-fill; floating date badge centered 20px up: rotated −6° (static), full-radius, border 1.5px white/90, fill black/30 over 3px frost, padding 14px × 4px, text 12px bold caps tracking 0.14em white | Gap | | resolve |
| Hotel stub | title 21px extrabold tracking −0.01em ink; summary 12px at 62% ink; labels at 55% ink; barcode in ink | Gap | | resolve |
| Game field | `#1D428A` team blue; accent `#FDB927` gold | Gap (brand data) | | resolve |
| Game hero | matchup type 42px extrabold uppercase, leading 0.95, tracking −0.02em — home team in gold, `vs` 13px bold tracking 0.18em white/55, visitor white; league line 10px caps tracking 0.2em white/60, 16px below | Gap | | resolve |
| Game header | lockup (Ticketmaster) + `Nº TM-448210` 10px caps tracking 0.14em white/55 | Gap | | resolve |

### Typography (system-wide)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Family | system sans (SF Pro on iOS) — the "heavy grotesque" is the system stack at extrabold, **not** a custom font and **not** the serif from earlier receipt directions | Gap | | resolve |
| Display weights | extrabold (800) for hero type and values ≥21px; bold (700) for stub values and names; medium (500) for sentences. **One exception:** the license plate chip is extrabold at 13px — deliberate; do not demote it to bold | Gap | | resolve |
| Caps micro-label | 9.5–10px, tracking 0.12–0.22em, uppercase, muted (50–75% of field ink) — tracking widens as size shrinks | Gap | | resolve |
| Display tracking | −0.02em on everything 26px and up; −0.01em on 15–21px values | Gap | | resolve |

### Motion intent

| Role | Prototype | Notes |
| --- | --- | --- |
| Ticket entrance | opacity 0→1, y 18→0, scale 0.95→1; delay 0.08s × gallery index; 0.5s; house ease | the deal-up |
| Host-choreographed mounts | self-entrance skipped entirely (no initial state) | the trip-file fan deals tickets itself |
| Ride live dot | opacity 1 → 0.35 → 1, 1.8s, ease-in-out, infinite | the only persistent motion in the system |
| Must not animate | perforation, barcode, badge rotation (static −6°), hero gradients; no press states on the tickets themselves | receipts are objects, not buttons |

### Per-domain checklist (do not mix)

A ticket is one of these five. There is no sixth "generic" ticket. Footer and hero are part of the domain, not optional slots you pick.

| Domain | Field | Hero | Header | Stub footer |
| --- | --- | --- | --- | --- |
| Flight | indigo 160° gradient | stacked 58px airport codes + waypoint tear (no dashes) | United lockup + `Boarding` | none (4-col centered grid only) |
| **Dining** | **red vertical gradient** | **230px photo dissolving into the red**, 38px place name + locality, **OpenTable pill on the photo** | none (the pill *is* the header) | **serial strip**, never a barcode |
| Ride | flat `#0B0B0B` | live ETA + itinerary + driver row | Uber lockup + fare | none (perf then driver; no serial, no barcode) |
| Hotel | paper `#C9CFDA` | 210px photo + rotated date badge, Expedia pill | none (the pill *is* the header) | **barcode**, never a serial |
| Game | team blue | 42px matchup type | Ticketmaster lockup + `Nº …` | **serial strip**, never a barcode |

### Dining ticket, top to bottom (the one the trip file fans)

This is the reservation receipt. It is a **tall keepsake**, not a compact square card.

1. **Photo hero, 230px tall**, edge-to-edge inside the squircle, under-fill `#2A1215` while the image loads. Object-cover.
2. **Provider pill** floating 16px from top-left: white pill, 24px **OpenTable logo** disc (the mark, not `CR`), name `OpenTable` 12px bold `#111`. No `CONFIRMED` chip, no status word on the ticket face — confirmed lives on the trip-file caption (`OpenTable · VLT-8127 · Confirmed`), not on the keepsake.
3. **130px dissolve** at the photo's bottom, `to top, rgba(160,29,38,0.92) → transparent`, so the photo tears into the red stub.
4. **Place name** 38px extrabold uppercase white, tracking −0.02em, leading none, seated 16px up / 20px in from the photo's bottom-left. Prototype is nowrap. **Do not ellipsize.** A two-line wrap with `…` (`2020 MARKET / SCRATCH KITC…`) is a miss — if a live name is longer than the keepsake's short display (`Valette`), escalate; do not invent overflow.
5. **Locality** 10px caps tracking 0.2em white/70, 6px under the name (the city, not a second title).
6. **Perforation** — 2px dashed white/35, inset 28px, **real cutout bites** 24px at −12px showing the mesh behind. White-painted discs on a black card are the web fake, already wrong in the fan.
7. **Summary sentence** centered 12.5px medium white/75: `Dinner reservation · Table for {n}`.
8. **FieldRows**, two rows: Date | Time (first left, last right); then Party | Table | Conf (first left, last right, middle centered). Values 15px bold white, labels 9.5px caps white/55. **Not** a single 3-col DATE / TIME / PARTY row with ellipsis on the date.
9. **Cancellation sentence** centered 10.5px white/60, pulled 6px toward the grid — never a fourth column.
10. **Serial** centered 10px tracking 0.2em white/50. **No barcode.**

The field behind the stub is the red gradient `#C22F3B → #9E232E`. **Black is the ride ticket's field, not dining's.**

### What a miss looks like (do not ship)

A destination build that shows a compact black card with initials in a disc, a truncated two-line place name, a dashed tear with **white-painted bites**, a 3-column DATE/TIME/PARTY row, and a barcode under it is **not 4E dining**. It is a generic stub. Specifically refuse:

- Black (or ink) field on a restaurant reservation — dining is red + photo.
- Missing photo hero, or type sitting on a flat fill where the photo should be.
- Initials / monogram instead of the provider logo asset.
- `CONFIRMED` (or any status chip) on the ticket face.
- Hero type ellipsis, two-line clamp, or shrinking the 38px display to fit.
- Painted white bite discs (especially visible on the mesh — they read as stickers, not notches).
- Barcode on dining; serial on hotel; either footer on flight or ride.
- One shared layout restyled per domain (4A's object-class idea). 4E retired that.

---

### Content contract

- A receipt renders from a transaction payload: provider (logo asset + name + optional sub-line), domain field colors, hero content (codes / photo + display name / status / badge dates / matchup), stub rows as `{label, value}` grids, and a reference string that feeds serial or barcode.
- Stub rows are **data-shaped**: any row count, any field count per row; justification adapts (first/last/middles). Values never wrap; labels never wrap. **Overflow is unspecified** — the prototype never shows a long stub value; do not invent ellipsis, wrapping, or type-shrink. The one specified overflow is the ride ticket's vehicle line: truncate.
- Sentences (cancellation policy, summary lines) are their own centered slots — never forced into the grid.
- Display names drop generic suffixes at hero scale (`Valette Restaurant` → `Valette`). This is a **host/content rule** applied when feeding the hero slot — not a string munge inside the ticket.
- The live slots (dining: place/date/time/party) accept booking data; everything else in the gallery is keepsake sample data (do not carry the strings).

---

## Do not carry

- Web-only mechanics: hash routing; CSS `zoom` as the scaling technique (the **uniform-scale contract** is the carry — scale from the 351px design width, both axes); CSS `drop-shadow` filter as a technique (the silhouette shadow values are the carry); `backdrop-filter` on the hotel badge as a technique (the frosted dark badge material is the carry); SVG-in-DOM barcode mechanics (the deterministic stretched hashed-bars look is the carry); the global reduced-motion duration hack (the contract — collapse all motion — carries).
- The squircle *library* — the carry is the shape fact: radius 28 with **maximum corner smoothing** (superellipse). A plain `borderRadius: 28` is visibly not this shape; shipping an unsmoothed rounded rect is a miss, not a degradation.
- The canvas-colored bite discs as a technique — the cutout is the contract (Principle 3); do not ship painted discs.
- Host chrome around consumer mounts: TransactionView's tilt −3.5° and corner sticker, TripFile's fan scale 0.74, StayKeycard's 340px wrapper — consumer facts, not 4E anatomy.
- The gallery chrome itself (h1 20px semibold, 13px sub, 11px caps section labels, 24px section gap) — it is a catalog, not product. Carry the tickets, not the shelf.
- Sample data: United/UA 1128, Valette, Marcus's Camry, Warriors/Lakers, all dates, confirmation numbers, and barcode seed strings.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#receipt-objects` (4A) | `ReceiptGallery.tsx` | **The object-class direction this handoff replaces**: one dark card, shared header, status word (`Confirmed`), fulfillment track. A black stub with a name and a barcode is 4A thinking, not 4E. Do not build 4A in the trip file |
| `/#receipt-objects-4b` (4B) | `ReceiptGalleryExpressive.tsx` | The expressive/serif keepsake — 4E deliberately replaced serif with heavy grotesque |
| `/#receipt-objects-4c` (4C) | `ReceiptGalleryConversation.tsx` | Receipts in-thread — different mounting story |
| `/#receipt-objects-4d` (4D) | `ReceiptGalleryWallet.tsx` | The wallet deck — stacking/fan behavior, not styles |
| In-thread booking receipt | `TransactionView.tsx` | **Consumer**, not sibling style: mounts `DiningTicket` at uniform 0.62 / width 351 with live slots and `index={0}` (self-entrance plays). The uniform-scale contract comes from here. Its tilt/sticker wrapper is host chrome |
| Trip-file fan | `TripFile.tsx` | Consumer: deals tickets with its own choreography (`index={-1}`), fan scale 0.74 — host facts, not 4E |
| Stay keycard | `StayKeycard.tsx` | Consumer: mounts `HotelTicket` in a 340px / 0.62 / origin-top wrapper — **host** wrapper width; do not merge 340 into the 351 design width |
| Home pile / briefing | `HomeStates.tsx`, `BriefingHome.tsx` | Consumers (`index={-1}`), not style sources |
| 8A flight ticket | `FlightTicket.tsx` | **Name collision**: a different component also exported as `FlightTicket` (the 8A booking view's ticket). 4E's `FlightTicket` lives in `ReceiptGalleryTicket.tsx` |
| Celebration receipts | `FlightBookingReceipt.tsx`, `GameTicketReceipt.tsx`, etc. | Different components entirely (the celebration lab) — do not merge styles |

---

## Grill resolutions

- **The tear cutout is mandatory.** The grill closed the "acceptable on guaranteed-canvas hosts" door: product mounts (thread, fan, pile, keycard) are not canvas, so painted white discs are already wrong in product. Real notches only.
- **The shadow is silhouette-hugging.** The web filter shadow follows the superellipse (and would follow cut bites); a bounding-rect shadow is a miss of the same class as unsmoothed corners.
- **Payload-bound paint is a fourth expression case** (beyond className / THEME / StyleSheet): per-receipt brand color can be neither a static class nor a scheme-bound THEME key. The destination's brand dictionary feeds resolved paint through the data contract. Documented in the preamble.
- **Two grids are deliberate** — FieldRows (justified, 15px, 12px gaps) and flight's own (centered, 14px, 8px gaps). Do not unify.
- **Entrance index semantics**: gallery staggers 0–4; choreographing hosts pass −1; the in-thread booking passes 0 and the self-entrance plays. Host wrapper motion is not 4E.
- **Barcode determinism and its non-uniform stretch are both specified facts**, not web artifacts.
- **Stub overflow stays unspecified** — nowrap carries; no invented ellipsis/wrap/shrink. Ride's vehicle truncate is the one exception.
- **Fact corrections from the grill**: gallery gutters are 20px (`px-5`), so 353 — the 351 design width is pinned by the in-thread mount, not gallery math; flight grid gap is 8px with all cells centered; ride header carries a 13px bold fare; hotel badge padding 14×4; stub block gap 16 ≠ FieldRows row gap 14; dining cancellation pulls up 6px; plate chip is extrabold at 13px (exception to the weight rule); waypoint pairs are 8px inside / 40px between; `#111` on pill and plate is payload-locked ink-on-white-chip (must not become theme text); 8A's `FlightTicket.tsx` is a name collision; BriefingHome is a consumer.
- **Destination miss (designer-reported):** a trip-file dining receipt shipped as a compact black stub — initials disc, `CONFIRMED` on the face, two-line ellipsized place name, painted white bites, 3-col DATE/TIME/PARTY, barcode. That is 4A object-class thinking, not 4E dining. Principle 5 was rewritten so "domain is paint" cannot be read as "one template, swap the fill." Serial vs barcode vs neither is now per-domain. Dining has a top-to-bottom sequence and a refuse list in this doc.
