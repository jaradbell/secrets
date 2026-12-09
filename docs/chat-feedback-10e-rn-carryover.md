# Chat Feedback 10E — Utterance Echo on Decide — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- **This direction deliberately extends the spec.** For a **voice turn answered ephemerally on Decide**, the working status presents **inside the ephemeral reply card** (beneath the heard-utterance header), and the card is up **from working-start**, not reply-start. That extends, for this arc only: `chat.in-dock-status` (status lives in the capsule; the reply card appears at reply), `chat.status-vs-body` (never status in a card), the `active` slot of `chat.ephemeral-priority`, and the `floating-ephemeral` contract's card layout (no heard-utterance header or status slot exists today). **Extend those records in the same change** (a new rule or exceptions naming the voice-on-Decide utterance-echo card). Do not bend 10E back into status-in-stadium-then-card to keep the gate green, do not silently violate, and never demote a resolved rule. `ia.decide-short-vs-long` already blesses the surface itself (short answer → ephemeral over Decide) — that rule is a pass, not a change.

### Do not "fix" (closed list — the RN agent must not tidy these)

- The card arrives at **working-start** (the beat the utterance settles), not at reply-arrival. The heard words and the working shimmer share the card from its first frame.
- The heard utterance is **verbatim and quoted** ("…"), one visual block under a sentence-case label ("What I heard") — never a paraphrase, never title-case, never all-caps.
- Utterance copy is **dimmed relative to the reply** (0.65 vs full foreground) and the label dimmer still (0.45). The hierarchy label < utterance < reply is the read-order contract.
- The agent glyph inside the card is **26 px, inline at the left of the status row** — not the 40 px centered crest of the destination's grown reply card. It stays seated through working → reply, morphing thinking → responding in place (450 ms dot blend); it never unmounts mid-arc.
- Hairline divider between the heard block and the answer block (1 px, foreground at 0.12).
- While listening, **nothing floats and no transcript shows** — the orb's waveform riding the live level is the whole feedback. The designer explicitly removed a floating live-transcript pill in iteration; do not reintroduce one.
- Card entry is a bottom-anchored bloom: scale 0.3 → 1, y 14 → 0, transform origin ≈ 50% / 82%, spring 260 / 26. Melt: fade + scale → 0.92 + y +14 over 260 ms.
- Bloom spring stiffness **260 stays 260** — do not tidy to the destination ephemeral spring's 280.
- Utterance type size **15 stays 15** (Gap / literal) — do not tidy to 14 or 16.
- Status beats wait-swap (exit completes before enter; never two lines). Status copy one line, italic, weight 500, shimmering.
- Reply word develop-in (per-word fade over 300 ms) — do not drop the opacity-only reveal.
- Reply copy sits below the status row (12 px gap), never replacing the heard block — the utterance stays pinned until the melt.
- The decide surface stays **fully live** beneath the whole arc (sheet drags, chips re-rank). The card never locks or scrims the backdrop (`overlay.decide-composite-no-backdrop` grammar).

### Inexpressible on native (web techniques in the prototype — carry the intent, not the technique)

