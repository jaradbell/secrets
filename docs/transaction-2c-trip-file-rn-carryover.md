# 2C Trip file (receipts view) — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive **dimension** with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token. That permission is **layout-only**: an unmatched **color** never becomes a hex in `style` or a component — it waits for a destination `className` or bound `THEME` key after your lookup.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- **The tickets themselves are a separate contract**: `docs/receipt-objects-4e-rn-carryover.md` (the 4E receipt styles). This overlay **hosts** those tickets — it does not restyle, crop, or replace them with a generic card. "Opaque" means the fan does not rewrite 4E type, color, or anatomy; it does **not** mean "any ticket-shaped rectangle is fine." A restaurant reservation fans `DiningTicket` (photo hero tearing into a red field, OpenTable pill, serial — never a black stub with a barcode). Filling 340 is a **uniform scale** of the 4E typeset (whose design width is 351) — never a reflow. Build 4E first, then mount those exact objects here.
- **House ease** is `cubic-bezier(0.32, 0.72, 0, 1)` everywhere this doc says "house ease." Do not rename it onto a destination motion token.
- **Do not "fix" (closed list):** fan scale 0.74 (not 0.75); slot steps 96 / 26 / 7°; neighbor scale 0.88, opacity 0.55; hide fan \|n\|>2 vs zoom \|n\|>1; 340 wrapper (not 351); 28 gutter → **368px on-screen pitch**; zoom y −10, origin center; deck surface 10% top / 24% bottom; caption slot 19%; title at safe-top+22; type 11.5 / 12 / 14 / 14.5 / 15 with tracking in em; dots 6px / gap 6; chips 36 tall / 16 pad / 8 gap / press 0.96; rail 34×96 with the path verbatim, dashes 16×2 vs 10×2, 4 gap, hits 14×16; shelf slides y −170 vs +190 (deliberately asymmetric); deal y 320 vs tuck y 340; tasks column 330 / 24 / 2, rows radius 18 / pad 12 / gap 14; ring 22 / stroke 1.5 / dot 8; plus 14 at stroke 1.6; the two darks `#17141b` vs `#131117`; plus stroke `rgba(23,23,23,0.4)`; milk stops 34 / 60 / 85%; mesh 0.88 rest vs 0.96 zoomed; springs 260/28 and 380/30; tuck ease `[0.5, 0, 0.75, 0.4]`; swipe 50/400 vs deck 60/500; doorway timers 450/2600; pulse 1.8s with floor 0.3.

### Inexpressible on native

- Hex / `hsl()` literals in components or `style`; NativeWind `bg-[#…]` as a hex smuggle — forbidden.
- Function-form `style` on NativeWind pressables — task rows and chips are `className` press (`active:` fill / scale).
- CSS `clip-path` / `backdrop-filter` / `filter` as APIs — techniques only; the pour, the live 18px thread blur, the agent chip's 8px frost, and the 4px resolving-from-soft title/caption blurs all still carry as materials.
- The WebGL ambient mesh — the colored field and its pour carry; look up the destination's ambient analog.
- Native **can** paint the veil blur. If the destination truly cannot live-blur the surface beneath, that is an **escalation**, not a shrug.

---

## Synopsis

One conversation's artifacts in one summonable place, at three altitudes: **glance → inspect → enter**. Tapping the header island blurs the thread into a frosted backdrop while the ambient mesh pours up the frame bottom-to-top under a milk wash; the dock's orb settles under a dark disc, its glyph quarter-turning into an X — the same button that was the mic is now the way out. The receipts arrive as a **hand of cards**: 4E tickets dealt up from the dock with a stagger, fanned at 0.74 scale (96px steps, 26px drops, 7° per slot). Tap or swipe focuses; tapping the focused card zooms it to natural size and the fan flattens into a plain pager, with the caption slot handing over from label + dots to the receipt's meta line and action chips. Tapping the zoomed ticket walks *into* it — the full sheet grows from its measured bounds. One drag surface serves both axes by direction lock: horizontal steps cards, vertical flips between the receipts deck and a bare task list (status rings: done / pulsing in-thread / untouched), tracked by a molded dash rail on the frame's right edge. Every task row is a doorway.

---

## Source

