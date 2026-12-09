# Chat Interactions 10F — Suggested Utterances (Utterance Dial) — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- **This direction deliberately extends the spec.** Today the band above the dock is empty at rest: `chat.ephemeral-priority` ends in "default hidden", and the `chat-actions` contract has no suggestion affordance. 10F makes a **resting suggestion line the occupant of that default slot** and adds a **press-and-hold dial** above it. The line is not a new floating pill or card — do not build it in the `floating-ephemeral` pill/card shapes. It yields to any visible floating ephemeral (hold-hint, frost banners, the utterance-echo card) and stands down whenever the dock leaves its default mode (`listening` / `working` / `responding` / `keyboard`). Extend the spec records in the same change: a new rule for the suggestion line and dial, the default-slot occupant on the ephemeral ladder, and the `chat-actions` interaction and accessibility blocks. Do not ship it as an unrecorded exception and never demote a resolved rule to make room.
- **One part of this doc is not prototyped** and is marked as such: the context-driven prompt sets (Additional builds). Treat that section as the designer's brief, not as measured fact. Everything about the control itself — including how to back out of it — is built and measured.

### Do not "fix" (closed list — the RN agent must not tidy these)

- **The line is the control.** No button chrome, no pill, no fill behind the resting text. The only added mark is the 18 px chevron disc.
- Prompts are **speakable utterances in typographic quotes** ("…") — sentence case, phrased as something you would say aloud. Never action labels ("Reschedule"), never title case, never unquoted.
- The dial **rises out of the line's airspace and folds back into it**. The dock row (orb + flanking discs) does not move, resize, dim, or change shape while the dial is up.
- **No panel behind the rows.** Rows sit directly on the defocused content — no card, no shadow, no border.
- Row order is fixed and runs **bottom-up**: the first prompt is the bottom row. The dial does not reorder itself to put the showing prompt at the bottom — the thumb starts on whichever row was showing.
- The drag is **relative, not absolute**: 36 px of vertical travel moves one row from wherever the hold landed. The finger rests on the line (below the column) the whole time; rows are never hit-tested under the finger during the scrub.
- The thumb **stretches toward the drag** (up to 13 px) before it snaps. That stretch is drag geometry, not spring overshoot, and it is the signature of the interaction. A thumb that only jumps row to row is a different control.
- **Thumb snap spring 460 / 27 stays as written, unclamped.** Its damping ratio (0.63) is under the 0.8 floor in `motion.no-overshoot` on purpose — the snap's "subtle spring" is a requested effect, and the new suggestion-line rule must name it as one. Do not raise the damping to pass the floor.
- **Dial-open spring 360 / 28 keeps its stiffness and damping, clamped.** It is an entrance that lands in place, so it may not pass its rest position (`motion.no-overshoot`). Do not retune it to a different spring.
- **You can always back out.** Sliding off the hand — past the top row, back down past the bottom row, or out either side — lets the thumb go, and a release there sends nothing. Sliding back on re-arms. Do not ship a scrub that can only end in a send.
- The way out is measured **two ways on purpose**: the ends in travel (half a row, 18 px, past the first or last row — the thumb is the finger's proxy) and the sides against the column's real edges (24 px past either one). Do not unify them into one physical bounding box.
- **A press outside the open dial only folds it.** It never also lands on what is underneath.
- Hold threshold **300 ms** stays 300 (Gap / literal; designer-confirmed against the destination orb's 250). Do not bind `duration.holdToListen` (250 — the orb's capture threshold, a different gesture on a different control).
- Row pitch **36**, row text **13 px / 500 / −0.13 tracking**, inactive scale **0.96** — literals. Pitch 36 does not scale with dynamic type.
- Thumb and chevron disc share **one material**: `#17141b` at **8 %** alpha (the prototype orb's own fill at 8 %). They are the same tone on purpose — the disc is the dial thumb's material at rest.
- The resting line **keeps its seat** while the dial is up; it only fades to 0. Nothing below the dial reflows.
- The rest cycle is **4500 ms** per prompt and **pauses** while the dial is up.
- Line → dock row gap is **16**, not the ephemeral band's 14.

### Inexpressible on native (web techniques in the prototype — carry the intent, not the technique)

1. Hex / rgba literals in components — all color goes through `className` or `THEME`.
2. `hsl()` in `style` — the native renderer drops it silently. `color.voice.orb` is hsl; never paint with `THEME.voiceOrb`.
3. Function-form `style` on a NativeWind Pressable.
4. CSS `filter: blur()` on text and on the dial as it opens (6 px → 0). Carry the soft develop-in intent; opacity + y + scale carry the motion on their own.
5. CSS `backdrop-filter` plus a CSS mask (the veil's feathered top edge). Carry "a zoned, pure defocus with a feathered top"; use the destination's own defocus material.
6. Animated text color through `className`. The row's 160 ms ink change needs JS color values from `THEME` once the tokens exist.
7. Pointer capture on a DOM button. The intent is ownership: **once the hold lands, the gesture belongs to the dial until release**, even though the finger never leaves the (now invisible) line.
8. Document-level press interception for tap-away (the prototype catches the press before the page sees it, then eats its release and click). The intent is ownership: while the dial is open, **the first press outside belongs to the dial** and only folds it.

---

## Synopsis

The dock's one resting text line becomes the suggestion surface, with no new chrome. At rest it cycles speakable prompts in quotes — things you'd say, not action labels — beside a small chevron disc that reads "there's more above." The line itself is the control. A tap sends the showing prompt as if it had been spoken. A press-and-hold (300 ms) raises the full hand as a vertical dial out of the line's own airspace, after ChatGPT's intelligence picker: a soft thumb sits on the current row, stretches elastically toward the drag, and snaps row to row; releasing on a row sends it. Holding without dragging leaves the dial open for a tap, and a press elsewhere only folds it. There is always a way out that sends nothing: slide off the hand in any direction and the thumb lets go. A quiet zoned defocus recedes the content behind the hand while it is up. The dock's silhouette never changes, and a sent suggestion travels exactly the road any sent turn does. The prototype demonstrates hand-written prompt sets per surface; the empty state and the generated, context-aware sets are scoped here as builds that still need doing.

---

## Source

| | |
| --- | --- |
| Hash route | `/#chat-interactions-10f` (isolated). Also live inside `/#secrets-demo` and `/#secrets-demo-menu`, where the same dial sits in the home dock. **Where the two differ, the live home dock wins** — the isolated stage's slot and veil are harness. |
| `id` / `tag` / `label` | `chat-interactions-10f` / `10F` / `Suggested Utterances` |
| `ambient` | `composer` |
| Named interaction | The resting suggestion line and its press-and-hold dial (rest cycle → tap commit / hold → scrub → release, and the sticky open state). The post-commit reply arc is **not** this doc. |
| Design-spec | `/Users/jaradbell/NewTechCo/design-spec`, pinned `spec-manifest.version` **0.26.0** |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx` (registry entry, tag 10F)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/demo/UtteranceDial.tsx` (the line, the dial, the whole gesture)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/chatfeedback/ChatSuggestionStage.tsx` (10F stage: hint slot, stage veil, harness arc)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/demo/VoiceControl.tsx` (home dock host: when the line shows, the zoned defocus veil)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/demo/SecretsDemoMenuHome.tsx` (per-surface prompt sets: home vs board)

---

## Principles (do not break)

1. **No new chrome.** The suggestion surface is the text line the dock already owns. It adds one 18 px disc and nothing else at rest.
2. **Suggestions are utterances.** Every prompt is phrased as something the user would say aloud, in quotes. The line teaches the voice vocabulary while it suggests.
3. **Committing a suggestion is sending it.** The words travel the same road as any sent turn — same user turn, same working feedback, same reply grammar. A suggestion never has its own private answer surface.
4. **Tap is light, hold is deliberate.** Tap sends what is showing. Hold reveals the whole hand; only a scrub-and-release or a row tap sends from it.
5. **The dial borrows the line's airspace.** It rises from the line and folds back into it. The dock row is untouched, and nothing in the layout shifts.
6. **One thumb, always on a row.** While armed, exactly one row is active: full ink, scale 1, under the thumb. The others sit back (tertiary ink, scale 0.96).
7. **The content recedes, it does not leave.** A quiet zoned defocus sits behind the hand while it is up — a material cousin of `overlay.hold-melt-zone` (pure defocus, feathered top, nothing moves), but not governed by that rule, which is scoped to hold-to-talk. Never a full-frame wash, never a flat scrim.
8. **The line is the default slot's occupant, and the lowest priority.** It shows only when the dock is in its default mode and nothing else has the floor. It yields to any visible floating ephemeral and stands down in `listening`, `working`, `responding`, and `keyboard` modes. It is never drawn as a floating pill or card.
9. **No dead affordances** (`ia.no-dead-affordances`). No prompts means no line. A chevron only when there is more than one prompt. Every prompt shown must produce a real turn when sent.
10. Spec rules that govern unchanged: `chat.hold-to-listen` (the orb's 250 ms capture is a different gesture — the line never records), `chat.in-dock-status` (after a send, working status lives in the capsule), `chat.keyboard-morph`, `motion.reduced-opacity-only`, `color.scheme-required` (the prototype is light-only; every color here needs a dark stop), `a11y.labelled-pressable`, `a11y.dynamic-type-cap`, `space.min-hit-target` (underspecified — honored, not resolved), `control.pressed-feedback`.

---

## Interaction paradigm

Perceptible state machine. The line and dial own the airspace directly above the dock row; the dock row itself is a bystander.

```
rest        line shows one quoted prompt + chevron disc; cycles every 4500ms
  │
  ├─ press released before 300ms ───────────────► COMMIT (showing prompt)
  │
  │  press held 300ms
  ▼
armed       dial rises above the line; thumb on the row that was showing;
            line fades to 0 but keeps its seat; veil up; cycle paused
  │
  ├─ release, never moved > 8px vertically ─────► sticky
  │
  │  vertical drag (36px per row, relative to where the hold landed)
  ▼
scrubbing   thumb leans toward the drag (≤13px), snaps to the next row at
            the half-way point; active row inks up
  │
  ├─ release ───────────────────────────────────► COMMIT (active row)
  │
  │  slide off the hand: half a row past the top or bottom row,
  │  or 24px past either side of the column
  ▼
let go      thumb fades out; every row sits back (inactive tone, 0.96);
            the dial and veil stay up; nothing is selected
  │
  ├─ slide back on ─────────────────────────────► scrubbing (nearest row)
  └─ release ───────────────────────────────────► fold (no input)

sticky      dial stays open; rows are tappable; no finger down
  ├─ tap a row ─────────────────────────────────► COMMIT (that row)
  └─ press anywhere outside the dial ───────────► fold (no input; the
                                                  press goes no further)

COMMIT      dial folds, veil drops, the line leaves the slot, and the
            utterance is sent as a user turn. The line returns at rest
            once the turn has settled.
```

### Exit paths

| From | Gesture | Result | Sends input? |
| --- | --- | --- | --- |
| rest | tap (release before 300 ms) | sends the showing prompt | **Yes** |
| armed | release without moving more than 8 px vertically | dial stays open (sticky) | No |
| scrubbing | release on a row | sends the active row | **Yes** |
| scrubbing | slide off the hand, then release | dial folds | **No** |
| let go | slide back onto the hand, then release | sends the row the thumb picked back up | **Yes** |
| sticky | tap a row | sends that row | **Yes** |
| sticky | press outside the dial | dial folds; the press is consumed | **No** |
| any | the system interrupts the touch | dial folds | No |

### Backing out of a live scrub

- **Off the top or bottom** is measured in travel, not screen position: the thumb lets go once the drag has gone **half a row (18 px) past** the first or last row. That is the same half-way point that snaps the thumb between rows, aimed at a row that is not there. Up to that point the thumb leans toward the way out exactly as it leans toward a neighbor (≤ 13 px), then releases.
- **Off the sides** is measured against the column itself: the thumb lets go once the finger is **24 px past** the column's left or right edge. The margin is wide enough that a thumb's natural arc during a vertical scrub stays on the hand.
- **Let go** looks like nothing is chosen: the thumb fades out and every row drops to the inactive tone and scale. The dial and the veil stay up, and the line stays hidden — only the selection is gone.
- **Slide back on** before releasing and the thumb fades back in on the nearest row. The gesture carries on as a scrub.
- **Leaving counts as a move.** After sliding off and back, a release sends the active row — it does not fall into the sticky state, even if the finger never travelled 8 px vertically.
- A sideways drift that stays inside the column's 24 px margin and under 8 px of vertical travel still releases into sticky, as before.
- Pulling down past the bottom row moves the finger toward the dock. The gesture began on the line, well above the screen's bottom edge, so it is not a system edge swipe — but confirm on device that the pull-down exit and the system's home gesture do not fight.

### Ownership and press contract

- **Ownership:** the line and dial own the band directly above the dock row. While the dial is up, the veil sits above the content and below the dock; the dial sits above the veil. Nothing else may float in that band at the same time.
- **While the dial is open and no finger is down, the first press anywhere outside it belongs to the dial.** It folds the dial and does nothing else — it does not open a row, follow a doorway, or start the orb listening. The press after that is live again.
- **Once the hold lands, the gesture belongs to the dial** until release. Scroll views, row presses, and sheet drags under the finger do not compete with a live scrub.
- **While the dial is open, the line takes no presses.** In sticky the rows carry the taps; the line's hit area must not steal them.
- **The orb is not part of this.** Its hold-to-listen (250 ms, `chat.hold-to-listen`) and its short-press "Hold to record" hint are unchanged. In the prototype, tapping the orb speaks the armed suggestion — that is harness; do not carry it.
- **When the line shows:** dock in default mode, no run in flight, no visible floating ephemeral, no error, and the host has not suppressed it. The moment any of those changes, the line (and an open dial) leaves.
- **During a run** the line is absent. It returns when the turn settles.
- **Pressed feedback:** the short-press window uses the destination's `control.pressed-feedback` opacity. No scale. (The prototype has no pressed state on the line — that is a web omission, not a design fact.)
- **Reduced motion:** every enter/exit is opacity-only ≈200 ms. The line crossfades between prompts with no y travel. The dial fades in place. The thumb moves row to row with no stretch and no spring. The veil holds a static defocus with no breath (`motion.reduced-opacity-only`).

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. **Spec token** is a `tokens.json` path when the value matches, else `Gap (resolve in destination)`. **RN expression** is NativeWind `className`, a bound `THEME` key (color props), or `StyleSheet` (layout) — empty when Spec token is Gap. Do not invent token ids. Do not paste hex into RN. Do not snap distinctive sizes onto a nearby token. Do not put color in `style`.

### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Line → dock row gap | **16 px** (home dock host) | — | — | Gap — literal 16. The ephemeral pill's seat is 14 above the row (`dimension.space.ephemeralGapAboveRow`) — a different occupant; do not snap. The isolated stage's 8-px-in-a-46-px slot is harness. |
| Line max width | 300 px, centered on the frame axis; wraps centered if a prompt exceeds it | — | — | Gap — literal. |
| Text → chevron disc gap | 6 px | — | — | Gap — literal. |
| Chevron disc | 18 px circle | `dimension.radius.full` (radius only) | `StyleSheet` | Size 18 is a Gap literal. |
| Chevron glyph | up-pointing chevron, 9 px box, 1.4 px stroke, round caps and joins | — | — | Gap — literal. Path in a 10-unit box: (2, 6.5) → (5, 3.5) → (8, 6.5). |
| Line press target | text + gap + disc, one line tall (≈ 18–20 px visual) | `dimension.size.minHitTarget` (44) | `StyleSheet` / hit slop | Reach ≥ 44 effective height with hit slop. It must not reach into the dock row — the 16 px gap below is the limit on that side. The line is already wide; no horizontal slop needed. |
| Dial anchor | bottom edge 8 px above the line's top edge; horizontally centered on the line | — | — | Gap — literal 8. |
| Dial row height / pitch | **36 px** | — | — | Gap — distinctive; also the scrub unit (36 px of travel = one row). Does not scale with dynamic type. |
| Row padding | 16 px each side; text never wraps | — | — | Gap — literal 16. `dimension.space.ephemeralPadX` is 16 but a different role. |
| Column width | hugs the widest row; every row and the thumb stretch to that width | — | — | Structural fact, no number. |
| Row order | first prompt at the bottom, last at the top | — | — | Structural fact. |
| Dial height | rows × 36 (144 at four rows) | — | — | Derived. |
| Thumb | full column width, radius full, height 36 + stretch | `dimension.radius.full` | `StyleSheet` | |
| Thumb stretch | `min(lean × 26, 13)` px, where lean is the 0–0.5 fractional distance toward the next row. Dragging up grows the top edge; dragging down grows the bottom edge. | — | — | Gap — distinctive. Max 13 px. Geometry driven by the drag, not by a spring. |
| Commit-vs-sticky threshold | 8 px vertical | — | — | Gap — literal. |
| Let-go distance, top and bottom | **0.5 row = 18 px** of travel past the first or last row | — | — | Gap — distinctive. Derived from the pitch (half of 36); if the pitch ever changed, this follows it. |
| Let-go distance, sides | **24 px** past the column's left or right edge | — | — | Gap — literal. Measured from the column (the widest row plus its padding), not from where the press began. |
| Dock row (orb 72, discs 43, gap 16, glyph 30) | provenance only | — | — | Keep the destination dock exactly as its `chat-actions` contract has it. This doc does not resize it. |

### Typography

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Resting line | 13 px, weight 500, tracking −0.01em (−0.13), centered, in typographic quotes | `fontWeight.medium` (500) | `className` (weight) | Size 13 and tracking −0.13 are Gaps. `dimension.type.navIsland` (13), `number.letterSpacing.navIsland` (−0.13), and `chat-actions.layout.workingCopyFontSize` (13) match by number but are the wrong role — do not bind. |
| Dial row | 13 px, weight 500, tracking −0.13, one line, quoted | `fontWeight.medium` | `className` (weight) | Same Gaps as the line — line and rows are one type style on purpose. |
| Quotes | curly double quotes around every prompt, line and rows | — | — | Content, not decoration. Keep them. |
| Dynamic type | — (web) | `number.maxFontSizeMultiplier` (1.35) | component prop | Cap the line and the rows (`a11y.dynamic-type-cap` — extend its examples to this surface). 13 × 1.35 ≈ 17.6, which still sits inside a 36 row. If scaled copy overflows a row, shorten the prompt — never change 36. |

### Color and material

The prototype is **light-only**. Every row below needs a dark stop decided in the destination (`color.scheme-required`).

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Resting line text | `#636363` | — | — | Gap. `color.board.inkSecondary` and `color.home.menuInkSecondary` carry this exact light stop with **different dark stops**, and neither role is "dock line over home, board, and thread". Do not bind by number. |
| Chevron stroke | `#636363` | — | — | Same Gap as the line — one ink for text and glyph. |
| Active row text | `#0d0d0d` | — | — | Gap. Value-matches `color.board.ink` / `color.home.menuInk` — wrong roles. |
| Inactive row text | `#969696` | — | — | Gap. Value-matches `color.board.inkTertiary` / `color.home.menuInkTertiary` — wrong roles, different dark behavior. |
| Thumb fill | `#17141b` at **8 %** alpha | — | — | Gap. The hex equals `color.surface.invertedMid`'s light stop and is one step off `color.voice.orb` (`#16131B`). The role is neither: it is a translucent highlight over content, cut from the orb's ink. No 8 % step exists — add one in the destination. Do not bind `invertedMid`, do not paint a hex, do not use `THEME.voiceOrb` at 0.08. Dark stop: Open question 3. |
| Chevron disc fill | `#17141b` at 8 % | — | — | The same token as the thumb, on purpose. |
| Veil | pure defocus, **no painted wash**: ≈ 16 px blur, saturation 1.06, rising **360 px** from the bottom of the frame with a feathered top edge (solid up to 55 % of its height, fully clear at the top) | — | — | Gap — distinctive. Shorter and quieter than the hold-to-talk melt. Use the destination's own defocus material at these proportions. |

### Motion intent

| Role | Prototype | Notes |
| --- | --- | --- |
| Rest cycle | one prompt every 4500 ms, looping in order; paused while the dial is up; no cycle with fewer than two prompts | 4500 is a literal. Not a live region — it must not announce on each swap. |
| Prompt swap | wait-swap: outgoing opacity → 0, y 0 → −6; then incoming opacity 0 → 1, y 8 → 0; each 320 ms, curve (0.32, 0.72, 0, 1); 6 px blur on both ends | Curve = `cubicBezier.easeDrawer`. Never two prompts at once. Blur is intent only. |
| Line enters / leaves the slot | same move as a prompt swap (y 8 → 0 in, 0 → −6 out, 320 ms, same curve) | Used when the line gives way to a run and when it returns. |
| Hold | 300 ms from press to open | Literal. Shorter press = tap. |
| Dial open | opacity 0 → 1, y 16 → 0, scale 0.94 → 1, blur 6 → 0; spring 360 / 28, **clamped** so y and scale cannot pass rest; transform origin bottom-center | It grows up out of the line. |
| Dial close | opacity → 0, y → 12, scale → 0.96, blur → 4; 180 ms, curve (0.32, 0.72, 0, 1) | Faster than the open. Same close for commit, fold, and cancel. |
| Line under the dial | opacity 1 → 0 on open, 0 → 1 on close; 160 ms ease-out; no movement | It holds its seat the whole time. |
| Thumb travel | spring 460 / 27 on both top edge and height, **unclamped** | The requested "subtle spring" snap. Leans up to 13 px toward the drag (geometry), snaps to the next row when the drag crosses the half-way point, settles to a clean stadium. |
| Row emphasis | color tertiary ↔ primary ink, scale 0.96 ↔ 1; 160 ms ease-out | Follows the thumb's row. |
| Scrub tracking | 1:1 with the finger, 36 px per row. The active row stops at the first and last row; travel past them leans the thumb outward (≤ 13 px) and then lets it go at half a row. No rubber band on the rows themselves. | |
| Thumb lets go / picks up | opacity 1 → 0 on leaving the hand, 0 → 1 on return; 140 ms ease-out. Rows follow on their own 160 ms emphasis tween. | Opacity only — the thumb does not shrink, slide, or bounce away. Already reduced-motion safe. |
| Veil | height rises to 360 px on a 240 / 30 spring; opacity over 260 ms ease-out; a slow breath swells the blur ± 2 px on a ≈ 8.8 s cycle | The breath is ambient polish; drop it under reduced motion and keep a static defocus. |
| Haptics | none — the prototype is web | Not a designer fact either way. Open question 2. |
| **Must not animate** | the dock row (orb and discs hold perfectly still); the content under the veil (no scale, no translate); the row order; the prompt text inside a row | A surface that shifts under a press reads as a bug, not focus. |

### Content contract

- **Prompt:** one short utterance, sentence case, in quotes, one line in the dial. Measured sets run 3–4 prompts; the longest measured prompt is 29 characters ("Find a dinner spot for Friday"). Rows never wrap, so every prompt must fit one line at 13 px inside the frame's side insets.
- **Count:** 0 prompts → no line. (In the prototype host an empty set falls back to a plain resting hint; the destination has no resting hint, so the slot is simply empty.) 1 prompt → the line shows it and is still tappable, but with **no chevron disc and no dial** — a chevron that reveals nothing is a dead affordance. 2+ → full behavior.
- **Order:** the first prompt is the default resting prompt and the bottom dial row. Put the most likely next thing first.
- **Stability:** the set must not change while the dial is up or a press is down. Swap sets only at rest.
- **After a send:** the prototype leaves the cursor on the sent prompt (static sets). With generated sets, the sent prompt should not come back as the next resting prompt.
- **Per-surface sets:** the prototype swaps the whole set when the surface changes (home vs board), at rest, with the normal line swap.
- **A11y:** the line is one labelled pressable — `Say "<prompt>", hold for more` — with an expanded state. Its default activation **sends the showing prompt**, same as a sighted tap. Press-hold-drag is not reachable by assistive tech, so a **named extra action** on the line opens the dial in its sticky state: a list of options with one selected, each row activatable, dismiss closes it. Every row a sighted user can send must be reachable this way. The cycling line is not a live region.

---

## Additional builds (not prototyped)

The prototype proves the control. It does not prove where the prompts come from. Three states still need designing and building. Everything in this section is the designer's brief, not measured fact. **Example prompts are design copy that shows the shape — they are not strings to ship.**

### What the prototype does demonstrate

- Prompt sets are **per surface** and hand-written: a home set (4), a board set (3), a thread set (4).
- The thread set is **not** thread-aware — the stage seeds a Thai-food exchange and still suggests weekend plans. That is harness, and it is exactly the gap this section closes.

### The context ladder

Use the most specific rung that has enough to say. Fall back one rung at a time.

| Rung | What is known | What the hand should do | Example hand |
| --- | --- | --- | --- |
| **0 — Blank** | A new conversation. No project, no tasks, no turns. | Teach range. Show starters that prove what the assistant can do, each one answerable **for this user right now**. | "Plan a Saturday in the city" · "Find a dinner spot for Friday" · "What can you book for me?" |
| **1 — Project shell** | A project title and some tasks. No conversation yet. | Move the project. Lead with the next open task as something you would say; follow with a status question. | For *Kyoto in the fall* with open tasks *Book flights*, *Reserve ryokan*: "Book the Kyoto flights" · "What's left for Kyoto?" · "Find a ryokan near Gion" |
| **2 — Live conversation** | Settled turns (plus the project and tasks, if any). | Continue the thought. Lead with the natural follow-up to the last answer; keep one prompt that returns to the project's open work. | After a Thai-restaurant answer: "Book Farmhouse for 7" · "Anything closer?" · "What else is on Saturday?" |

### Rung 0 — the empty state

This is the first thing a new user reads on the dock, so it carries the most weight.

- **Honest starters only.** A starter the assistant cannot answer yet ("What's on this weekend?" with no calendar connected) is a dead affordance. Starters must be filtered by what this user has connected.
- **Not authored in the client.** `ia.no-hardcoded-domain` keeps domain copy out of the client; starter sets are served, like every other rung.
- **One voice with the greeting.** Where the home greeting asks "what would you like to do?", the line is the dock's quiet answer to it. Starters should not repeat the home's own lanes word for word.
- **Nothing to say is a valid state.** If no starter survives the filters, the slot is empty and the dock rests exactly as it does today. No placeholder line, no generic "Ask me anything".
- **Loading is silent.** While the first set is on its way, the slot is empty. No shimmer, no skeleton line — the line simply develops in when it has something to say.

### Rung 1 — project title and tasks

- Draw from **open** tasks only. A completed task is never suggested.
- Say the task the way a person would, not as the task's stored title. "Book flights" under *Kyoto in the fall* becomes "Book the Kyoto flights".
- Include one **status** prompt ("What's left for Kyoto?") so the hand is useful even when no single task is obviously next.
- If something is time-bound (a hold that expires, a deposit due), that prompt goes first.
- All tasks done → the hand shifts to wrap-up, or falls back to Rung 0 if there is nothing honest to say.
- One task or none → fewer prompts, not padded ones. The count rules in the Content contract apply.

### Rung 2 — full conversation

- The first prompt is the most likely **follow-up to the last settled assistant turn** — act on it, refine it, or ask the obvious next question.
- Refresh **after a turn settles**, never during a run and never while the dial is up.
- Do not offer what was just said. A prompt the user sent in the last turn does not reappear in the next hand.
- Keep at least one prompt that reaches back to the project's open work when a project exists, so a long conversation never loses the thread of what still needs doing (Open question 1).
- A turn that ended in a decision surface, a receipt, or a question from the assistant changes what "next" means. The prompts need to know how the turn ended, not just what it said.

### Rules for every generated prompt

1. Speakable: something you would say aloud, first person, sentence case.
2. Short: one line in the dial at 13 px. The prototype's longest is 29 characters.
3. Real: sending it must produce a useful turn. No prompt the assistant would answer with "I can't do that yet".
4. Distinct: no two prompts in a hand that lead to the same turn.
5. Specific where it can be: name the project, the place, the day. "Book the Kyoto flights" beats "Book flights".
6. Ordered: most likely first.
7. Quiet on failure: if a set fails or is late, fall back a rung. Never show an error in the line.

---

## Do not carry

- Hash routing, the prototype switcher, and the stage's seeded Thai-food thread.
- **The isolated stage's veil** — a full-frame white wash at 60 % over a 2 px blur. It is harness, and it is exactly the "frost wall / flat scrim" the destination's melt grammar rules out. Carry the home dock's zoned defocus.
- **The isolated stage's hint slot** (46 px min-height, line seated 8 px above the row).
- **The post-send arc on the 10F stage** — the floating ink status chip, the three scripted status beats, the bloomed reply card, the reading hold and melt. That is the older 10-series harness arc. The destination already owns sent-turn feedback (`chat.in-dock-status`, `chat.body-dismiss`); a sent suggestion uses it unchanged.
- **The utterance echo.** A suggestion is sent text, not a recognizer result. `chat.utterance-echo` and its "What I heard" block do not apply.
- The scripted `reply` paired with each prompt. Prompts are sent as real turns.
- Orb-tap-speaks-the-armed-suggestion (harness).
- The stage's flanking discs as furniture (inert + and keyboard). The destination's dock controls are real and unchanged.
- The home host hiding its card captions while the dial is up — host-specific clearing of that prototype's layout. The carried intent is only "nothing competes in the rows' airspace."
- The web stack (framer-motion springs as API, Tailwind classes as syntax, CSS `filter` / `backdrop-filter` / mask techniques, pointer capture, document listeners). Measured values above are the contract.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#chat-interactions-10g` (Suggestion Notch) | `src/components/chatfeedback/ChatSuggestionStage.tsx`, `variant="edge"` | Same prompts and the same thumb grammar, but hosted on a molded tab in the frame's right edge with an ink panel, a white thumb, rows running top-down, and a bare tap that opens sticky instead of sending. A different control. Do not blend its ink panel or white thumb into 10F. It also still has the **older gesture** — no slide-off cancel, and a press outside passes through. Do not read 10G for exit behavior. |
| `/#chat-feedback-10a` … `10e` | `src/components/chatfeedback/ChatFeedbackStage.tsx`, `ChatFeedbackEcho.tsx` | Working and reply feedback after a turn is sent. 10F ends where they begin. |
| Inline "Follow-up" dock chips | `src/components/demo/VoiceControl.tsx` (`suggestions` prop) | A different suggestion surface: chips dealt out of a compact pill while a details sheet has focus. Action chips, not utterances; no dial. |
| Hold-to-talk melt | `src/components/demo/VoiceControl.tsx` (veil `full`) | The tall 640 px veil, bottom glow, and liquid shimmer belong to the orb's hold-to-listen. The dial's veil is the shorter, quieter sibling. |
| `/#secrets-demo`, `/#secrets-demo-menu` | `src/components/demo/SecretsDemoHome.tsx`, `SecretsDemoMenuHome.tsx` | Hosts. They prove the dial in a real dock and the per-surface set swap; their home content is its own carryover. |

---

## Grill resolutions

- **Ink (settled):** line `#636363`, active `#0d0d0d`, inactive `#969696` stay Gaps. `color.board.ink*` and `color.home.menuInk*` are light-stop twins with different dark stops, and neither role is the dock line over home, board, and thread (`color.scheme-required`).
- **Thumb / disc 8 % (settled as Gap; dark stop open):** measured fill is `#17141b` at 8 %. The prototype orb and thumb share that literal; the destination orb is already `color.voice.orb` by role. This wash is a new step over content — do not bind `color.surface.invertedMid` (number match, wrong role), do not paint `voice.orb` at 8 % ad hoc, do not use the hsl `THEME.voiceOrb`. Add the step in the destination. Dark behavior is Open question 3.
- **Type (settled):** 13 and −0.13 stay Gaps. `fontWeight.medium` binds via `className`. Same-number tokens (`type.navIsland`, `letterSpacing.navIsland`, `workingCopyFontSize`) are wrong-role.
- **Springs vs `motion.no-overshoot` (settled):** the stretch `min(lean × 26, 13)` is drag geometry, not overshoot — carry. Thumb snap 460 / 27 (ratio 0.63) is the requested "subtle spring" — carry unclamped, named as an exception on the new rule. Dial-open 360 / 28 (ratio 0.74) is an entrance landing in place — carry the values, clamped. Veil 240 / 30 already clears the floor.
- **Veil (settled):** the home dock's zoned defocus carries (360 px, ≈ 16 blur, saturation 1.06, feathered top). The isolated stage's full-frame wash is harness. `overlay.hold-melt-zone` does not govern the dial; it is the material cousin.
- **Line → dock gap (settled):** 16, from the live host. Not the ephemeral pill's 14, not the stage's 8-in-46.
- **Ladder (settled):** the line is the occupant of the ephemeral band's default slot, not a new floating shape. It yields to visible floating ephemerals and stands down when the dock leaves default mode. Listening and working copy stay in the capsule (`chat.in-dock-status`) — do not restore a floating Listening pill.
- **Hold 300 (settled by the designer):** stays 300 as measured, even though the destination orb's hold is 250 and the line is therefore the longer of the two. Do not bind `duration.holdToListen`.
- **Backing out of a scrub (settled by the designer, then built and measured):** sliding off the hand in any direction — top, bottom, or sides — lets the thumb go and a release sends nothing. Ends at half a row (18 px) of over-travel; sides at 24 px past the column edge; thumb fade 140 ms. The grill flagged the pull-down exit as heading toward the bottom of the screen; the gesture starts on the line, not at the screen edge, so it carries — with an on-device check noted in the paradigm section.
- **Tap-away (settled by the designer, then built):** the first press outside the open dial only folds it. The earlier pass-through behavior (one press both dismissing and acting) is gone from the prototype.
- **Dynamic type (settled):** cap 1.35 on line and rows; pitch 36 does not scale. Overflow means shorter copy.
- **Hit target (settled):** ≥ 44 effective via hit slop, never reaching into the dock row. `space.min-hit-target` is underspecified — honored, not resolved. While the dial is open the line takes no presses.
- **A11y (settled):** default activation sends the showing prompt; a named extra action opens the sticky list, which is the required accessible path to every row.
- **Count (settled):** 0 → no line; 1 → line, no chevron, no dial; 2+ → full. Derived from `ia.no-dead-affordances`, not an escalation.
- **Post-send (settled):** the 10F chip and card are harness. A sent suggestion uses the destination's sent-turn road, and `chat.utterance-echo` does not apply.
- **Pressed (settled):** `control.pressed-feedback` opacity on the short-press window. No scale.
- **Additional builds (settled as brief):** stays in this doc as a content and behavior brief. Examples are design copy, not strings to ship.
- **Fact corrections from the grill:** an empty set *is* exercised in the prototype host (it falls back to a plain hint); the stage's 46 px slot is not destination room for the hit target; `space.dock-clearance` and the `chat-actions` contract disagree on row height (82 vs 96) in spec 0.26.0 — this doc depends on neither number, but look up the live one before doing clearance math.

---

## Open questions

None of these block building the control. Each has a default the builder can proceed on.

1. **Mixing rungs in a live conversation.** In Rung 2, when a project also has open tasks: all follow-ups, or follow-ups plus one project prompt? **Default: follow-ups plus one project prompt**, as written in Additional builds.
2. **Haptics.** The web prototype has none. A light tick per row snap, a firmer one on send, and nothing on let-go would match the reference interaction. **Default: none, until the designer says otherwise** — do not invent a haptic language here.
3. **Thumb and disc in dark.** The 8 % wash is cut from the orb's ink. The destination orb inverts in dark (near-white). Should the thumb follow it (a pale 8 % wash on the dark canvas), or stay a dark tint? **Default: follow the orb**, so the thumb and the orb stay one material in both schemes — confirm before shipping dark.