1. Hex / rgba literals in components — all color goes through `className` or `THEME`.
2. `hsl()` in `style` — the native renderer drops it silently. `color.voice.orb`'s `$value` is hsl; its JS-safe sibling is the rgb `voiceOrbSkia` THEME key. Never paint with `THEME.voiceOrb`.
3. Function-form `style` on a NativeWind Pressable.
4. CSS `background-clip: text` (the prototype's shimmer mechanism). Carry the two-tone shimmer intent; the destination already has an equivalent status shimmer.
5. CSS `filter: blur()` on text (status swap 5 px, reply word reveal 3 px). Carry the soft develop-in intent; native text cannot paint a filter.
6. Clip + shadow on one view (the prototype's card). On native, shadow lives outside the clipping view (`surface.shadow-outside-clip`).

---

## Synopsis

On Decide there is no thread, so a voice turn gets an ephemeral answer with no echo of what speech recognition understood. 10E injects the heard utterance into the ephemeral reply surface itself. While listening, nothing floats: the orb's waveform riding the live mic level is the only feedback (the designer explicitly removed a floating transcript pill). When the utterance settles, the dark ephemeral card comes up at working-start, not reply-start, structured as three blocks: a quiet "What I heard" label over the user's words verbatim in quotes; a hairline; then the agent's particle glyph seated inline with the shimmering status beat. When the reply arrives the same card keeps everything in place — the glyph morphs thinking → responding where it sits and the answer streams in beneath, word by word. After a reading hold (or the X) the card melts and Decide is exactly as it was. The card carrying working status (and the utterance header) deliberately extends the in-dock status grammar for voice turns on Decide; the decide surface stays fully live beneath the whole arc.

---

## Source

| | |
| --- | --- |
| Hash route | `/#chat-feedback-10e` |
| `id` / `tag` / `label` | `chat-feedback-10e` / `10E` / `Utterance Echo` |
| `ambient` | `composer` (irrelevant here — the decide backdrop is full-bleed) |
| Named interaction | The voice-utterance-echo ephemeral arc over the decide surface (listening → card-with-heard-words working → reply → melt) |
| Design-spec | `/Users/jaradbell/NewTechCo/design-spec`, pinned `spec-manifest.version` **0.7.1** |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx` (registry entry, tag 10E)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/chatfeedback/ChatFeedbackEcho.tsx` (the whole arc)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/chatfeedback/ChatFeedbackStage.tsx` (shared `ShimmerText`, `StreamedText`, X glyph)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/voice/VoiceGlyph.tsx` (continuous dot glyph; same verb set as the destination glyph)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/CompareView.tsx` (the decide backdrop — host context only, out of scope)

---

## Principles (do not break)

1. **The echo is the point.** On a threadless decide surface, the user must see exactly what speech recognition understood — verbatim, quoted — inside the very surface that answers it. Never a paraphrase; never omitted.
2. **One card, three blocks, present from working-start.** Heard header (label + quoted utterance) → hairline → agent row (particles + one status line) → reply. The card surface persists while its content develops; blocks are added, never swapped wholesale.
3. **Status rides the card on this arc** (deliberate extension of `chat.in-dock-status` / `chat.status-vs-body` for voice turns on Decide — see the banner). Hold-hints and default banners keep the existing floating grammar; typed turns keep whatever the destination does today.
4. **Nothing floats while listening.** The orb's waveform riding the live mic level is the whole capture feedback. No transcript pill, no partials surface. (The destination's existing in-dock "Listening…" copy per `chat.hold-to-listen` is compatible — it lives in the capsule, not afloat.)
5. **Glyph continuity inside the card.** One continuously animated dot glyph sits inline in the agent row through the whole answer — thinking orbits while working, travelling-wave ring while responding — morphing verbs in place over 450 ms. It never freezes, steps, or unmounts mid-arc (except under reduced motion, where it holds a frame).
6. **Ephemeral means the decide surface is untouched.** The card melts and Decide is exactly as it was — no local record, no layout shift. Per `ia.decide-short-vs-long` the turn is still captured into the Do conversation in the background; the X settles ("done reading"), it never discards the answer (`ia.no-dead-affordances`).
7. **The backdrop stays live.** Sheet drags between snaps, provider chips re-rank, sorts toggle — all of it under the arc. The card stacks above the decide sheet and dock per `overlay.chat-actions-above-sheets`; no scrim ever appears over the map (`overlay.decide-composite-no-backdrop`).
8. **One status line at a time.** Wait-swap between beats; italic, weight 500, shimmering between the two foreground tones while live.
9. Spec rules that govern unchanged: `chat.body-dismiss` (stream + reading-hold clock on the card), `chat.hold-to-listen` (250 ms hold threshold; prototype tap-to-run is harness), `motion.reduced-opacity-only`, `color.scheme-required` + `color.lightness-reflection` (the ink inverts across schemes), `a11y.labelled-pressable`, `a11y.dynamic-type-cap` (1.35 on all card copy), `control.pressed-feedback`, `ia.decide-scoped-in-do` (Decide stays anchored to a Do conversation).

---

## Interaction paradigm

Perceptible state machine (the dock + ephemeral card own the moment; the decide surface never presents voice feedback):

```
idle        orb (dock size), glyph idle ring, flanking discs present;
            decide surface fully interactive
  │  voice turn (destination: hold ≥250ms per chat.hold-to-listen;
  │  prototype tap-to-run is harness scripting)
  ▼
listening   orb glyph → rolling waveform riding the live mic level;
            discs stay; NOTHING floats; no transcript anywhere
  │  utterance settles (recognizer final)
  ▼
working     ephemeral card blooms bottom-anchored above the dock,
            already carrying: "What I heard" label + the utterance
            verbatim in quotes + hairline + agent row (glyph thinking,
            one shimmering status line); discs retract; X top-right
  │  reply arrives
  ▼
reply       same card, same blocks: glyph morphs to responding in place,
            status line exits, reply streams word-by-word below the
            agent row; utterance stays pinned
  │  reading hold elapses, or X tapped
  ▼
settle      card melts; discs return; decide surface untouched;
            the turn lands in the Do conversation in the background
            (ia.decide-short-vs-long) — not on Decide
```

- **Ownership:** the ephemeral card is the single feedback surface for heard-utterance, busy, and reply on this arc. Nothing else floats. It presents above the decide results sheet and **covers the dock seat** (`overlay.chat-actions-above-sheets` order; no scrim per `overlay.decide-composite-no-backdrop`). The decide sheet, map, pins, and chips never change state because of the arc. (The prototype renders the card in-tree over the sheet — no portal; ownership carries regardless of how the destination stacks it.)
- **Press contract:** at `idle` the orb is the voice affordance — destination hold-to-listen applies (250 ms; shorter press → hold-hint pill, unchanged grammar). During `listening`/`working` the orb is inert to new runs. On the card: X settles immediately at any time from working on (stream stops if mid-reply; the full text still lands in Do). The destination's existing card-body-tap-to-settle stays if present; do not invent a new gesture. Pressed feedback is opacity per `control.pressed-feedback` (0.8; the prototype's 0.6 X and 0.95 orb scale are web fits).
- **Long replies / domain shifts:** out of this arc — `ia.decide-short-vs-long` routes them back to Do with explicit feedback. 10E covers the short, spoken-friendly answer only.
- **Typed turns on Decide:** not covered by the prototype; keep the destination's existing grammar (there is no "What I heard" block for typed input — the user saw their own keystrokes).
- **Reduced motion:** every enter/exit becomes opacity-only ~200 ms; no bloom, no stream stagger, no wait-swap offsets; glyph holds a frame (`motion.reduced-opacity-only`).

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. **Spec token** is a `tokens.json` path when the value matches, else `Gap (resolve in destination)`. **RN expression** is NativeWind `className`, a bound `THEME` key (color props), or `StyleSheet` (layout) — empty when Spec token is Gap. Do not invent token ids. Do not paste hex into RN. Do not snap distinctive sizes onto a nearby token. Do not put color in `style`.

Contract layout values cited below (`chat-actions.layout.*`, `floating-ephemeral.layout.*`) are **component-contract facts**, not `tokens.json` paths — bind them through the contract, not by restating numbers.

### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Orb diameter / dock row | 72 px | — | — | Gap — provenance only. Destination dock is `chat-actions.layout` rowHeight 82, sideButton 56, gap 16, glyph 35; the carryover does not resize the dock. |
| Flanking disc size / gap | 43 px / 16 px | — | — | Gap — provenance only; keep destination discs (56 / 16). Discs retract while the card is up and return on settle (grammar carries). |
| Orb glyph size | 30 px | — | — | Gap — provenance; destination glyph is 35 (`chat-actions.layout.glyph` / `dimension.size.voiceGlyph`). |
| Card side inset | 16 px | `dimension.space.chatActionsX` (16) | `StyleSheet` | Equals `chat-actions.layout.replyCardInset` (16) — same fact in the contract. |
| Card bottom inset | safe-bottom + 16 px | — | — | Gap — literal 16 above safe area; the destination's dock-band math (`space.dock-clearance`) owns the exact seat. |
| Card corner radius | **32 px** | `chat-actions.layout.replyCardRadius` (32 — contract fact, not `tokens.json`) | `StyleSheet` | Bind through the contract. Do not bind `radius.faceUpHero` (32 — wrong role) or `radius.ephemeralCard` (24 — the old floating card). |
| Card max height | 44% of frame | — | — | Gap — demo-copy fit, not a cap decision. The destination's reply card caps at `chat-actions.layout.replyCardMaxHeightRatio` (0.29) and the floating card at 160 px — **both may clip utterance + status + reply**. The heard block adds ~64 px over a reply-only card; resolve a cap that fits the three blocks in destination. Do not carry 44%. |
| Card content padding | 24 side / 20 top / 24 bottom | — | — | Gap — literals. Reply copy clears the X: right clearance ≈ 56 at the top of the card (X column); the reply block sits below the X's row, so only the heard block competes with it. |
| Label → utterance gap | 4 px | — | — | Gap — literal. |
| Heard block → divider / divider → agent row | 16 px / 16 px | — | — | Gap — literals (`mt-4` / `pt-4`). |
| Divider | 1 px hairline | `dimension.space.hairline` (1) | `StyleSheet` | Paint is a Gap (see Color). |
| Agent row: glyph size | 26 px | — | — | Gap — **26 is distinctive** (inline row seat, not the destination's 40 px centered crest, `chat-actions.layout.replyCardGlyph`). Stays literal. |
| Agent row: glyph → status gap | 10 px | `chat-actions.layout.workingCopyGap` (10 — contract fact) | `StyleSheet` | Same fact as the in-dock working row; bind through the contract. |
| Agent row → reply gap | 12 px | — | — | Gap — literal. |
| X dismiss target | 36 px visual, top/right inset 14 px | — | — | Gap — give the X ≥44 effective target via hit slop (`space.min-hit-target`, underspecified — honored, not resolved). |

### Typography

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| "What I heard" label | 12 px, weight 500, sentence case | `dimension.type.xs` (12) + `fontWeight.medium` (500) | `className` | Sentence case is a content fact — never uppercase, never tracking. |
| Heard utterance | 15 px, leading-snug, quoted | — | — | Gap — 15 sits between `type.sm` (14) and `type.body` (16). Record 15; resolve in destination. The quotes ("…") are content, not decoration — keep them. |
| Status copy | 13 px, weight 500, italic, one line | `chat-actions.layout.workingCopyFontSize` (13 — contract fact) + `fontWeight.medium` (500) | size via `StyleSheet` against the contract; weight via `className` | Do not invent a 13 `type.*` token and do not bind `type.navIsland` (13 — wrong role). Italic + single-line carry. |
| Reply body | 15 px / line-height 1.45 | — | — | Gap — prototype fit. The reply slot is governed by the `type.body-16` rule and the destination card grammar; follow the rule for the slot. Do not introduce a 15 token. |
| Dynamic type cap | — (web) | `number.maxFontSizeMultiplier` (1.35) | component prop | All card copy (label, utterance, status, reply) — `a11y.dynamic-type-cap`. |

### Color and material

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Card / orb / disc material (one ink) | `#17141b` | `color.voice.orb` — mapped by **role** (the voice surface's own material; settled in the 10D carryover) | `className` via the bound fill utility (look up the binding — currently `bg-voice-orb`). JS fill/shadow props: `THEME.voiceOrbSkia` (rgb) — **never** `THEME.voiceOrb` (hsl string, native no-op) | Prototype hex exactly equals `color.surface.invertedMid` (#17141B) — wrong role, scheme-exempt; do not bind it. Role + `color.lightness-reflection` win. |
| Reply copy / glyph dots on ink | `#f5f2fa` | `color.voice.orbForegroundSkia` (#F5F2FA) | `className` via the destination's bound text utility for copy (look up the binding — it binds the hsl `orbForeground`, #F5F1F8, one step off the Skia rgb; that split already exists in destination, keep it); the `orbForegroundSkia` THEME key for JS color props | Do not bind the hsl sibling `color.voice.orbForeground` (#F5F1F8) as the measured value. |
| Shimmer muted stop | `rgba(245,242,250,0.55)` | `color.voice.orbForegroundMuted` (#F5F2FA8C) | `THEME.voiceOrbForegroundMuted` | |
| "What I heard" label | foreground at **0.45** | — | — | Gap — no 0.45 token (`orbForegroundMuted` is 0.55 — close, wrong step; do not snap). The three-step hierarchy 0.45 < 0.65 < 1.0 is the designer fact; resolve the steps in destination. |
| Heard utterance | foreground at **0.65** | — | — | Gap — same hierarchy fact as above. |
| Divider | foreground at 0.12, 1 px | — | — | Gap — no matching hairline-on-ink token (`border.peekHairline` is ink-on-light, wrong role). |
| X glyph stroke | `rgba(245,242,250,0.8)`, 1.6 px | — | — | Gap — the destination's card X paints full `orbForegroundSkia`; prefer that (labeled continuity). Do not invent a 0.8 token. |
| Card shadow | `0 28px 70px −24px rgba(10,8,14,0.7)` | — | — | Gap — matches no `shadow.*` token. The ink/decide-sheet contrast is the load-bearing material; drop unless destination wants it. If destination decides to keep one, a token must exist first, and the shadow must live outside the clipping view (`surface.shadow-outside-clip`) — the prototype's same-node clip+shadow cannot port. |
| Decide backdrop (map, sheet, pins, chips) | — | — | — | Out of scope — the destination already owns the Decide composite (`overlay.decide-composite-no-backdrop`, `result-card`, `provider-chip-bar` contracts). Host context only. |

### Motion intent

Record of duration, delay, from/to, transform origin, easing character or measured curve, spring stiffness/damping as written in the prototype, and **what must not animate**. No animation libraries or RN APIs named.

| Role | Prototype | Notes |
| --- | --- | --- |
| Listening waveform | orb glyph → rolling waveform; amplitude rides the live mic level (prototype simulates level 0.2–0.75 at 95 ms — harness; destination has the real level) | The only listening feedback. No pill, no transcript. |
| Utterance pacing | 380 ms lead-in + 175 ms/word + 620 ms settle hold before the card | Harness stand-in for real speech + recognizer finalization. Carry the **beat**: the card appears when the utterance settles, after a readable pause — not on release, not on first partial. |
| Card bloom | scale 0.3 → 1, y 14 → 0, opacity 1 throughout; spring 260 / 26; transform origin ≈ 50% / 82% (bottom-anchored, growing out of the dock) | Distinctive — the bloom reads as the dock exhaling the card. Destination's floating-ephemeral enter (y 10, scale 0.97, spring 280/26/0.85) is a different, smaller gesture; do not substitute it silently. See Open questions → resolved in Grill resolutions (entry grammar). |
| Card content at bloom | heard block + agent row are present from the first frame (no staged content fade) | The words are the payload — they must not lag the surface. |
| Status shimmer | gradient sweep across the copy, 1500 ms linear loop; stops muted → full → muted (the two foreground tokens); italic throughout | Reuse the destination's two-tone status shimmer mechanism; bind these stops. 1500 is a loop literal — do not bind `duration.holdHint` (same number, wrong role). |
| Status wait-swap | out: y 0→−5, fade, 180 ms; in: y 6→0, blur 5→0, fade, 260 ms, curve (0.32, 0.72, 0, 1) | Curve = `cubicBezier.easeDrawer`; in-duration = `duration.ephemeralExit` (260). Exit completes before enter. Blur is intent (soft develop-in), not a native technique. |
| Status → reply handoff | status line exits (y −5, fade, 180 ms); glyph morphs thinking → responding **in place** (450 ms = `duration.voiceGlyphMorph`); reply block fades in 200 ms and streams | The glyph never moves or unmounts — only its verb changes. |
| Reply stream | visual stagger lead-in 350 ms (the shared word-reveal's own clock); 72 ms/word; each word fade + blur 3→0 over 300 ms, ease-out. (The prototype's 450 figure is only its melt-clock lead-in, not the visual.) | Both lead-ins and the 72 ms pace are harness. Clock: `chat.body-dismiss` governs (stream compresses only past the 6600 ms budget) with the destination's stream literals. Carry the per-word soft develop-in character. |
| Reading hold → melt | hold 2600 ms after the last word starts; melt: fade, scale 1 → 0.92, y +14, 260 ms ease-out | Hold: `chat.body-dismiss` formula governs (2500 + 150/word, cap 10 000) — the flat 2600 is harness. Melt duration = `duration.ephemeralExit` (260). |
| Disc retract / return | exit scale → 0.6 + fade; return scale 0.6 → 1 + fade; spring 380 / 28 | Discs retract when the card comes up (working-start) and return on settle. |
| Glyph verb morph | idle ↔ listening ↔ thinking ↔ responding, 450 ms, dot paths blend continuously | = `duration.voiceGlyphMorph`. Dots never step or snap. |
| Reduced motion | all of the above become opacity-only ≈200 ms; no bloom, stream stagger, or wait-swap offsets; glyph holds a frame | = `motion.reduced-opacity-only`. |
| **Must not animate** | the utterance text (no re-stream, no per-word reveal — it arrives whole with the card); the ink fill; the decide backdrop (no scale/dim/scrim response to the card) | The heard words are a record, not a performance — only the *reply* streams. |

### Content contract

- **Heard slot:** the final recognized utterance, verbatim, wrapped in typographic quotes, under the sentence-case label "What I heard". One block; wraps naturally (demo max two lines). Voice turns only — typed turns never show it. If recognition produced nothing usable, this arc does not fire (destination's existing no-speech grammar owns that).
- **Status slot:** one line of live pipeline copy (prototype beats — "Pulling both up…", "Comparing what matters…", "Checking table sizes…" — are scripted stand-ins; the destination owns the real status map). Unknown status falls back to the destination's generic processing copy.
- **Reply slot:** the short, spoken-friendly decide answer (`ia.decide-short-vs-long`). The same text is captured into the Do conversation in the background; the card is presentation, Do is the record.
- **X semantic:** "I'm done reading" — settle now. Never "discard the answer."
- **A11y:** the card is a polite live region with a label (floating-ephemeral contract); the heard block means a screen-reader user also gets confirmation of what was recognized — read order label → utterance → status/reply. Every dock control named (`a11y.labelled-pressable`).

---

## Do not carry

- Hash routing, the prototype switcher, the harness chrome (utterance picker, state-freeze chips, play button — `createPortal` panel beside the frame), tap-orb-to-run, the scripted `SCRIPTS` exchanges and their fixed status beats.
- The simulated mic level (random walk at 95 ms) and word-paced listening timers — the destination has real capture and a real recognizer.
- The prototype's decide backdrop implementation (`CompareView`: stitched Carto basemap, drag detents docked/half/full at 164 px / 47% / full, 7J match capsules, provider chips state). The destination already owns the Decide composite surface and its snaps (18/52/88). Only the voice arc carries.
- The web stack (framer-motion springs as API, Tailwind classes as syntax, CSS `background-clip`/`filter` techniques). Measured values above are the contract.
- The inert back button and row-tap handoffs of the prototype backdrop (stage isolation, not design).
- **The orb node staying mounted under the card with a second 30 px glyph.** The prototype stacks the card over a still-mounted orb (two glyph instances animate) — that is web stacking leftover. Carry: one 26 px card glyph; the dock seat is covered, not double-animated.
- A prototype source comment still referencing "the pill becomes the card" — the rejected transcript-pill grammar, not a license to reintroduce it.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#chat-feedback-10a` … `10c` | `src/components/chatfeedback/ChatFeedbackStage.tsx` | Thread-based chip/card variants — there is a thread to echo the user's words; no heard-utterance block exists. |
| `/#chat-feedback-10d` (In-Dock Status) | same stage, `variant="dock"` | The capsule-grows grammar the destination already adopted (`chat.in-dock-status`). 10E differs: card at working-start, status inside the card, heard-utterance header, inline 26 px glyph. Same ink, different anatomy. |
| `/#transaction-…` (VoiceControl ephemeral replies) | `src/components/demo/VoiceControl.tsx` | The older ephemeral reply card (no heard block, reply-only, appears at responding). 10E supersedes it for voice turns on Decide. |
| Decide backdrop | `src/components/transaction/CompareView.tsx` | Host surface — its own story (map, detents, provider re-ranking); carried by the destination's existing Decide composite, not this doc. |

---

## Grill resolutions

- **Entry grammar (settled): the bloom carries.** Working-start + heard-header + status-inside-card is the product intent; the bloom (scale 0.3, y 14, origin ≈50%/82%, spring 260/26) is the designed arrival of a **new** surface. Do not present the capsule-grown card early (that is 10D's one-object anatomy — a different object model: the capsule-grow consumes the orb; 10E covers the dock with a second ink surface). Do not swap in the floating-ephemeral enter (y 10 / scale 0.97 / spring 280/26/0.85) — a different, smaller gesture. The prototype had the capsule-grows and pill-morph grammars available in the same stage and chose the bloom.
- **Card at working-start (settled):** deliberate spec extension, as the banner states. Extend `chat.in-dock-status`, `chat.status-vs-body`, `chat.ephemeral-priority` (active slot), and the `floating-ephemeral` card layout in the same change; never bend 10E back into stadium-then-card.
- **Dual glyph (settled):** the prototype's orb (30 px glyph) staying mounted beneath the card is web stacking, not design. One 26 px inline card glyph carries; discs retract; the card covers the dock seat.
- **Material token (settled, 10D precedent):** ink maps to `color.voice.orb` by role. The hex equals `color.surface.invertedMid` (#17141B) — wrong role, scheme-exempt; `#17141b` vs orb's `#16131B` is a one-step miss that role + `color.lightness-reflection` win.
- **Contract facts vs tokens:** card radius 32, status size 13, agent-row gap 10, and card inset 16 bind through the `chat-actions` contract layout (`replyCardRadius`, `workingCopyFontSize`, `workingCopyGap`, `replyCardInset`); they are contract facts, not `tokens.json` paths. Do not invent type/radius tokens for them and do not bind same-number/wrong-role tokens (`type.navIsland` 13, `radius.faceUpHero` 32, `space.ephemeralPadX` 16, `duration.holdHint` 1500).
- **Type sizes:** utterance 15 and reply 15 stay Gaps. The reply **slot** is governed by the destination's `type.body-16` rule (a rule on the slot, not a 15→16 snap); that rule does **not** extend to the utterance — its size resolves in destination.
- **Opacity hierarchy:** label 0.45 / utterance 0.65 / divider 0.12 / X stroke 0.8 all stay Gaps — `orbForegroundMuted` (0.55) and `number.opacity.voiceGlyphMuted` (0.55) are wrong step or wrong role. The three-step read-order hierarchy is the designer fact. X stroke may take full `orbForegroundSkia` as labeled continuity with the destination's existing card X.
- **Clock (settled):** stream pace and reading hold follow `chat.body-dismiss` with the destination's stream literals. Fact correction from the grill: the prototype's visual stream lead-in is 350 ms (the shared word-reveal's own clock); the 450 figure in the arc's source is only its melt-clock lead-in. Both are harness.
- **Press contract:** destination `control.pressed-feedback` (opacity 0.8, `active:opacity-80`) replaces the prototype's X 0.6 and orb scale 0.95 web fits. Hold-to-listen 250 ms carries; tap-to-run is harness.
- **Stacking:** ownership stays in words (card above the decide sheet, covers the dock seat, no scrim) — no layer-number recipes in this doc.
- **Bindings are look-ups:** the NativeWind fill/text utilities and THEME key names for the voice tokens are destination consumer facts (10D precedent names them `bg-voice-orb` / `THEME.voiceOrbSkia` / `THEME.voiceOrbForegroundSkia`); verify in-repo before paint — they are not spec facts.

---

## Open questions

- **Three-block card height vs destination caps.** The card must fit heard header + agent row + reply. The destination's grown reply card caps at `replyCardMaxHeightRatio` 0.29 and the floating card at 160 px (`space.ephemeralBodyMaxHeight`) — the heard block adds ~64 px over a reply-only card, so either cap may clip. The prototype's 44% is a demo fit; do not carry it, and do not silently clip the heard block (Principle 1 fails if the user cannot see what was heard).
  - **A (recommended):** raise the cap for this card so the three blocks fit, keeping the heard header always visible. The new ratio is a destination decision — not named here.
  - **B:** keep 0.29 and scroll the card body (whether the heard header is sticky or scrolls away is unspecified — a further decision).
  - **C:** keep 0.29 and clip. Not recommended — fails the direction.
