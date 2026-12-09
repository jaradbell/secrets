# Chat Feedback 10D — In-Dock Status — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- **This direction deliberately changes the spec.** The busy status lives **inside the dock capsule** and the reply card **is** the capsule, grown — one continuous surface. That supersedes, for this arc, the floating-pill grammar recorded in: `chat.status-vs-body`; the `active` slot of `chat.ephemeral-priority`; the `floating-ephemeral` contract (shape enum + pill layout); the `chat-actions` contract's `thinking` mode (glyph-only today — 10D adds in-capsule copy); the +42 px pill term in `space.dock-clearance` (no floating pill exists while status is in-dock); and the "persistent Listening pill" wording in `chat.hold-to-listen` (the destination already carries listening copy in-dock — 10D continues that grammar). **Extend those records in the same change** (new rule or exceptions naming the in-dock status + capsule-becomes-card grammar). Do not bend 10D back into the floating pill to keep the gate green, do not silently violate, and never demote a resolved rule.

### Do not "fix" (closed list — the RN agent must not tidy these)

- Capsule height and corner radius constant during the stretch (at the destination dock: constant 70 / half-height).
- The growth's radius morph: capsule half-height → **32**. Do not substitute the destination card's existing 36 — at a 70 px dock, half-height is 35, and 35→36 erases the morph.
- Growth transform origin ≈ 50% / 82% (bottom-anchored read).
- Glyph 34 px on the card (vs 30 in the capsule).
- Stadium copy slot 196 px; stadium sized to the longest one-line pipeline status (not the destination's 208 listening stadium).
- Status copy: italic, weight 500, one line; size 13 recorded as Gap — do not silently paint a nearby size to close it.
- Word develop-in (per-word fade over 300 ms) — do not drop the opacity-only reveal.
- Status swap is a wait-swap (exit completes before enter; never two lines).
- Card content fades in 250 ms after a 120 ms delay, once the surface is moving.
- Melt: fade + scale → 0.92 + y +14 over 260 ms. (The destination's existing card melt is 0.9 / +16 — a destination literal; adopting it is a labeled continuity choice, not a silent fix.)
- Disc return spring 380 / 28; reform spring 300 / 30; stretch spring 280 / 24 width-only.
- Shimmer: two-tone loop, 1500 ms, linear.
- Reply copy clears the X: right clearance ≈ 56.

### Inexpressible on native (web techniques in the prototype — carry the intent, not the technique)

1. Hex / rgba literals in components — all color goes through `className` or `THEME`.
2. `hsl()` in `style` — the native renderer drops it silently. `color.voice.orb`'s `$value` is hsl; its JS-safe sibling is the rgb `voiceOrbSkia` THEME key. Never paint with `THEME.voiceOrb`.
3. Function-form `style` on a NativeWind Pressable.
4. CSS `background-clip: text` (the prototype's shimmer mechanism). Carry the two-tone shimmer intent; the destination already has an equivalent status shimmer that oscillates between two colors.
5. CSS `filter: blur()` on text (status swap 5 px, word reveal 3 px, thread landing 4 px). Carry the soft develop-in intent; native text cannot paint a filter.
6. Clip + shadow on one view. The prototype puts `overflow: hidden` and the card shadow on the same node — on native, shadow must live outside the clipping view (`surface.shadow-outside-clip`).
7. Shared-element `layoutId` (the web mechanism behind the capsule→card morph). Carry the one-continuous-surface intent.

---

## Synopsis

One object, three shapes. The dock's voice orb is the only feedback surface: when the agent starts working, the orb capsule stretches wide into a stadium and the status copy lives *inside* it — italic, shimmering, swapping through the pipeline beats ("Understanding your request…" → "Creating a plan…" → "Working on it…") while the dot glyph turns to its thinking orbit. The status never floats above the dock; there is no separate chip. When the reply arrives, the capsule itself becomes the reply card — the same ink surface grows up and out to full width, the glyph rides along, and the reply streams in word by word under a dismiss X. After a reading hold (or a tap), the card melts, the reply lands in the thread as a settled turn, and the capsule folds back into the orb between its flanking discs. The capsule law holds throughout: height and corner radius never animate during the stretch — width only; the grow-to-card is one continuous surface, never a swap. This deliberately replaces the floating status pill grammar (`chat.status-vs-body`) — that change is the point of the direction.

---

## Source

| | |
| --- | --- |
| Hash route | `/#chat-feedback-10d` |
| `id` / `tag` / `label` | `chat-feedback-10d` / `10D` / `In-Dock Status` |
| `ambient` | `composer` |
| Named interaction | The in-dock working-status → reply-card arc (the `variant="dock"` branch) |
| Design-spec | `/Users/jaradbell/NewTechCo/design-spec`, pinned `spec-manifest.version` **0.4.0** |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx` (registry entry, tag 10D)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/chatfeedback/ChatFeedbackStage.tsx` (the whole stage; 10D is `variant="dock"`)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/voice/VoiceGlyph.tsx` (continuous dot glyph; same verb set as the destination glyph)

---

## Principles (do not break)

1. **One object, three shapes.** Orb (rest) → stadium (working, copy inside) → reply card (responding) → folds back to orb. The ink surface is continuous through every shape; there is never a cross-fade between two surfaces pretending to be one.
2. **Status never floats.** While the agent works, status copy lives inside the dock capsule. No chip, no pill above the dock. (Deliberate spec change — see the banner above for the six affected records.)
3. **Capsule law — two distinct beats.** During the orb → stadium *stretch*, only width animates; height and corner radius are constant (a perfect stadium at every frame). During the capsule → card *growth*, the same surface changes position, size, **and** radius — the radius morph (half-height → 32) *is* the shape change. Any standing "card radius never animates" convention describes the old floating card and does not apply to this growth.
4. **The card is presentation; the thread is the record.** Melt or X-dismiss both *settle* — the reply text lands in the thread as an assistant turn. Dismiss never discards the answer.
5. **One status line at a time.** Successive pipeline beats swap with a develop-in/out; the exit completes before the enter; two statuses are never visible together. Copy is one line, italic, shimmering while live.
6. **Glyph continuity.** A single continuously-animated dot glyph rides every shape — idle ring at rest, counter-rotating orbits while working, travelling-wave ring while responding — morphing between verbs over 450 ms. It never freezes or steps (except under reduced motion, where it holds a frame).
7. **The dock keeps its seat.** The flanking discs retract while the capsule is stretched or grown and return when it reforms; the dock row's position and height never move.
8. Spec rules that govern unchanged: `chat.body-dismiss` (stream + reading hold clock), `motion.reduced-opacity-only`, `color.scheme-required` + `color.lightness-reflection` (the orb material inverts across schemes — near-black on light, near-white on dark), `a11y.labelled-pressable`, `a11y.dynamic-type-cap` (1.35 cap on status and reply copy; not on the transcript), `overlay.chat-actions-above-sheets`, `control.pressed-feedback`, `ia.no-dead-affordances` (the X must settle, not no-op).

---

## Interaction paradigm

Perceptible state machine (the dock owns the whole moment; no other surface presents status or reply):

```
idle        orb (Ø at dock size), glyph idle, flanking discs present
  │  agent turn begins (typed send or voice release)
  ▼
working     capsule stretches wide (width only) into a stadium;
            glyph (thinking) left, status copy beside it;
            copy swaps through pipeline beats; discs retracted
  │  reply arrives
  ▼
responding  the capsule becomes the reply card: same surface grows
            up/out to full dock width above the dock inset;
            glyph (responding) centered atop; reply streams word-by-word;
            X top-right
  │  reading hold elapses, or X tapped (or the destination's existing
  │  card-body tap, if present)
  ▼
settle      card melts; reply text lands in the thread as an
            assistant turn; capsule reforms as the orb; discs return
```

- **Ownership:** the dock capsule is the single feedback surface for busy *and* reply. Nothing else floats for this arc. The card stacks above thread content but the dock row never moves beneath it. (The prototype renders in-tree — no portal; ownership carries regardless of how the destination stacks it.)
- **Press contract:** at `idle` the orb is the voice/ask affordance — the destination's existing hold-to-listen contract (`chat.hold-to-listen`, 250 ms threshold) applies; the prototype's tap-to-run is harness scripting, not a gesture change. During `working` the capsule is inert to presses. During `responding`, the prototype settles on the X only; the destination's reply card already settles on card-body tap as well — keep that if present; do not invent a new gesture from the prototype. Pressed feedback is opacity per `control.pressed-feedback` (0.8 — the prototype's 0.6 on the X was a web fit).
- **Interrupting:** X-dismiss at any time during `responding` settles immediately (stream stops, full text lands in thread). The prototype does not interrupt `working`; if the destination pipeline errors mid-working, fall back to the destination's existing error grammar.
- **Voice sessions:** the destination's existing in-dock listening stadium is the same grammar as 10D's working stadium — a voice turn flows listening-stadium → working-stadium → card without the capsule ever collapsing to the orb between them.
- **Reduced motion:** every enter/exit becomes opacity-only ~200 ms; no stretch, no growth, no stream stagger; glyph holds a frame (`motion.reduced-opacity-only`).

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. **Spec token** is a `tokens.json` path when the value matches, else `Gap (resolve in destination)`. **RN expression** is NativeWind `className`, a bound `THEME` key (color props), or `StyleSheet` (layout) — empty when Spec token is Gap. Do not invent token ids. Do not paste hex into RN. Do not snap distinctive sizes onto a nearby token. Do not put color in `style`.

Destination literals named below (live stadium 208, card radius 36, card cap 29% of frame, stream start 400 / 90 ms per word, melt 0.9 / +16) are **implementation facts in the destination app, not tokens** — cited only so the building agent knows what the app already paints when making a labeled continuity choice.

### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Orb (rest capsule) diameter / row height | 72 px | — | — | Gap — provenance only. The destination dock row is `size.chatActionsRow` (70); the carryover does not resize the destination dock. |
| Working stadium width | 300 px | — | — | Gap — distinctive. Size the stadium to fit the longest one-line pipeline status (prototype fit: 300 at a 393 pt frame). The destination's live-voice stadium (208, a destination literal) is too narrow for pipeline copy. Record the chosen width in destination. |
| Stadium copy slot | 196 px (reserved beside the glyph so the glyph's x never shifts between beats) | — | — | Gap — literal; scales with the chosen stadium width. The reservation (fixed slot, stable glyph position) carries. |
| Stadium height / radius during stretch | constant 72 px / capsule (half-height) | — | — | Constant by Principle 3; at destination dock size this is constant 70 / capsule. Not a value to resolve — a non-animation to preserve. |
| Stadium content padding | 16 px x; glyph-to-copy gap 10 px | — | — | Gap — literal. |
| Glyph size in capsule | 30 px | `dimension.size.voiceGlyph` (30) | `StyleSheet` | |
| Glyph row size on card | 34 px | — | — | Gap — distinctive; stays literal. |
| Flanking disc size / gap | 43 px / 16 px | — | — | Gap — provenance only. Destination discs are `size.chatActionsSideButton` (48) at `space.chatActionsGap` (12); keep the destination's existing discs. (16 happens to equal `space.chatActionsX` — wrong role; do not bind.) |
| Card side inset | 16 px | `dimension.space.chatActionsX` (16) | `StyleSheet` | |
| Card corner radius | **32 px** | — | — | Gap — literal **32**. Do not bind `radius.faceUpHero` (32 — exact value, wrong role). Do not inherit `radius.ephemeralCard` (24 — the floating-card grammar this direction replaces). Do not use the destination card's 36 (a literal, not a token): at a 70 px dock, half-height is 35 and 35→36 erases the growth's radius morph. The radius tighten from half-height to 32 is designer-drawn. |
| Card max height | 38% of frame height | — | — | Gap — not a token. The prototype's 38% reflects demo copy length, not a new cap decision. The destination already caps this surface at 29% of frame (literal); the `floating-ephemeral` contract's 160 px belongs to the old floating card. Prefer the destination cap as labeled continuity; do not add 38%. |
| Card content padding | 24 side / 20 top / 24 bottom; reply copy clears the X with right clearance ≈ 56 | — | — | Gap — literals; the X-clearance fact carries. |
| X dismiss target | 36 px visual, top-right inset 14 px | — | — | Gap — `size.minHitTarget` (44) is directional (`space.min-hit-target`, underspecified — do not silently resolve the rule): give the X ≥44 effective target via hit slop; do not add a new sub-44 icon-only target. |

### Typography

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Status copy | 13 px, weight 500, italic, one line | `fontWeight.medium` (500) — weight only | weight via `className` | Size is Gap — 13 sits between `type.xs` (12) and `type.sm` (14); record 13, resolve in destination, and do not silently paint a nearby size to close the gap. Italic + weight + single-line carry regardless (the destination already italicizes live status copy). |
| Reply body | 15 px / line-height 1.45 | — | — | Gap — 15 is recorded as the prototype fit. The reply slot in destination is governed by the `type.body-16` rule and the card grammar (16 / leading-snug); follow that rule for the slot. Do not introduce a 15 token. |
| Dynamic type cap | — (web) | `number.maxFontSizeMultiplier` (1.35) | component prop | Apply to status and reply copy; not to the transcript (`a11y.dynamic-type-cap`). |

### Color and material

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Capsule / card / disc material (one ink) | `#17141b` | `color.voice.orb` — mapped by **role** (the dock's own material), settled | `className` via the bound fill utility (currently `bg-voice-orb` — look up the binding before paint). For JS fill/shadow props: `THEME.voiceOrbSkia` (rgb) — **never** `THEME.voiceOrb`, whose hsl string is a native no-op | The prototype hex exactly equals `color.surface.invertedMid` (#17141B) — the ObjectCard gradient's mid stop, wrong role, and exempt from scheme reflection (it would not invert). `#17141b` ≠ `#16131B` is a one-step lightness miss; role + `color.lightness-reflection` win. Do not bind `invertedMid`. |
| Status + reply copy on ink | `#f5f2fa` | `color.voice.orbForegroundSkia` (#F5F2FA) | `className` `text-voice-orb-foreground` for copy; `THEME.voiceOrbForegroundSkia` for JS color props (glyph dots, X stroke) | The destination's text utility binds the hsl `orbForeground` one step off the Skia rgb — that split already exists in destination; keep it. |
| Shimmer muted stop | `rgba(245,242,250,0.55)` | `color.voice.orbForegroundMuted` (#F5F2FA8C) | `THEME.voiceOrbForegroundMuted` (JS color prop in the shimmer) | |
| X glyph stroke | `rgba(245,242,250,0.8)` | — | — | Gap — 0.8 sits between the Skia (1.0) and muted (0.55) tokens. The destination's existing card X paints full `orbForegroundSkia`; prefer that (labeled continuity). Do not invent a 0.8 token. |
| Card shadow | `0 28px 70px −24px rgba(10,8,14,0.7)` | — | — | Gap — matches no `shadow.*` token (`elevated` is 0/11/10, `objectCard` 0/14/22). The ink/canvas contrast is the load-bearing material; the destination's card paints no shadow. Drop unless destination wants it. If kept: `style` + `Platform.select`, and the shadow must live **outside** the clipping view (`surface.shadow-outside-clip`) — the prototype's same-node clip+shadow is inexpressible on iOS. |
| Thread user bubble | `#0d0d0d` fill, white text, radius 20 / 6 at tail corner | — | — | Out of scope — the destination thread already owns its bubble grammar. Harness context only. |

### Motion intent

Record of duration, delay, from/to, transform origin, easing character or measured curve, spring stiffness/damping as written in the prototype, and **what must not animate**. No animation libraries or RN APIs named.

| Role | Prototype | Notes |
| --- | --- | --- |
| Orb → stadium stretch | width 72 → 300; spring stiffness 280, damping 24 | **Height and corner radius do not animate.** Width only. (Matches the destination's existing live-pill stretch character.) |
| Status beats | "Understanding your request…" 1150 ms → "Creating a plan…" 1050 ms → "Working on it…" 1500 ms | Harness pacing for the scripted demo; in destination the beats are the real pipeline statuses — carry the *grammar* (one line at a time, wait-swap), not the fixed timings. |
| Status line swap | out: y 0→−5, blur 0→5, fade; in: y 6→0, blur 5→0, fade; 260 ms; curve (0.32, 0.72, 0, 1) | Curve = `cubicBezier.easeDrawer`; duration = `duration.ephemeralExit` (260). Exit completes before enter (never two lines). Blur is intent — soft develop-in — not a native technique. |
| Shimmer | gradient sweep across the copy, 1500 ms linear loop; stops muted → full → muted (the two foreground tokens above); italic throughout | Carry as "live copy shimmers between the two foreground tones"; the destination already has an equivalent two-tone status shimmer — reuse its mechanism, bind these stops. |
| Capsule → card growth | one continuous surface morphs position + size + **corner radius** (half-height → 32); spring stiffness 300, damping 30; growth reads bottom-anchored (transform origin ≈ 50% / 82%) | **A morph, not a swap.** The ink never fades mid-flight. The destination card's existing bottom-biased origin (0.28 from top) belongs to its old bloom enter — do not substitute it. Card content (glyph row + copy) fades in 250 ms after a 120 ms delay, once the surface is moving. |
| Reply stream | first word at 350 ms; 72 ms/word stagger; each word fade + blur 3→0 over 300 ms, ease-out | Clock: `chat.body-dismiss` governs (stream compresses only past a 6600 ms budget) with the destination's stream literals (currently start 400 / 90 ms per word / 300 ms fade — look up). The prototype's 350 / 72 are harness timings; do not carry them as new values. Carry the per-word fade + soft develop-in character. |
| Reading hold → melt | hold 2600 ms after the last word starts; melt: fade, scale 1→0.92, y +14, 260 ms ease-out | Hold: `chat.body-dismiss` formula governs (2500 ms + 150 ms/word, cap 10 000) — the prototype's flat 2600 is harness. Melt duration = `duration.ephemeralExit` (260). The destination's existing melt is 0.9 / +16 (literal); adopting those numbers is a labeled continuity choice. |
| Card → orb reform | the same surface journey in reverse; spring stiffness 300, damping 30; discs return scale 0.6→1 + fade, spring stiffness 380, damping 28 | The reform is part of the settle beat — it starts as the melt lands, so the dock is never empty. |
| Glyph verb morph | idle ↔ thinking ↔ responding, 450 ms, dot paths blend continuously | = `duration.voiceGlyphMorph`. Dots never step or snap between lattice positions. |
| Thread landing | assistant turn develops in: y 10→0, blur 4→0, 400 ms, curve (0.32, 0.72, 0, 1) | Lands as the card melts — the reader's eye follows the text from card to thread. |
| Reduced motion | all of the above become opacity-only ≈200 ms; no stretch/growth/stream stagger; glyph holds a frame | = `motion.reduced-opacity-only`. |
| **Must not animate** | capsule height and corner radius during the *stretch*; the ink fill (no color transitions mid-morph); dock row position | The radius **does** morph during the *growth* — that is the shape change, not a violation (Principle 3). |

### Content contract

- **Status slot:** one line of live pipeline copy. The prototype's three lines stand in for the destination's real pipeline statuses (ANALYZING → "Understanding your request…", PLANNING → "Creating a plan…", EXECUTING → "Working on it…" — the destination already owns this copy map). Unknown status falls back to the destination's generic processing copy. "Connecting…"-class copy never shows on the card (destination's existing working-headline rule).
- **Reply slot:** the assistant's settled turn text, streamed. The same text lands verbatim in the thread at settle.
- **X semantic:** "I'm done reading" — settle now. Never "discard the answer."

---

## Do not carry

- Hash routing, the prototype switcher, the scripted run harness (tap-orb-to-ask, cycling demo exchanges `SCRIPTS`, the seeded thread).
- The web shared-element mechanism behind the morph (a library `layoutId`). Carry the *one-continuous-surface* intent; let the destination express it natively.
- The CSS `background-clip: text` gradient-sweep shimmer technique and CSS `filter: blur()` develop-ins — carry the two-tone shimmer and soft develop-in intent; native text cannot paint either technique.
- The 10A / 10B / 10C variants (`frost`, `bloom`, `morph` branches of the same file) — different stories; see hazards below. The floating chip (`showChip`) never exists in 10D.
- The prototype's thread styling (bubbles, develop-ins) beyond the landing beat, and the prototype's Plus/Keyboard disc glyph drawings — the destination owns both.
- Web stack choices (framer-motion springs as API, Tailwind classes as syntax). Measured values above are the contract.
- Note: this prototype renders in-tree — there is no portal to drop, and ownership facts carry in full.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#chat-feedback-10a` (Frost Swap) | same `ChatFeedbackStage.tsx`, `variant="frost"` | The baseline being replaced: floating white chip + card fade-in. Do not carry any chip. |
| `/#chat-feedback-10b` (Dark Bloom) | same file, `variant="bloom"` | Floating ink chip + card bloom — already shipped in the destination as an earlier iteration; 10D supersedes it for this arc. |
| `/#chat-feedback-10c` (Chip Morph) | same file, `variant="morph"` | The morphing surface is a floating chip, not the dock capsule. Ownership differs. |
| `/#transaction-2a` etc. | `src/components/voice/VoiceControl.tsx` | A different dock (reservation follow-up pill); shares the capsule-law idea but none of its states. |

---

## Grill resolutions

- **Material token (settled):** the capsule/card/disc ink maps to `color.voice.orb` by role — the dock's own material — not to `color.surface.invertedMid` by hex. `invertedMid` is the ObjectCard gradient's mid stop and is exempt from scheme reflection (painting the dock with it would not invert). This is the one permitted non-exact color map: a hex Gap would force a literal and break `color.scheme-required`.
- **Card radius (grill overturned the draft):** literal **32**, Gap. The draft's "keep the destination's 36" was rejected: at the destination's 70 px dock, capsule half-height is 35, and 35→36 erases the growth's radius morph — the designer's 4 px tighten (half-height → 32) *is* the shape change. Escalate only if someone insists on 36 for old-card continuity.
- **Type sizes (grill overturned the draft):** status 13 and reply 15 stay Gaps — no instructed snap to `type.sm` / `type.body` in the token column. Separately, the reply *slot* is governed by the destination's `type.body-16` rule (a rule on the slot, not a 15→16 snap); the building agent follows it without adding a 15 token. Status size resolves in destination, never silently.
- **Destination literals labeled:** live stadium 208, card radius 36, card cap 29%, stream start 400 / 90 ms per word, melt 0.9 / +16 are implementation facts in the destination app, not tokens. They appear only as look-ups for labeled continuity choices.
- **Clock:** stream pace and reading hold follow `chat.body-dismiss` (a rule, not a token) with the destination's stream literals. The prototype's 72 ms/word and flat 2600 ms hold are harness timings, same class as the scripted status beats.
- **Dock geometry:** destination dock stays as-is (row 70, discs 48, gap 12, glyph 30). The carryover changes what the capsule *does*, not its resting dimensions. Prototype 72/43/16 recorded as provenance.
- **Stadium width:** not a fixed carry — size to the longest one-line pipeline status (prototype fit 300; destination's 208 listening stadium is too narrow). The 196 px reserved copy slot (stable glyph x between beats) carries as a fact, scaled with the chosen width.
- **Press contract:** the prototype settles on the X only; the destination's existing card-body-tap-to-settle stays if present. X pressed feedback is opacity 0.8 per `control.pressed-feedback` (prototype's 0.6 was a web fit). X stroke prefers the destination's full `orbForegroundSkia`. ≥44 pt effective hit target via hit slop (`space.min-hit-target` stays underspecified — honored, not resolved).
- **Shadow:** no token match; drop unless destination wants it; if kept, shadow lives outside the clipping view (`surface.shadow-outside-clip`) — the prototype's same-node clip+shadow cannot port.
- **Italic (resolved by destination lookup):** the destination already italicizes live status copy in its shimmer, so the italic carry needs no new face and no escalation.
- **Spec evolution (required work, in the same change):** `chat.status-vs-body`, `chat.ephemeral-priority` (`active` slot), `floating-ephemeral` (shape + pill layout), `chat-actions` (modes — `thinking` gains in-capsule copy; no `working`/`responding` mode exists today), `space.dock-clearance` (the +42 px pill term is wrong while status is in-dock), and the "persistent Listening pill" wording in `chat.hold-to-listen`. Extend with new rules/exceptions naming the in-dock grammar; never demote a resolved rule to pass the gate.
