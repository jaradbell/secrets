# Secrets.dev — v1 UX Framework

A framework for provider-built experiences inside the assistant. It is written for an LLM that has to generate experiences nobody here has designed yet, so it is organized around **what must hold** (boundaries, contracts, principles), **what the platform supplies when the provider says nothing** (defaults), and **what good looks like** (the prototypes), rather than around templates.

Tags used on every rule:

- **MUST** — hard requirement. Enforced by the runtime or the SDK's types where possible; otherwise a blocking lint or review failure.
- **DEFAULT** — recommended. The platform ships it and uses it when the provider doesn't specify; a provider may replace it inside their own region.
- **EXAMPLE** — a prototype that shows the quality bar. Not normative. Cited by file so the LLM can read the code.

The test for every generated experience: *a provider describes something distinctive and gets a result that feels like their product while clearly belonging inside ours.* §5 turns that sentence into a rubric.

The audit inventory that grounds this document is in Appendix A.

---

## 0. The shape of the framework

Four layers, from the outside in:

1. **Chrome** — frame, safe areas, header island, dock/orb, scrims, z-order, payment. Platform-only. This is most of what makes an experience "ours."
2. **Thread** — the conversation: user bubbles, assistant prose, attribution chips, the object slot in each turn, keepsakes. Platform-only. Providers put *objects* in it; they don't write its prose or shape its turns.
3. **Containers** — the surfaces that open over the thread (results, detail, configure, review, confirmation) and the places kept objects land (home, trip file, board). The platform owns entry, exit, scroll, dismissal, dock reserve, and the state machine. Each container exposes a **region**.
4. **Regions** — the provider's. Layout, components, imagery, copy, color, and interaction inside the region are the provider's to design, including interactions that have never been built on the platform. Regions are bound by a small set of contracts (§2) and principles (§3), not by a component catalog.

The reference library (`PhotoHeroDetail`, `LedgerDraft`, `MapList`, the ticket faces, the celebrations — all extracted from prototypes) is a set of **defaults and examples**, not the set of permitted layouts.

---

## 1. Surface boundaries

For each surface: where the boundary sits, what the platform guarantees around it, what the region receives, and the minimum the region must honor.

### 1.1 Shared results (an assistant turn with switchable sources)

**EXAMPLE** `TransactionView.tsx` pick turn, `StaysView.tsx:235-288`, `screens/_smoke-8d-thread.png`.

- **MUST** The turn's anatomy is the platform's: user bubble, assistant prose, provider chip row (`aria-pressed`, marks from providers), object slot, "View More" door. Providers render only inside the object slot.
- **MUST** Objects in the slot are a *deck*: uniform-height items the user can page and tap. The provider declares `card.height` in **88–300px**; the platform scales the recession (`PEEK`, `PlaceCardStack.tsx:17`) and paging physics (`:293-308`) to it. Width is the thread width (361px in the 393 frame).
- **MUST** Tapping an item opens detail from the item's rect (§2.1). One tap target per card; sub-controls inside a card are not allowed in the deck (they are in `flat` list rows).
- **MUST** If the platform shows its match number for this domain (decision pending, §8), the card region renders the `<Match>` primitive, unrestyled, wherever it wants.
- **DEFAULT** The platform renders a skeleton while a provider's results load and a one-line empty state ("Vrbo has nothing for these dates — try Airbnb or widen the dates") when the deck is empty.
- **DEFAULT** Card composition `media · title · meta · footer` at 106–110px (`StayCard.tsx:41-118`). Replaceable: Airbnb at 236px with an in-card photo pager and Expedia at 96px with a price-first row both satisfy the boundary (§6).
- **Region receives**: `entity`, `rank`, `match`, `mode: 'deck' | 'flat'`, `muted`, `theme`, `status`.

### 1.2 Single-provider results (the full surface behind "View More")

**EXAMPLE** `CompareView.tsx` (dining, match pins), `StaysListView.tsx` (stays, price pins), `FlightListView.tsx` (list only), `screens/_smoke-8d-map-half.png`.

- **MUST** The container is a sheet that opens from the pill, supports the three detents (docked above the dock · half · full), carries the provider chip row and a platform back affordance, and reserves space for the dock. Opening/closing and detent physics are platform (`StaysListView.tsx:229-230, 276-284`).
- **MUST** One provider's inventory at a time (multi-provider overlay is a §8 decision).
- **DEFAULT** `MapList`: basemap + pins + filter chips that hide on scroll + rows. The `<Map>` primitive takes pin content from the provider (`price`, `rating`, `match`, or custom ≤ 7 chars) and keeps the lead pin ink.
- **Freedom**: the region may be a map with floating cards, a dense sortable list with a map toggle, a grid, a calendar of availability. The container doesn't care as long as the detents and back work.
- **Region receives**: `results`, `selection`, `filters`/`sort` state via `useSlot`, `detent`, `status`.

### 1.3 Expanded detail

**EXAMPLE** `StayDetailsView.tsx` (photo hero + sheet), `PlaceDetailsView.tsx` (photo-geometry morph, 376 hero), `sportsDetailsKit.tsx` `DetailSurface` (the composable version), `GamePreviewView.tsx` (info provider → marketplace punch-out).