| | |
| --- | --- |
| Hash route | `/#transaction-2c` |
| `id` / `tag` / `label` | `transaction-2c` / `2C` / (2C thread variant; the trip file also mounts in 2A/2D) |
| `ambient` | the overlay reveals its own full-bleed ambient mesh over the thread |
| Named interaction | The trip file overlay: backdrop + ambient pour, receipts fan (three altitudes), tasks deck, deck rail, captions, dock orb→X |
| Design-spec | not resolved locally — all mappings Gap |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/TripFile.tsx` (the overlay)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/TransactionView.tsx` (2C mount: tasks, doorway callbacks)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/demo/VoiceControl.tsx` (dock orb→X, dock stand-down)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/ReceiptSheet.tsx` (level three — own carryover)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/shared/tripFileBus.ts` (open/close wiring — web mechanic)

---

## Principles (do not break)

1. **Three altitudes, one object.** Fan (glance) → zoomed ticket (inspect + quick actions) → full sheet (enter the artifact). Each step in is a tap on the same object; each step back is one level at a time (drag down, backdrop tap) — never a jump from sheet to closed.
2. **The hand is a hand.** At rest the receipts read as fanned cards: stepped, dropped, rotated, neighbors dimmed. Zoomed, the fan **flattens into a plain pager** — full scale, no rotation, no dive, pure horizontal slides. The two layouts are the same cards in the same order; the spring between them is the move.
3. **One drag surface, two axes, direction-locked.** Horizontal steps receipts; vertical flips decks (or tucks the zoomed ticket). A gesture commits to one axis **for the rest of the stroke** — a diagonal never pages and flips at once. Pan belongs to the deck surface, not to individual tickets; tickets are tap targets on that surface. Decks slide like shelves: receipts live above (exit/enter up), tasks below (exit/enter down).
4. **The close verb is the orb.** The dock's voice orb stays where it is and becomes the X — a quiet dark disc with a quarter-turn glyph swap. No new chrome for closing; voice stands down while the file is up (dock caption goes blank but holds its height).
5. **The ticket is sacred — the 4E domain instance, not a generic stub.** Tickets render exactly as 4E specifies, scaled uniformly (0.74 in the fan, natural size zoomed). The file never restyles, crops, re-typesets, or substitutes a one-layout card (black field, initials, barcode, painted bites). Dining stays the tall red photo ticket; ride stays black with the live itinerary; etc. If the destination's payload is a restaurant reservation, the fan shows 4E dining, not a flattened object-class receipt.
6. **Tasks are the opposite material.** Receipts are rich artifacts, one at a time; tasks are bare, glanceable rows floating directly on the ambient — no card, no frost. Each row's trailing edge tells you where its door leads (provider disc / "In thread" / plus).
7. **State is derived, not maintained.** A task completes the moment its receipt exists (the dinner row flips to done + provider disc when booking lands). Done rows flip to their receipt; in-flight rows land on their thread turn; untouched rows seed a new thread.
8. **The overlay is a veil, not a page.** The thread stays mounted beneath, blurred and milk-washed; closing is the veil falling away (exit is faster than entry). The header island that opened it is host chrome.

---

## Interaction paradigm

```
thread → island tap → overlay: backdrop blurs in, mesh pours up,
                      tickets deal up from the dock (staggered), title fades in
fan:    swipe/tap side card → focused card springs to center
        tap focused card    → zoom (fan flattens to pager, captions → meta + actions)
zoomed: swipe horizontal    → page between receipts (still zoomed)
        drag down / tap outside → tuck back to fan
        tap ticket          → full sheet grows from the ticket's measured bounds
fan:    drag up            → tasks deck slides in (receipts exit up)
tasks:  drag down          → receipts return
        tap done row       → flip to receipts deck, focused on its receipt
        tap active row     → close; land on the turn in the thread (host pulses it)
        tap todo row       → close; new thread seeded with the row's intent
backdrop tap / outside tap / drag-down → step back ONE level
                      (sheet → zoomed → fan → closed; the sheet owns its own dismiss)