- **MUST** The container morphs from the origin, provides close (header X or back disc — platform's choice by context), scrolls the region, reserves the dock, suppresses the orb hint, and registers `focus` so speech attaches to this entity (`StaysListView.tsx:208-212`, `PlaceDetailsView.tsx` `setFocusedPlace`).
- **MUST** The region declares a `title` (for the island, accessibility, and the assistant's references) and at most **one committing action** (§2.4). Other actions are unlimited.
- **MUST** ≤ 2 nested drill-ins; each is another container, not a provider overlay.
- **DEFAULT** `PhotoHeroDetail`: 290px hero, sheet from y=196, radius 28, overline/title/sub header, chip rail, banner, sections. The 376 "title-on-photo" variant from places is a second default for photography-led content.
- **Freedom**: no hero; a sticky selector (rooms, dates, seats) above a scrolling body; tabs; a map-first layout; a comparison of two variants; anything that scrolls inside the container.
- **Region receives**: `entity`, `intent`, `theme`, `status`, `reducedMotion`, `morph` (origin rects, so a provider can animate its own hero if it wants — `PlaceDetailsView.tsx:236-282` is the example).

### 1.4 Provider-specific configuration

**EXAMPLE** `DraftReservationCard.tsx` (ledger draft), `FlightDraftCard.tsx` (ledger with availability, alternatives, sold-out, payment face), `CheckoutView.tsx` (full-screen, brand-forward), `screens/transaction-2c-draft/4-draft-filled.png`.

- **MUST** Two containers to choose from: the **in-thread object** (a provisional object in the newest turn) or the **full-screen configure** surface. The platform owns the object frame: provider attribution strip, provisional marker, cancel → confirm-cancel → tombstone (`DraftReservationCard.tsx:190-262`). Everything below the strip is the region.
- **MUST** Facts the user can say aloud live in intent slots (§2.5). The region writes them through `useSlot`; it does not keep private form state.
- **DEFAULT** `LedgerDraft`: rows that open the platform's `FieldSheet` (calendar, option grid), amber missing-required row (`FlightDraftCard.tsx:808-820`), brand CTA with state copy, disclosure line.
- **Freedom**: a room grid, a seat map, a date heatmap, a "who's coming" picker, a bundle builder, a request-to-book message field. Field sheets are a default picker, not the only one.
- **Region receives**: `intent`, `availability` (provider data), `theme`, `status`, `commitState`.

### 1.5 Transaction review and authorization

**EXAMPLE** `FlightDraftCard.tsx:117-332` `ApplePaySheet`, `LinkSheet`, card form, wallet default (`flightBookingStore.ts`), `StayDetailsView.tsx:496-533`.

- **MUST** Payment authorization is platform-only: lanes (Apple Pay, Link, card, wallet default), Face ID choreography, "Change" payment. No provider UI between the user and the pay confirm. The confirm is never voice-only.
- **MUST** A money-moving action carries a `disclosure` (cancellation/refund terms) rendered by the platform beneath the action; a `deposit`/`hold` is disclosed as such.
- **DEFAULT** The review summary (what you're buying, total) is platform-typeset from the intent. A provider may supply its own summary region (itinerary card, room photo + rate rules) above the lanes.
- **Freedom**: pay-now vs pay-later as a *slot* the provider defines; loyalty/points as a line in their summary. Not freedom: payment method UI, stored credentials.

### 1.6 Confirmation and the saved object

**EXAMPLE** `StayBookingReceipt.tsx` + `celebrations/StayDoor.tsx`, `ReservationReceipt.tsx` + `ClocheReveal`, `FlightBookingReceipt.tsx` + `FlightPorthole`, `ReceiptCard.tsx` (`ReceiptContent` with fulfillment), `ReceiptGalleryTicket.tsx`, `screens/transaction-2c-draft/8-receipt-turn.png`.

- **MUST** The takeover container: night material (`ReceiptCard.tsx:74`), bloom-in from the dock, a celebration **stage** region, a facts region, the provider row, and the platform's Done. Tap-to-skip after 1.2s; the stage must call `onSettled` ≤ 4.0s or the platform settles it (today's timelines run 3.5–4.55s, `celebrations/*Timeline.ts`). Reduced motion jumps to settled.
- **MUST** Every committed outcome produces a **kept object** with `title`, a time fact the home can voice ("Tonight · 7:30", "In 3 weeks"), a `fulfillment` state (`pending | confirmed | active | done | cancelled`), and ≤ 3 post-actions the assistant can run.
- **DEFAULT** Facts region typeset by the platform (22/15/14, develop-in stagger 0.09). Keepsake = the kept object at `zoom .62`, tilted, stitched into the thread (`TransactionView.tsx:132-218`). Ticket faces from the reference library.
- **Freedom**: the celebration (it is the brand's moment), the kept object's face within its bounds, a custom facts region (an itinerary, a map, a QR), post-actions ("Modify", "Add to Wallet", "Message host").

### 1.7 Home, board, project placement

**EXAMPLE** `HomeStates.tsx` Upcoming pile, `ProjectHome.tsx` card taxonomy, `TripFile.tsx` receipts/tasks, `ProjectsMoodboard.tsx`.

- **MUST** Placement, grouping, task semantics, and the relative-time voice are the platform's. The provider is present only as the kept object's face and mark. No provider modules, promotions, or notification surfaces in v1.
- **MUST** Provider state changes to a kept object (table ready, flight delayed, price dropped) arrive as **events** and surface as the platform's assistant turn carrying the object — never as provider UI in the home (§2.10).

---

## 2. Interaction contracts

These are the behaviors that make a region feel like it is inside the assistant regardless of what it looks like. Each one says how a provider fulfills it with the SDK and what the platform does in return.

| # | Contract (MUST) | Provider fulfills via | Platform does | EXAMPLE |
|---|---|---|---|---|
| 2.1 | **Origin and return.** Every expansion animates from the element the user touched and returns to it. | Marks tappable things with `useOrigin()`; may pass a `morph` hint (photo geometry). | Clip-morph 0.5s open / 0.4s close with late fade; reverse on close. | `PlaceDetailsView.tsx:19-21, 236-282`, every `originClip` |
| 2.2 | **Always dismissible.** A platform close/back exists on every container; sheets swipe down; takeovers have Done. Providers add their own, can't remove ours. | — | Renders the affordance per container type. | `sportsDetailsKit.tsx:95-139`, `CompareView` back disc |
| 2.3 | **Chrome persists.** Header and dock stay live over regions. | May register `dockCta` and `dockHint`; may request hint suppression. | Owns z-order 20/28/30/34/35/40/46-47/50 and portals; ignores provider attempts to cover it. | `VoiceControl.tsx:746-779`, `reservationFlow.tsx:39-49` |
| 2.4 | **One committing action per surface.** The action that reserves, buys, requests, or joins is registered, so the dock lane and speech can run it. Money → disclosure. | `useAction({ id, label ≤ 22, sub ≤ 32, commit: true, cost, disclosure, enabled, onRun })`. Renders its own button or lets the dock host it. | Hosts in the dock lane when `host: 'dock'`; wraps state copy (disabled reason, running); applies the draft-stop rule below. | `StayDetailsView.tsx` `setDockCta`, `GamePreviewView.tsx:338-355` punch-out |
| 2.5 | **Shared truth.** Anything the user could say aloud — dates, party, room, seat, pay-now/later — is an intent slot with a declared type, synonyms, and value grammar. Taps and speech write the same value. | Declares `slots[]` in the manifest; reads/writes with `useSlot(id)`; selection with `useSelection()`; focus with `useFocus()`. | Parses utterances against the schema (generalizing `parseReservationUtterance`); exposes `editSlot / select / open / switchProvider / commit / cancel / done` to the assistant. | `reservationFlow.tsx:107-206`, `CheckoutView.tsx:24-28` date grammar |
| 2.6 | **Draft-stop rule.** A committing action stops at a provisional object iff a required slot is missing, or money moves with no wallet default, or the provider policy is `requireConfirm`. Otherwise it completes. | Marks slots `required`; sets `policy`. | Decides instant vs draft; opens the configure container when stopping. | 8B/2F instant vs 2C draft |
| 2.7 | **Latest-turn object.** Only the newest assistant turn carries a live object; earlier ones resolve to keepsakes or tombstones. | The object region renders `mode: 'live' \| 'resolved' \| 'cancelled'`. | Appends a turn when speech changes the draft; edits in place on tap. | `TransactionView.tsx:271-335`, `StaysView.tsx:151-203` |
| 2.8 | **Required states.** Any region that depends on data renders `loading`, `empty`, `unavailable`, `error`; any action renders `disabled` with a reason. | Branches on `status` and `enabled`. | Passes `status`; the harness renders every state (§5.2). | Missing almost everywhere today — Appendix A.4 |
| 2.9 | **Attribution, not impersonation.** The provider's mark/name appear where the platform places them (chips, object strip, confirmation row, kept object). Providers never render assistant-styled prose or user bubbles, and never speak as the assistant. | Supplies `mark`, `name`. | Renders attribution; lint rejects assistant-styled text in regions. | Chip rows; `DraftReservationCard.tsx:226-262` strip |
| 2.10 | **Kept objects and events.** Committed outcomes become kept objects with fulfillment state and time facts; providers update them with events; the platform voices updates as assistant turns the user can act on. | `kept` region + `events` channel in the manifest. | Places the object (home/trip file/board); converts events to turns; runs declared post-actions. | `ReceiptCard.tsx:27-47` (`progress`, `status`, `next`, `pulse`), `TripFile.tsx` tasks |
| 2.11 | **Time and motion budgets.** Platform owns transitions between surfaces. Inside regions: state changes ≤ 600ms, no decorative loops, celebration ≤ 4.0s with skip, `reducedMotion` honored. | Uses `motion` tokens; reads `reducedMotion`. | Enforces budgets; settles celebrations. | `develop()` recipe in `*Receipt.tsx`; `useReducedMotion` in decks |
| 2.12 | **Accessible by construction.** Every interactive element has a name; hit targets ≥ 44pt; focus order follows reading order; selection exposes `aria-pressed`/`aria-selected`. | Uses `Control` primitives or supplies ARIA. | Lint + axe in the harness. | `PlaceCardStack.tsx:234-237`, chip rows |
| 2.13 | **Return to the thread.** `done` lands in the thread with the keepsake. Providers can't deep-link away or trap the user in a region. | — | Owns `done`. | `flow.dismiss()` paths |

The contracts are what the LLM is held to. A region that satisfies all thirteen can look like nothing we've built.

---

## 3. Visual principles

Grouped by what the eye reads first. Each principle lists the MUST, the DEFAULT, and the EXAMPLE.

**3.1 Type is the assistant's voice; everything else is the provider's.**
- MUST Platform type family (`globals.css:19-21`); no provider web fonts (wordmarks as SVG). Running text ≥ 11px; caps labels ≥ 10px with ≥ 0.08em tracking. Assistant prose and user bubbles are untouchable.
- DEFAULT The scale: display 24/500, title 20/700/−0.02em, heading 16/600, body 14/1.6, label 13/500, caption 12, fine 11, overline 11 caps, badge 10 caps. Providers pick weights and sizes within the scale freely; half-pixel sizes snap to steps.
- EXAMPLE `sportsDetailsKit.tsx:120-124` overline/title; `ReceiptGalleryTicket.tsx:130` stub labels.

**3.2 Light paper under frosted chrome.**
- MUST The chrome's materials (frosted island/discs, night dock and takeover, progressive-blur scrims) are platform-rendered. Text contrast ≥ 4.5:1, UI ≥ 3:1. The assistant's prose is ink on canvas.
- DEFAULT Regions sit on light paper (`#fff`/`#fcfcfc`/`#f7f6f3`), hairlines at 8–14% black, soft fills at 3–6%, shadows ≤ 0.18 alpha. Brand appears as accent: marks, rating glyphs, selected states, the committing action, pins, celebration light.
- Freedom A provider may paint a region surface in brand (a wash like `CheckoutView.tsx:40-49, 297`, a saturated panel, a dark room for a cinema-ticket brand) if contrast holds and the container's edges stay the container's. The auto-check flags brand coverage > 40% of a region as a review item, not an error.
- EXAMPLE `CheckoutView.tsx` for how a brand can own a whole surface softly; `ReceiptGalleryTicket.tsx` for brand-colored object faces.

**3.3 Rounded, continuous forms.**
- MUST Container radii are the platform's (frame 52, sheet 28, object 26 squircle, pill). Inside regions: no radius below 8 on tappable things; no sharp-cornered cards.
- DEFAULT Cards 32 squircle (`PlaceCardStack.tsx:100`), modules 18, controls 14, thumbs 15–24.
- EXAMPLE `StayCard.tsx:58`, `DraftReservationCard.tsx` squircle 26.

**3.4 Motion is physical, brief, and the platform's between surfaces.**
- MUST Contract 2.11. Entrances inside a region may not run while the container is still opening (the platform exposes `surface.entered`).
- DEFAULT `ease.standard [0.32,0.72,0,1]`, `ease.exit [0.4,0,0.2,1]`, springs sheet 340/36 · deck 300/28 · dock 280/24 · chip 380/32 · toss 190/20, `develop-in` (opacity + blur 14→0 + y 12, stagger 0.09) for staged content.
- EXAMPLE `PlaceDetailsView.tsx` photo-geometry morph; `StayDoor.tsx` celebration; `PlaceCardStack.tsx` drag paging.

**3.5 Photography first, marks small.**
- MUST Images ≥ 2× their rendered box; no essential information baked into images; marks live in discs/pills ≤ 36px except in the celebration stage and kept-object face.
- DEFAULT Media tiles 80px square or 3:2; hero 290; one hero per detail.
- EXAMPLE 8D stay hero with pager badge; `ReceiptGalleryTicket.tsx` provider lockups.

**3.6 One thing leads.**
- MUST Each surface declares a title; each surface has ≤ 1 committing action (2.4).
- DEFAULT ≤ 3 text lines on a deck card; one bold lead phrase per assistant turn (platform); sections ordered identity → trust → what you get → where → actions; "Show all" after 5 rows.
- EXAMPLE `StayDetailsView.tsx` section order; `TransactionView.tsx:625` prose lead.

**3.7 Honest urgency.**
- MUST No countdown timers, fake scarcity, or pre-checked upsells. Availability facts from data ("2 left", "usually booked") are fine and must be sourced from the provider's availability feed, not copy.
- EXAMPLE `StayDetailsView.tsx` "Rare find" banner; `FlightDraftCard.tsx:337-389` sold-out tiers.

**3.8 Copy inside regions is the provider's voice; disclosures are plain.**
- MUST Disclosures state the cancellation/refund rule with a time ("free to cancel until 5 PM Saturday"); totals include fees. The assistant's confirmation sentence is the platform's template filled from the intent.
- DEFAULT Sentence case, no exclamation points in UI labels, numerals for facts.
- EXAMPLE `CheckoutView.tsx:449`, `FlightDraftCard.tsx` "Nothing is charged yet · free cancellation for 24 hours".

---

## 4. Brand freedoms

What a provider may do, stated positively, with the bound that keeps it inside the framework.

| Freedom | Bound |
|---|---|
| Design the whole region of every surface: layout, components, hierarchy, imagery, copy | Contracts §2; principles §3 MUSTs |
| Set deck card height and media treatment | 88–300px; uniform within a deck; one tap target |
| Choose the detail structure (hero or none, sticky selectors, tabs, map-first) | Title + ≤ 1 committing action; ≤ 2 drill-ins |
| Invent configuration interactions (room grid, seat map, date heatmap, group picker, bundle builder) | Values are intent slots (2.5); required slots drive the draft stop (2.6) |
| Define slots and their grammar ("for 4", "pay at the hotel", "aisle seat") | Declared in the manifest with synonyms; types `date \| dateRange \| time \| count \| choice \| money \| text` |
| Use brand color on accents, selection, CTA, pins, and on region surfaces | Contrast; chrome untouched; > 40% coverage → review |
| Author the celebration and the kept object's face | ≤ 4.0s with skip; reduced-motion settled state; object bounds |
| Add actions anywhere (chips, rows, receipt post-actions) | ≤ 1 commits; labels ≤ 22 chars |
| Decide which surfaces to ship (discovery only; booking only; both) and which configure container (in-thread object vs full screen) | A booking experience always ends in confirmation + kept object |
| Carry provider facts into the assistant's prose and confirmation sentence | As data (title, time, price, rating), never as authored prose |
| Receive events about kept objects and declare post-actions | Surfaces as assistant turns (2.10), not provider UI in the home |
| Hand off to another provider (info → transaction) | Through a registered action; attribution switches at the hand-off |

Not available in v1: fonts, payment UI, home modules, notifications surfaces, assistant persona, covering or restyling chrome.

---

## 5. Quality evaluation

### 5.1 Enforced by runtime and SDK types
Containers (entry/exit, dismiss, detents, dock reserve, z-order, portals); chrome; payment; `useAction` requires `disclosure` when `cost ≠ 'free'`; the draft-stop rule; celebration settle/skip; `reducedMotion` and `surface.entered` flags; contrast derivation for `onBrand`; attribution rendering; `Match` is a sealed primitive.

### 5.2 Checked automatically
- **Manifest lint**: schema; slot types/synonyms present; `required` slots; one `commit` action per surface; disclosure text when money moves; kept-object fields; event declarations.
- **Code lint** (regions): import allowlist (`@secrets/ui`, `react`, `framer-motion`); forbidden `position: fixed`, `z-index`, `createPortal`, `backdrop-filter`, `@font-face`, network calls, timers > 4s; no assistant-styled class patterns; min font sizes; radius floors; shadow alpha.
- **Render harness** (extends `scripts/*-check.mjs`): every region in every `status` and `mode`; every container at each detent and dock shape; 393×852 and 375×667 with insets 0 and 59/34; axe pass; contrast; motion budgets measured; brand-coverage ratio; image resolution.
- **Text lint**: label lengths; urgency patterns (countdown, "hurry", "only today"); disclosure has a time.

### 5.3 Evaluated — the belonging/distinctiveness rubric
Scored by reviewers (and an LLM judge calibrated on the prototypes) against the test sentence. Anchors are prototypes.

| Axis | Question | 1 | 3 | 5 (anchor) |
|---|---|---|---|---|
| Belonging | With the chrome visible, does anything jar against a neighboring prototype surface? (**seam test**: place the generated surface in a thread beside 8D and 2C) | Different type, hard corners, hidden dock | Fits but a few off-scale sizes or heavy shadows | 8D stays detail: reads as one product |
| Distinctiveness | With the provider mark masked, can a reviewer name the provider from the region alone? (**swap test**) | Only the color changed | Layout differs, interactions generic | 6B tickets: each face is unmistakably its brand |
| Hierarchy & density | Does one thing lead; can the user act in one glance? | Three CTAs, no title | Clear but crowded | 2C draft card |
| Imagery & motion taste | Photography-first; motion brief and physical | Logo heroes, looping effects | Static but fine | 8D hero pager; stay door |
| Assistant-addressability | Can every fact the UI shows be changed by voice and does it reflect? | Private form state | Most slots speakable | 2A follow-up pill + 2C ledger |
| Completeness | All states present and sensible | Spinner only | Loading and error, no empty | 2H missing-required row |

Ship bar for a generated experience: belonging ≥ 4, distinctiveness ≥ 3, every other axis ≥ 3, zero 5.1/5.2 failures.

---

## 6. Generation: what the LLM gets and what it returns

**Inputs**
1. This document's §1–§4 compressed to ~3 pages (boundaries, contracts, principles, freedoms).
2. SDK typings: region interfaces, hooks (`useIntent`, `useSlot`, `useSelection`, `useFocus`, `useAction`, `useSurface`, `useTheme`, `useEvents`), primitives (`Text`, `Surface`, `Control`, `Media`, `Map`, `Match`, `Stars`, `Ledger`, `Banner`, `Disclosure`, `motion`).
3. The reference library as code + screenshots: `PhotoHeroDetail`, `LedgerDraft`, `MapList`, ticket faces, celebrations — as examples to adapt or ignore.
4. The provider brief: identity, roles (`info`, `txn`, both), domain entity schema and the provider's field mapping, policies, voice notes, assets, and the description of the experience they want.
5. The rubric (§5.3) and the harness output format, so the model can self-check.

**Output**
- `manifest.json` — identity and theme, roles, surfaces included, slot schema with synonyms, actions (one `commit` per surface), policies, kept-object definition, events, post-actions.
- Region modules (TSX) — one per surface the provider ships, default-importing the reference composition where they don't want to diverge.

**Why code-first regions with a declarative manifest.** A declarative-only output can describe layouts we already imagined; the brief here is layouts we haven't. Code-only output loses the orchestration facts the platform needs (slots, actions, policy, events) to run speech, the draft stop, the dock lane, and the home — exactly the facts that kept drifting into hardcoding in the prototypes (`'opentable'` in six files, restaurant slots stuffed with stay data). So: the manifest carries everything the *platform* must know; code carries everything the *user* sees inside regions; containers and chrome are never generated.

**Violation response.** The tool returns errors with fixes and re-renders through the harness. Representative messages:

```
✖ chrome/dock-hidden            detail region sets overflow on the container — remove; use useSurface().dockReserve
✖ contract/commit-count         detail declares 2 commit actions ("Reserve", "Request to book") — one commits;
                                 model the other as a slot choice or a second surface
✖ contract/private-state        roomType held in useState — declare slot "room" (choice) and use useSlot("room")
✖ principle/font-face           @font-face "Expedia Sans" — not allowed; wordmark as SVG
✖ principle/urgency             "Hurry — 3 people are looking" — remove; availability facts only, sourced from data
⚠ principle/brand-coverage      configure region 62% brand surface — review item
```

---

## 7. Two providers, one ask, different experiences

Ask: *"Find a place in LA for May 22–26 for 4."* Both providers play both roles. Same chrome, same thread, same chips, same morph, same payment, same takeover container, same keepsake placement. Everything inside the regions differs.

| Surface | Airbnb (generated) | Expedia (generated) | Shared (platform) |
|---|---|---|---|
| Shared results | `card.height 236`: full-bleed photo with an in-card pager dots strip, "Guest favorite" laurel, title and "4 nights · $3,400" in white on a gradient, `<Match>` top-left | `card.height 96`: price first in 20/700 with "Member price" tag, strikethrough rack rate, star row, "Free cancellation" check, thumbnail right, `<Match>` right edge | Bubble, prose, chip row (Airbnb · Vrbo · Expedia), deck physics, View More |
| Full results | Map-first: pins are photo thumbnails; the list is a horizontal strip of the tall cards riding the half detent | List-first with a sort bar (Price · Guest rating · Distance) and a "Map" toggle chip; rows dense; pins are prices | Sheet, detents, back disc, chip row, dock reserve |
| Detail | Hero pager (290), host card with "Superhost · 6 yrs", "What makes this place special" prose, sleeping arrangements, amenities grid, map with coral pin; **flexible dates** control: `dateRange` slot with "Weekend / Week / Month" presets and month chips (not our calendar) | No hero; a sticky **room-type grid** at top (`room` slot: Standard · Deluxe · Suite with per-room price delta and "2 rooms left" from availability), photos per room, rate rules per room, "One Key" points line, map below | Morph in/out, close, scroll, dock, focus; `title`; one commit action each |
| Configure | Inline object: `policy.requireConfirm: true` → **Request to book** with a message-to-host text slot, "You won't be charged until the host accepts" disclosure, hold shown as `cost: 'hold'` | Inline object: ledger of dates · room · guests plus a `payTiming` choice slot (Pay now −$120 · Pay at property), refundable toggle, points applied line | Object frame with attribution strip, provisional marker, cancel/tombstone, draft-stop rule, field sheets for whatever the provider didn't replace |
| Review & authorize | Platform summary + Apple Pay; dock lane "Request to book · $3,400 hold" | Expedia summary region: room photo, rate rules, total with taxes, "Pay at property" badge; Apple Pay or card | Payment lanes, Face ID, disclosure line, Change payment |
| Confirmation | Stage: `StayDoor` under coral/gold glow; facts: "Request sent — Fernanda usually replies within an hour"; kept object `fulfillment: 'pending'` | Stage: itinerary card unfolds (dates rail, room, confirmation #); facts region replaced by the itinerary; kept object `confirmed` with "Pay at property · $3,520" | Night material, Done, skip, provider row, keepsake stitch, home placement |
| Events | Host accepts → assistant turn: "Fernanda accepted — you're set for May 22." Object flips to `confirmed`, door celebration plays in the turn (small) | Price drop on the same room → turn offering "Rebook at $3,160?" with a `commit` action | Event → turn conversion; post-actions |

Seam test: the two experiences share header, dock, bubble, chips, pay sheet, Done, and keepsake; the generated regions differ in height (236 vs 96), material (photo-led vs price-led), structure (hero pager vs sticky room grid), interactions (flexible dates vs pay timing), and confirmation (door vs itinerary). Swap test: with marks masked, the coral laurel + host prose vs. the member price + room grid identify each provider. Both pass; neither reused a prototype layout wholesale.

Two of the interactions above — flexible-date presets and the sticky room grid — were never prototyped. They needed no new platform component: each is a region composition writing a declared slot (`dateRange`, `room`), and the draft stop, speech ("make it the suite", "the whole week"), dock lane, and confirmation all worked off the slot schema.

---

## 8. An interaction we haven't prototyped: OpenTable waitlist

Brief: *"When the time they want isn't available, let them join our waitlist for a window. We hold a table for 10 minutes when one opens."*

How it lands, step by step, with what already covers it:

1. **Discovery** (Yelp, info role) is untouched. Yelp's detail region registers its hand-off action "Get reservation" → OpenTable (`useAction({ commit: true, handoff: 'opentable' })`). Attribution switches at the tap (2.9; EXAMPLE `GamePreviewView.tsx:338-355`).
2. **Configure** (OpenTable region): availability for Saturday 7:30 returns none. The region shows the three nearest times *and* a "Join waitlist · 7–8 PM" option. Nothing new: `time` is a `choice` slot whose options come from availability; the waitlist is one more option with `kind: 'window'`. The committing action's label follows the selection ("Join waitlist" vs "Confirm reservation"). Disclosure: "We'll hold a table for 10 minutes when one opens." `cost: 'free'` → no payment. Speech: "put me on the waitlist for 7 to 8" writes the same slot (2.5).
3. **Confirmation**: takeover plays OpenTable's celebration (a pager-style "You're on the list" stage, ≤ 4s). Kept object: `fulfillment: 'pending'`, time fact "Saturday · 7–8 PM window", post-actions "Leave waitlist", "Change window". `ReceiptCard.tsx:27-47` already models `pending`/`pulse`/`next`; the home voices "Waiting on a table at Valette · Saturday".
4. **Event**: a table opens → OpenTable sends `offer { time: '7:45 PM', holdUntil }`. The platform appends an assistant turn carrying the object in `offered` state with the 10-minute hold shown by the platform (not a provider countdown — the hold is a fact of the offer, rendered by the platform's time voice, 3.7). The turn's object has one commit action "Take it" and a post-action "Pass". "Take it" → `confirmed`, keepsake updates, done.
5. **Expiry**: no action → object returns to `pending` with a turn "That table went to someone else — still on the list."

What had to exist: contracts 2.4, 2.5, 2.6, 2.10 and the kept-object states. No new container, component, or template. The only platform work is the event-to-turn runtime that 2.10 already requires for flights and rides.

**Where the framework would have to change (and how we'd know).** Airbnb "split stay" (two listings across the dates) and Expedia "bundle flight + hotel" both need an intent that references *two entities*. `Intent.entity` is singular today; the fix is `entities[]` with per-entity slots — a **contract-level** change, versioned in the manifest schema, not a component. That is the signal to watch for: a provider request that can't be expressed in the manifest means the contract needs a revision; a request that can't be *drawn* with the reference library means nothing — they draw it.

---

## 9. Decisions needing design or product input

Platform-level only; nothing here constrains provider layouts.

1. Match number: shown at all, and in which style (`MatchStyleProvider` 7A–7J)? Determines whether `<Match>` is a MUST in shared results.
2. Confirmation ownership when information ≠ transaction provider: proposed transaction provider (today 8B uses the information provider, `TransactionView.tsx:477`).
3. Brand surfaces: is > 40% brand coverage of a region allowed after review, or capped?
4. Dark regions: may a provider's region be dark (cinema, nightlife) under our light chrome?
5. Home model for v1: Upcoming pile + project cards vs moodboard.
6. Composer direction: standard orb vs the `demo/` voice pill + feedback sheet.
7. Multi-provider pins on one map.
8. Multi-entity intents (split stay, bundles): v1 or v1.1.
9. Event → turn runtime: delivery, batching, quiet hours.
10. Disclosure sourcing: provider-authored text vs platform template with parameters; legal review.
11. Device scope beyond the 393 frame: small phones, tablet, desktop, dynamic type.
12. Post-booking modify/cancel: platform flow or provider region.

---

## 10. Implementation sequence

**Phase 0 — Make the containers real (1–2 weeks).** Convert `DetailSurface`, the results sheet, the draft frame, the takeover, and the thread's object slot from templates into containers that render a `region` child and expose `useSurface()`. Extract tokens (`theme.css`, `motion.ts`; retire 29 `EASE` copies) and the reference library (`PhotoHeroDetail`, `LedgerDraft`, `MapList`, tickets, celebrations) as compositions built *on* the containers. Prove it by re-rendering 8D, 2C, 2E, 8C unchanged through the harness.

**Phase 1 — Contracts (1–2 weeks).** `Intent` with a provider-declared slot schema replacing `reservationFlow` slots and the four singleton stores; `useAction` with the draft-stop rule and disclosures; `useSlot/useSelection/useFocus`; kept-object states and the event → turn runtime; `status`/`reducedMotion`/`entered` flags; `failed` stage and celebration skip.

**Phase 2 — SDK and generation bundle (2 weeks).** `@secrets/ui` with primitives and typed region interfaces; manifest schema + lint; code lint + import allowlist + sandbox; render harness over states/detents/devices; the ~3-page rules bundle; rubric and LLM-judge calibration on prototypes.

**Phase 3 — Divergence pilot (2 weeks).** Generate Airbnb and Expedia (§7) and OpenTable with waitlist (§8) from briefs. Score with §5.3. The pilot passes when both stays experiences clear the ship bar *and* reviewers can tell them apart with marks masked; it fails usefully if the generated regions converge on the reference library — that would mean the bundle over-weights examples.

---

## Appendix A — Inventory (from the audit)

Where the current code stands. Labels: **[C]** consistent · **[I]** inconsistent · **[P]** proposed rule.

### A.1 Tokens
| Family | Observed | Where |
|---|---|---|
| Color | `--color-ink #0d0d0d / -secondary #636363 / -tertiary #969696`, hairlines 8/14%, surfaces 72/92% white (`globals.css:3-22`) [C]; ~15 untokenized values (`#0a0a0a`, `#171717`, `#717375`, `#fcfcfc`, `#f7f6f3`, `#17141b`, `rgba(20,16,28,…)`, radial night gradient ×6) [I] | `StayCard.tsx:82,93`, `PlaceDetailsView.tsx:249,383,414`, `CompareView.tsx:419`, `VoiceControl.tsx:80`, `*Receipt.tsx`, `ReceiptCard.tsx:74` |
| Type | System stack, body tracking −0.01em; **36 distinct sizes**, 8 half-pixel [I]; stable roles: 24/500 hero, 20/700 title, 16/600 object, 14 prose, 13 bubble, 12 meta, 11 caption, 10.5 fine, 11 overline, 10 badge, 9.5 stub | `PlaceDetailsView.tsx:321,376`, `sportsDetailsKit.tsx:120-124`, `ReceiptCard.tsx:96`, `TransactionView.tsx:598,625`, `ReceiptGalleryTicket.tsx:130` |
| Spacing | thread `px-4`, sheets `px-5`; safe areas `max(env, 22px)` / `max(env, 14px)` (`MobileAppShell.tsx:60-61`) [C]; dock reserve 150/160/170/184 + thread 190/220 [I] | `TransactionView.tsx:520`, `PlaceDetailsView.tsx:435`, `StayDetailsView.tsx:299`, `sportsDetailsKit.tsx:86` |
| Radii | **20 distinct**; frame 52, card 32 (squircle for places, plain for stays), sheet 28, object 26, ticket 28, ledger 16, control 14, module 18, project card 24 | `PlaceCardStack.tsx:100`, `StayCard.tsx:58` |
| Elevation | frosted chrome `border-white bg-[rgba(250,250,250,.7-.9)] blur 12 shadow 0 2px 40px .10` [C]; card rest `.10` vs `.07` [I]; raised `0 14px 30px rgba(20,16,28,.14)`; sheet `0 -18px 50px -20px .35`; night `0 18px 28px .32` | island, back discs, `PlaceCardStack`, `StayCard`, sheets |
| Motion | `EASE [0.32,0.72,0,1]` in **29 files**, `CLOSE_EASE` in 9 [I]; springs 340/36 · 300/28 · 280/24 · 380/32 · 190/20; open .5 / close .4; develop-in blur 14→0 y 12 stagger .09; celebration `textIn` 3.5–4.55s; reduced-motion CSS kill-switch (`globals.css:45-53`) | `PlaceDetailsView.tsx:19-21`, `celebrations/*Timeline.ts` |

### A.2 Components and copies
Provider chips ×5 (`TransactionView.tsx:52`, `staysData.tsx:106`, `FlightTicket.tsx:258`, `sportsData.tsx:239`, `ticketData.tsx:286`) · decks ×3 · View More pill ×4 (`SportsView.tsx:83`…) · `TypingDots` ×4 · keepsake ×4 (`TransactionView.tsx:133`, `StaysView.tsx:62`…) · cancelled artifact ×2 · confirmation chassis ×5 · results sheet ×2 (`CompareView`/`StaysListView`) · detail anatomies ×2 (places 376 hero/back disc vs kit 290/196/header X) · card materials ×2 (frosted squircle vs white) · forks: `receipt/` (5 files, up to 850 lines diverged), `demo/VoiceControl.tsx` (320 lines), `demo/ProjectsMoodboard.tsx` (identical). The only extracted kit is `sportsDetailsKit.tsx` (DetailSurface, SheetHeader, ActionChips, PunchOutChip/Row, Banner, BlockTitle, Segmented).

### A.3 Hardcoded provider assumptions
OpenTable as the transaction provider: `DraftReservationCard.tsx:102`, `InlineConfirmCard.tsx:130`, `CheckoutView.tsx:254,449`, `ReceiptCard.tsx:163`, `TransactionView.tsx:399,632,769`. Confirmation codes per provider `placeBookingStore.ts:21-25`. 8B brands the celebration by the *information* provider (`TransactionView.tsx:477`). Restaurant-shaped slots carry stay/flight data (`StaysView.tsx:200-203`). Default "Saturday, Jul 25 / 7:30 PM / 2" in six files; "free to cancel until 5 PM" in four.

### A.4 States present vs missing
Present: TypingDots; "Booking…"/"Confirming…"; Face ID scanning; Link code; disabled CTA with reason; brand-filled selection; flight date unavailable → alternatives and sold-out tiers (`FlightDraftCard.tsx:337-389`); amber missing-required (`:808-820`); mic error (`useVoiceInput.ts:112`); cancelled tombstone; first-run `EmptyState`. Missing: skeletons; zero results; payment declined; booking failed after pay; availability/price changed at review; provider down; offline; location permission; post-booking modify/cancel; celebration skip.

### A.5 Behaviors worth keeping as-is
Turn anatomy and latest-turn rule (`TransactionView.tsx:271-335`); clip-morph from origin with photo geometry (`PlaceDetailsView.tsx:236-282`); detented sheets with hide-on-scroll filters (`StaysListView.tsx:229-230, 276-284`); shared provider state between thread and sheet (`CompareView.tsx:14-16`); orb hint suppression under surfaces (`StaysListView.tsx:208-212`); speech and tap writing one slot grammar (`reservationFlow.tsx:107-206`, `CheckoutView.tsx:24-28`); dock lane for the committing action (`VoiceControl.tsx:746-779`); payment as a platform lane (`FlightDraftCard.tsx:117-332`); the info → transaction punch-out (`GamePreviewView.tsx:338-355`); kept-object fulfillment fields (`ReceiptCard.tsx:27-47`); match as "our number" (`data.ts:33-35`); the z-order 20/28/30/34/35/40/46-47/50 and portal targets.