orb-X (fires on release) → close the whole file, all altitudes at once
```

Ownership: the **header island** owns opening (host chrome). The **dock** owns closing (orb→X) and stays above the overlay; the overlay sits above the header. The overlay owns everything between: backdrop, ambient, decks, rail, captions. While zoomed, the deck rail stands down (deck-switching means nothing mid-focus). A file with no tasks (the wallet variant) is a single-deck object: no rail, no vertical flip.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. **Spec token** is a `tokens.json` path when the value matches, else `Gap (resolve in destination)`. **RN expression** is NativeWind `className`, a bound `THEME` key (color props), or `StyleSheet` (layout) — empty when Spec token is Gap. Do not invent token ids. Do not paste hex into RN. Do not snap distinctive sizes onto a nearby token. Do not put color in `style`.

### Backdrop and ambient

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Backdrop | **live blur of the thread beneath**: 0→18px + fill `rgba(252,252,252,0)`→`0.45`, 650ms house ease in; exit 380ms ease-in back to clear. Tap steps back one level. This is load-bearing veil material, not decorative card frost — do **not** reuse the project-board permission to drop live blur when fill+border+shadow remain, and do not read "backdrop-filter is technique" as permission to flatten the overlay to an opaque page. The thread (and the island that opened the file) stays mounted and visibly softens beneath. If the destination cannot live-blur, escalate | Gap | | resolve |
| Ambient pour | full-bleed mesh **uncovers bottom-to-top** (prototype: clip inset from the top edge, 100%→0), 850ms house ease; opacity 0.6→0.88 at rest, **0.96 while a ticket is zoomed** (more milk while a ticket holds the stage); exit recedes downward, 380ms ease-in at 0.4. The clip is technique; the pour and recede carry — do not substitute a crossfade | Gap | | resolve |
| Milk wash | vertical gradient over the mesh: white 0.9 → 0.62 at 34% → 0.3 at 60% → 0.06 at 85% → 0 — heavy up top where title and fan need quiet, color owns the floor | Gap | | resolve |

### Title block

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Seat | centered, safe-top + 22px | Gap | | resolve |
| Title | 14px semibold, tracking −0.01em, ink (`Sisters Birthday Weekend`) | Gap | | resolve |
| Caption | 11.5px ink-secondary, 2px below; tracks the held deck: `4 receipts · Jul 25 – 27` ↔ `4 tasks · 2 done`; swaps with a tiny rise (y 4→0 / exit −3, 200ms) | Gap | | resolve |
| Entrance | opacity 0, y −10, blur 4 → clear; delay 220ms, 500ms house ease; exit y −8, 200ms ease-in | Gap | | resolve |

### Receipts fan (level one)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Deck surface | spans the frame from 10% top to 24% bottom; cards center on it | Gap | | resolve |
| Card width | 340px wrapper — tickets fill it (the fan's design width; 4E's 351 is the in-thread pin, not this one) | Gap | | resolve |
| Fan scale | whole hand at 0.74 | Gap | | resolve |
| Fan slot (offset n from focus) | x = n × 96px; y = \|n\| × 26px (cards dive as they recede); rotate n × 7°; scale 0.88 (focused 1); opacity 0.55 (focused 1, hidden beyond \|2\|); stacking: nearer to focus sits on top | Gap | | resolve |
| Slot change | spring stiffness 260 / damping 28; opacity 300ms. Never replays the entrance | Gap | | resolve |
| Deal-up (first reveal only) | per card: opacity 0 + y 320 (from the dock) → settled; delay 100ms + 60ms × index, 700ms house ease — the hand fans open rather than arriving as a block. **Once per summon**: deck round-trips (receipts → tasks → receipts) re-enter quietly on the shelf slide; closing and re-summoning deals again; an `initialReceiptId` entry still deals (and lands zoomed). The prototype's ref is technique; the once-per-summon deal is the contract | Gap | | resolve |
| Tuck-away (close) | drop first, fade late: y → 340, 360ms, ease `[0.5, 0, 0.75, 0.4]`, reverse stagger 35ms (top card last); opacity 0 over 180ms starting 140ms into the drop — the hand visibly tucks toward the dock instead of dissolving (stacked translucent cards read as mud) | Gap | | resolve |
| Tap a side card | focuses it (spring to center). Tap the focused card → zoom | Gap | | resolve |

### Zoomed ticket (level two)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Zoom | zoomed, the focused ticket is **340px wide on screen** (the overlay's wrapper width, unscaled), y −10, rotation zeroed, transform origin the ticket's center. The fan at rest is that same ticket at 0.74. The prototype's `scale: 1/0.74` only inverts the wrapper's pre-scale — **do not apply 1/0.74 again in screen space** | Gap | | resolve |
| Pager | all cards in one row at full scale, no rotate, no dive: **on-screen step = 340 + 28 = 368px**. (The prototype divides by 0.74 only because its x values live inside the pre-scaled wrapper — do not double-apply scale.) Neighbors visible at the edges; cards beyond \|1\| hidden | Gap | | resolve |
| Gestures while zoomed | horizontal swipe pages (same 50px / 400 thresholds); drag down (60px / 500) or outside tap tucks back to the fan; deck flips are disabled | Gap | | resolve |
| Tap the zoomed ticket | the full sheet grows from the ticket's **measured on-screen bounds**, clip morph with 34px radius — level three, its own carryover (see Out of scope) | Gap | | resolve |

### Caption slot (bottom 19%)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Fan state | focused label 15px medium, tracking −0.01em, ink (`Flight · United`); 12px below: pager dots 6px, 6px gap, active `#0d0d0d`, inactive `rgba(13,13,13,0.22)`, 200ms color swap | Gap | | resolve |
| Zoomed state | the slot hands over to the receipt: meta line 12px medium, tracking +0.02em, ink-secondary (`United · UA 1128 · Confirmed`); 14px below: action chips | Gap | | resolve |
| Provider action chips | 36px tall pills, 16px side padding, 8px gap; ink fill, white 12px medium text, nowrap; press scale 0.96, 200ms ease-out | Gap | | resolve |
| Agent chip (`View in thread`) | same pill geometry; quiet material: `white/70` fill over 8px blur, 1px `black/10` border, ink text — the door back to the turn that produced the receipt | Gap | | resolve |
| Swaps | label↔meta crossfade with y ±5–10 and 4px blur, 220–260ms house ease; slot enters with the overlay (delay 320ms first reveal, 150ms after), exits y 8, 200ms | Gap | | resolve |

### Deck rail (right edge)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Silhouette | molded notch 34×96 cut into the frame's right edge, vertically centered; fill `#131117` (notch ink — not the orb disc's `#17141b`, not text ink `#0d0d0d`; do not unify); each side is **one continuous cubic bézier** from frame edge into the notch wall (path `M34 0 C34 13 4 15 4 30 L4 66 C4 81 34 83 34 96 Z`, carried verbatim) — arc-to-line joints read as kinks; cards slide beneath it | Gap | | resolve |
| Dashes | one per deck, stacked, 4px gap; active 16×2px white; inactive 10×2px white/35; full-radius; 300ms swap; hit area 14×16 each | Gap | | resolve |
| Entrance | opacity 0 + x 16 → settled, delay 300ms, 400ms house ease | Gap | | resolve |
| Stand-down | while a ticket is zoomed: fades out to x 16, 250ms ease-in, taps disabled; returns when the ticket tucks | Gap | | resolve |
| Single-deck files | no tasks → no rail at all (the wallet variant) | Gap | | resolve |

### Deck flip

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Axis + thresholds | vertical drag on the same surface: 60px offset or 500 velocity | Gap | | resolve |
| Shelf slide | receipts enter/exit toward **up** (y −170); tasks toward **down** (y +190); 450ms house ease in; tasks exit 320ms ease-in. The decks read as shelves sliding past, receipts above, tasks below | Gap | | resolve |
| Flip resets | leaving receipts always un-zooms and closes any sheet | Gap | | resolve |

### Tasks deck

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Column | centered, max 330px wide, 24px side padding, 2px row gap | Gap | | resolve |
| Row | full-width, 14px gap between ring and label, 18px radius, 12px padding all around; press is a **fill** `white/50`, 150ms (not an opacity dip; after lookup it is a `className` `active:` background) — bare rows on the ambient, no card | Gap | | resolve |
| Status ring — done | 22px disc, ink fill, white check (11px glyph, stroke 3, round caps) | Gap | | resolve |
| Status ring — active | 22px ring, 1.5px `ink/40`; centered 8px `ink/70` dot pulsing opacity 1→0.3→1, 1.8s ease-in-out, infinite. The 1.8s cadence is the same rhythm as 4E's ride live-dot — **rhythm only**; size, color, floor, and role stay local (do not reuse the green dot here, do not retune this one) | Gap | | resolve |
| Status ring — todo | 22px ring, 1.5px `ink/25`, empty | Gap | | resolve |
| Label | 14.5px, tracking −0.01em, ink; truncates; done → ink-tertiary + strikethrough | Gap | | resolve |
| Trailing — done | 24px provider disc: white fill, logo, shadow `0 1px 4px rgba(0,0,0,0.12)` | Gap | | resolve |
| Trailing — active | `In thread` 11px medium ink-tertiary | Gap | | resolve |
| Trailing — todo | plus glyph 14px, stroke `rgba(23,23,23,0.4)`, weight 1.6, round caps | Gap | | resolve |
| Entrance | per row: opacity 0 + y 16 → settled; delay 80ms + 45ms × index, 380ms house ease; exit y 20, 180ms | Gap | | resolve |

### Dock orb → X (host chrome, measured because it is the close verb)

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Disc | the orb's living material settles under a quiet dark disc `#17141b` (the dock's dark — **not** the rail's `#131117`, not ink; two different darks, do not collapse), fading in over 300ms ease-out — the close control must not feel like a mic | Gap | | resolve |
| Glyph swap | quarter-turn crossfade: voice glyph rotates +90° / scales 0.5 / fades out while the X rotates in from −90°; spring 380/30; X is 18px, two strokes `white/90`, weight 1.8, round caps | Gap | | resolve |
| Dock stand-down | caption slot goes blank but **holds its height** so the orb never shifts (the prototype's NBSP is technique — the layout contract carries); aux flanks (+ / keyboard) hide; suggestion surfaces suppressed; voice does not arm; the press **closes on release** and closes everything | Gap | | resolve |

### Motion notes (system-wide)

- **Exits are faster than entries and ease-in** — deliberate veil asymmetry, do not symmetrize: backdrop 650 in / 380 out; pour 850 in / 380 out; title 500 in / 200 out; deal 700 / tuck 360; rail 400 in / 250 stand-down / 180 exit. The tasks shelf exits at 320ms while the receipts shelf keeps 450 both ways — keep both.
- **Reduced motion**: the page-level contract is *collapse all of this overlay's motion* (deal-up, springs, pour, blur, pulses). The prototype's CSS-only rule misses its JS springs — a web gap, not permission to leave them running.
- The 4px blur on resolving title/caption text is a softness material — keep it if expressible; if not, opacity + y carry the move (this one does not block the handoff).

### Content contract

- The file is titled by its conversation (`title`) with a caption clause (`Jul 25 – 27`; the wallet passes `all conversations`).
- A receipt entry: `label` (`Flight · United` / `Dinner · OpenTable` — the fan caption is `{domain} · {provider}`, never `{domain} · {intent title}` such as `Dining · Create restaurant reservation`), `meta` (`United · UA 1128 · Confirmed` — the zoomed caption; **Confirmed lives here**, not as a chip on the ticket), `actions` (provider verbs, 1–2: `Check in`, `Add to Wallet`, `Change time`, `Cancel`, `Track ride`), and the **4E domain ticket** it renders (dining → photo/red/serial; hotel → photo/paper/barcode; etc.). `View in thread` is appended by the file, not the data.
- A task: `label`, state (`done` / `active` / `todo`), and its doorway payload — done: which receipt + which provider (disc); active: the thread turn; todo: the utterance that seeds a new thread (`Order a birthday cake for Saturday`).
- 2C's task state is **derived**: the dinner task flips from active to done (with its OpenTable disc) the moment the reservation flow produces the receipt.
- `initialReceiptId`: doorways that lead to one receipt (a briefing stub) enter the deck already zoomed on that card; swiping still cycles the whole hand.
- Doorway landing beat (this doc's contract): 450ms after the close starts (the veil's 380ms exit is down first), the host pulses the landed turn; the highlight state clears **2600ms from close**. Same beat for an active-task tap and `View in thread`. The wash *paint* itself (color, ~1.9s ease-out fade) belongs to the thread's carryover, not this overlay. 2C's wiring of every `View in thread` to the dinner turn is stub wiring — the contract is "land on the turn that produced **that** receipt."
- Sample data (Sisters Birthday Weekend, the four receipts, task labels) does not carry.

---

## Do not carry

- Web-only mechanics: the external open/close bus and `useSyncExternalStore` (the contract is: header island opens, dock X closes, overlay subscribes); DOM portals and z-index numbers (the stacking **order** carries: header < overlay < dock); `getBoundingClientRect` measurement (the sheet-grows-from-measured-ticket-bounds fact carries); CSS `clip-path`/`backdrop-filter` as techniques (the pour reveal and frosted veil materials carry); framer drag props and direction-lock API (the direction-lock *behavior* carries).
- The 4E tickets' internals — separate contract (`receipt-objects-4e-rn-carryover.md`).
- `ReceiptSheet` internals (level three) — its own story; only its doorway (grow from ticket bounds, 34px clip radius, drag down to leave, identity persists into the header) is this doc's contract.
- The thread beneath (TransactionView), the header island itself (context-island carryover), and the dock's voice behavior (orb, pill, dial) — siblings; only the orb→X and stand-down facts above are borrowed.
- The notch rail's *page-flip* cousin on the home face (HomeStates) — same silhouette family, different cargo and different size (34×120 vs 34×96). Do not merge them.
- The provider action chips are **unwired in the prototype** (no handlers) — the slots and their paint carry; the verbs' behavior is destination wiring.
- The cake side-thread's reply choreography (typing beat ~1.9s, first reply) — the todo row's seed utterance carries; the host plays the new thread.
- 2C's stub of `View in thread` always landing on the dinner turn (see Content contract).

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#transaction-2a`, `-2d` | `TransactionView.tsx` | Same thread component, same trip file available; 2C is the variant the user named |
| Wallet (receipts from the menu) | `TripFile` with `WALLET_RECEIPTS` | The same overlay as a **cross-conversation** wallet: five receipts incl. the game ticket, caption `all conversations`, **no tasks → no rail, no deck flip**. A variant, not a sibling — carry the single-deck degradation |
| Receipt sheet | `ReceiptSheet.tsx` | Level three — own carryover; this doc stops at its doorway |
| Home notch pager | `HomeStates.tsx` | Same molded-notch family, different object (page rail, 34×120) |
| 4E ticket gallery | `ReceiptGalleryTicket.tsx` | The tickets' own styling contract |

---

## Grill resolutions

- **The veil is mandatory material.** The live 18px blur of the thread is load-bearing — the grill explicitly refused to extend the project-board's card-frost degrade permission (or 4E's "technique only" language) to this surface. Native can paint it; inability is an escalation.
- **Zoom and pager were rewritten in screen space**: zoomed ticket = 340px on screen (origin center), pager pitch = 368px. The prototype's `1/0.74` and `(340+28)/0.74` only exist because its coordinates live inside a pre-scaled wrapper — carrying those formulas verbatim would double-apply scale.
- **Orb-X vs backdrop are different verbs**: backdrop/outside/drag-down step back one level; the orb-X (firing on release) closes the whole file, all altitudes. My draft had conflated them.
- **The deal-up is once per summon** — a perceptible contract, not a web ref detail. Deck round-trips stay quiet; re-summons deal again; `initialReceiptId` deals and lands zoomed.
- **Pan belongs to the deck surface**; tickets are tap targets. Direction lock commits an axis for the whole stroke.
- **Two darks stay separate**: orb disc `#17141b` (dock family) vs rail `#131117` (notch family); neither is ink. Collapsing them is designer-visible.
- **The 1.8s pulse is a shared rhythm, not a shared object** — the task ring (8px, ink/70, floor 0.3) and 4E's ride dot (6px, green, floor 0.35) stay distinct.
- **Exit-faster-than-entry asymmetry** is deliberate throughout, including tasks-shelf 320 vs receipts-shelf 450.
- **Escalate, do not resolve silently**: (1) destination cannot live-blur the thread; (2) any merge of `#17141b` / `#131117` / ink; (3) no ambient-field analog (a flat fill under the milk wash is a different product — look up the destination ambient first); (4) reflowing 4E tickets to 340 instead of uniform scaling; (5) skipping the first-summon deal-up or re-dealing on deck flips; (6) moving pan onto cards or letting a diagonal both page and flip; (7) substituting a generic black stub (initials, `CONFIRMED` on the face, painted white bites, barcode on dining) for the 4E domain ticket.
- **Destination miss (designer-reported):** the trip-file dining receipt shipped as a compact black object-class card. "Opaque artifact" in this doc was misread as permission to invent a ticket. Clarified: the fan hosts the 4E instance; dining is the tall red photo ticket with a serial, not a barcode stub. Fan caption is `{domain} · {provider}`. Confirmed is meta, not a face chip.
- **Fact corrections absorbed**: highlight clears at 2600ms from close (not "~2.2s after onset"); the wash paint is the thread's; `View in thread`→dinner is stub wiring; the StyleSheet-literal permission is layout-only, never color.
