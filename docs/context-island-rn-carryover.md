# Context island (title chip) — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

This handoff changes shipped product: the production chip reads **"Decide"** with the topic as a subtitle beneath it. The prototype's island reads **the topic only, on one line**, and the pill hugs that copy. Build the prototype's naming and the prototype's pill style.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. Unmatched **dimensions** stay literals in `StyleSheet` — do not snap them to a nearby token. Unmatched **colors** do not go in `style` (native ignores `hsl()` in `style`; never paste hex) — they need a destination `className` or bound `THEME` key after your spec lookup. This doc does not invent that key.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- Do not snap: title `#171717` → ink `#0d0d0d`; fill `rgba(250,250,250,0.7)` → surface `rgba(255,255,255,0.72)` or plain white; radius 24 → a "pill/full" radius token; text ceiling 176 → a round 180; thread padding 9px → 8 or 10; tracking `+0.12px` → the body's `-0.01em`; badge radius 30 → the island's 24; thread top inset `safe-top + 6` ↔ list-surface top inset `safe-top + 10` (they are different on purpose).
- Do not give the island a fixed width or a fixed height. Width hugs the copy (plus the badge in the thread). Height derives from padding + the tallest child. The only written width limit is the title's 176px ceiling, and it caps the **text**, not the pill.
- Do not re-introduce a verb prefix, a second text line, or a subtitle slot. One line. Ellipsis past the ceiling.
- Do not center the thread title inside its 176px ceiling box — it is left-aligned and ellipsizes on the right. Do not let the list title wrap, and do not give the list painting a ceiling it never had.

---

## Synopsis

The chip is the **context island**: the one piece of chrome that names what the conversation is deciding. It is painted twice. In the thread it is a tappable frosted pill — title plus a quiet receipts badge — that hugs its copy up to a 176px text ceiling, enters with a fade/scale/drop settle whenever the conversation is named or renamed, and is entirely absent while a draft has no name. On full-result surfaces (sports schedule, flights list) a badge-less copy names the inquiry itself — "Spurs Schedule", "Flights to SFO" — static, centered between the corner glyphs. The naming contract: **topic only, one line** — no "Decide" prefix, no subtitle — and the pill's width is the copy's width. The style pass rides along: `rgba(250,250,250,0.7)` fill over a 12px backdrop blur, 1px solid white hairline, radius 24, a soft 40px-blur shadow at 10% black, 12px/500 type tracked `+0.12px` in `#171717`. No design-spec is configured locally, so every token mapping stays a Gap for the destination to resolve.

---

## Source

| | |
| --- | --- |
| Hash route | `/#list-results-8c` (the screenshotted sports schedule). The same island grammar is shared chrome on `/#transaction-2a`/`2c`/`2d`/`2e`/`2f`/`2h`, `/#list-results-8a`/`8b`/`8d`, and `/#receipt-objects-4c`. |
| `id` / `tag` / `label` | `list-results-8c` / `8C` / Sports — anchor route; the thread island is shared chrome, not 8C-private |
| `ambient` | `composer` |
| Named interaction | The context island (top title chip): topic-only naming, fit-to-copy sizing, and the chip's visual style. Two paintings — thread island (badge, tappable) and full-list island (badge-less, static). |
| Design-spec | not resolved locally — all mappings Gap |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/ConversationHeader.tsx` (the thread island: fit-to-text + badge, entrance, press, absent state)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/SportsListView.tsx` (the badge-less list-surface island: "Spurs Schedule" / "NBA Standings" / "Spurs Tickets")
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/FlightListView.tsx` (same list-surface island: "Flights to SFO")
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/SportsView.tsx`, `StaysView.tsx`, `FlightsView.tsx`, `TransactionView.tsx` (threads passing the conversation name)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/shell/MobileAppShell.tsx` (`--safe-top` = `max(env(safe-area-inset-top), 22px)` — a web simulation; the destination uses its own safe-area inset)
- `/Users/jaradbell/Documents/Secrets.dev/src/styles/globals.css` (type stack, body tracking `-0.01em`, reduced-motion collapse)
- `/Users/jaradbell/Documents/Secrets.dev/public/nav/ticket.svg` (receipts badge glyph)

---

## Principles (do not break)

1. **The island names the decision, not the action.** The copy is the topic the user is deciding on — "Spurs Schedule", "Flights to SFO", "Sisters Birthday Weekend." Never a verb prefix ("Decide"), never a two-line title/subtitle stack. This deliberately replaces the production treatment.
2. **The pill is the copy's size.** Width hugs the text (plus the badge in the thread). The only ceiling is 176px on the thread title's text, after which the line ellipsizes. Short names get a small pill; there is no minimum width and no dead pill.
3. **No name, no island.** A conversation that is not a thing yet (an unnamed draft) shows nothing in the center column — not an empty pill, not a placeholder word. The island arrives the moment the conversation is named, with its entrance.
4. **A rename replays the arrival.** When the title changes, the island plays its entrance again (fade + scale + drop settle). The naming moment is the beat; there is no crossfade between old and new words.
5. **One material, two jobs.** The thread island is a doorway (it opens the conversation's collected receipts, and will collect them — the ticket badge is the first hint). The list-surface island is a label — no badge, no press, no tap. Same paint, different affordance. Do not give the label a press state or the doorway's badge to the label.
6. **The island is chrome, centered between corner glyphs.** It sits in the center column of a `1fr auto 1fr` header row and stays seated regardless of which corner glyphs a host shows. The two paintings stack differently: the **thread** header overlays the thread — content scrolls beneath it, and the frosted material is what keeps the pill legible over moving content. The **list-surface** header is in-flow and consumes its own row; list rows do not scroll under the pill. The frost paint stays on both; the "legible over moving content" job is thread-only.

---

## Interaction paradigm

One island, two paintings, one naming contract.

```
thread, unnamed draft
  └─ center column empty (no island)
thread gains a name  →  island enters (fade 0→1, scale 0.92→1, y −4→0, 320ms)
  ├─ rename          →  entrance replays with the new word
  ├─ tap             →  opens the conversation's collected receipts
  └─ press           →  pill compresses to 0.97 while held
full-list surface (schedule / standings / tickets / flights list)
  └─ badge-less island labels the inquiry; static; arrives with the surface, not on its own
```

**Fit-to-copy.** The pill lays out at the width of its content. In the thread: 12px left pad, title text (up to 176px, then ellipsis), 2px gap, the 26px receipts badge, 8px right pad. On list surfaces: 16px pads either side of the text, nothing else. Neither painting has a written width or height.

**Press and accessibility.**

- The thread island answers a tap; its accessible name is "Conversation: {title}". Press compresses the whole pill to 0.97 about its center, 200ms, ease-out, transform only — no opacity dip.
- The list-surface island is not a control. No press, no accessible button role.
- The corner glyphs beside the island (collapse, menu, back) are bare 44×44 glyph targets with a 0.90 press scale — siblings, not this handoff.

**Who owns the moment.** The host screen owns the header row and chooses the corners; the island owns only the center column and its own naming. Hosts that draw their own top-right chrome leave that column empty rather than stacking a second control — the empty column is the carry; the placeholder element the web uses to hold the grid cell is web-only. In the thread, content scrolls beneath the overlaying header and its protective scrim — the scrim is sibling chrome (out of scope), but the thread island must stay legible over moving content, which is what its frosted material is for. The list-surface header is in-flow; nothing scrolls under it.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. **Spec token** is a `tokens.json` path when the value matches, else `Gap (resolve in destination)`. **RN expression** is NativeWind `className`, a bound `THEME` key (color props), or `StyleSheet` (layout) — empty when Spec token is Gap. Do not invent token ids. Do not paste hex into RN. Do not snap distinctive sizes onto a nearby token. Do not put color in `style`.

### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Header row | three columns `1fr auto 1fr`, vertically centered; the island is the `auto` center and stays centered on the screen axis | Gap (resolve in destination) | | Gap |
| Header horizontal inset | 16px (`px-4`) | Gap (resolve in destination) | | Gap |
| Thread header top inset | safe-area top + 6px | Gap (resolve in destination) | | Gap |
| List-surface header top inset | safe-area top + 10px. Different from the thread's 6 on purpose | Gap (resolve in destination) | | Gap |
| Island radius | 24px, both paintings | Gap (resolve in destination) | | Gap |
| Island border width | 1px, both paintings | Gap (resolve in destination) | | Gap |
| Thread island padding | 9px vertical, 12px left, 8px right (tighter right pad seats the badge) | Gap (resolve in destination) | | Gap |
| Thread title → badge gap | 2px (`gap-0.5`) | Gap (resolve in destination) | | Gap |
| Thread title text ceiling | `max-width: 176px`, single line, ellipsis. Caps the text node, not the pill | Gap (resolve in destination) | | Gap |
| List island padding | 10px vertical, 16px horizontal (`px-4 py-[10px]`) | Gap (resolve in destination) | | Gap |
| Island width / height | none written. Hug content both axes; height = padding + tallest child | — | `StyleSheet` (absence: write no width/height) | |
| Receipts badge box | 26×26 derived (18px inner box + 3px padding + 1px border), radius 30 | Gap (resolve in destination) | | Gap |
| Badge inner box | 18×18, centers the glyph | Gap (resolve in destination) | | Gap |
| Ticket glyph | drawn 9px tall, width natural (asset ratio 9.625 : 7.875 ≈ 11px wide), round-cap strokes | Gap (resolve in destination) | | Gap |
| Corner glyph targets | 44×44 (siblings; listed so the 176px ceiling's job — clearing these corners — is legible) | Gap (resolve in destination) | | Gap |

The badge radius 30 on a 26px box renders fully round; keep the written 30, do not rewrite it as 13 or "full" and do not reuse the island's 24.

The width/height row is an absence contract, not a spec lookup — do not search `tokens.json` for a width. After destination lookup, unmatched dimensions in the other rows may become `StyleSheet` literals; the width/height row stays "write no width/height."

### Typography

Type stack is the system sans: SF Pro Display / SF Pro Text, then Inter. `font-medium` is 500. The body sets `letter-spacing: -0.01em`; the island title replaces that with an absolute `+0.12px`.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Island title (both paintings) | 12px, weight 500, tracking `+0.12px`, color `#171717`, one line; thread title is left-aligned and ellipsizes on the right past 176px | Gap (resolve in destination) | | Gap |

No `line-height` is written on the title; the text node sits in its natural line box and the pill's padding does the centering. Do not add one.

The thread title is `text-left`: when the line hits the 176px ceiling it ellipsizes on the right. Do not center the title inside the ceiling box. List titles are also one line; the prototype writes no nowrap/ellipsis/max-width on them because the measured inquiry names always fit — that is not permission to wrap, and not a license to invent a 176px ceiling for the list painting. An overflowing inquiry name in the destination is a content problem to escalate, not a missing ceiling.

### Color and material

The island's material is a frost: a translucent near-white fill over a 12px blur of whatever sits behind the pill, inside a 1px solid white hairline, lifted by a very soft, very wide shadow. All four parts are the style; dropping the blur or the white border flattens the chip into a plain gray pill. Native can paint this frost — only the CSS backdrop-filter technique is web-only. How the destination achieves the blur is its own choice; this doc carries the material, not the technique.

The press is scale only. Do not substitute the stack's example `active:opacity-80` — this island has no opacity dip. And no prototype hex or rgba from this table goes into a component or `style`; unmatched colors wait for a destination `className` or bound `THEME` key (the shadow color, via `style` + `Platform.select`, is the stack's one documented exception, and only after lookup).

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Island fill | `rgba(250,250,250,0.7)` — not pure white, not the app's `surface` `rgba(255,255,255,0.72)` | Gap (resolve in destination) | | Gap |
| Island backdrop blur | 12px blur of content behind the pill | Gap (resolve in destination) | | Gap |
| Island border | 1px solid `#ffffff` | Gap (resolve in destination) | | Gap |
| Island shadow | `0px 2px 40px rgba(0,0,0,0.1)` — soft and wide, barely a lift | Gap (resolve in destination) | | Gap |
| Title color | `#171717`. Not the body ink `#0d0d0d` | Gap (resolve in destination) | | Gap |
| Badge fill | `#f5f5f5`, opaque (no frost on the badge) | Gap (resolve in destination) | | Gap |
| Badge border | 1px `#ececec` | Gap (resolve in destination) | | Gap |
| Ticket glyph stroke | black, stroke width 0.875 at asset scale (≈1px drawn), round caps/joins; lives in the asset | Gap (resolve in destination) | | Gap |

### Motion intent

| Role | Prototype | Notes |
| --- | --- | --- |
| Island entrance | opacity 0→1, scale 0.92→1, y −4→0; 320ms; cubic-bezier(0.32, 0.72, 0, 1) | Plays when the island first earns a name. One beat, all three channels together, about the pill's center. |
| Rename | the entrance replays with the new title | On the web this is a keyed remount; the carry-over fact is the replay, not the remount. No crossfade, no width morph between old and new word — the old pill is gone, the new one enters. |
| Thread island press | scale 1→0.97 while pressed; 200ms; ease-out | Transform only. No opacity dip. Center origin. |
| List-surface island | no motion of its own | It rides its surface's open/close. That surface morph (clip from the View More pill) is not this handoff. |
| Island exit | none written | When a thread is left, the island goes with the screen. Do not design a bespoke exit. |
| Reduce Motion | none designed for this control | The prototype's page-wide CSS collapse would snap the press transition, but no bespoke reduced-motion behavior is written for the island. Do not invent one in this doc's name. |

### Content contract

**One slot: the topic.** A short noun phrase naming what the user is deciding on, Title Case as given. No verb prefix. No subtitle. The chip never explains itself.

| Painting | Title examples (measured) | Badge | Tap |
| --- | --- | --- | --- |
| Thread island | "Sisters Birthday Weekend" (dining / flights threads), "Spurs Season" (sports thread), "LA Long Weekend" (stays thread) | ticket badge, trailing | opens the conversation's collected receipts |
| List-surface island | "Spurs Schedule", "NBA Standings", "Spurs Tickets" (sports modes), "Flights to SFO" (flights list) | none | none |

The thread title is the conversation's name; the list title is the inquiry's name — shaped like *subject + facet* ("Spurs Schedule") or *object + qualifier* ("Flights to SFO"). An absent **or empty** name means an absent island (thread only; a list surface always has an inquiry to name). The badge is a quiet ticket glyph only — no count, no label.

---

## Do not carry

- Web-only mechanics: hash routing, DOM portals into the viewport element, the keyed-remount technique behind the rename replay, CSS `backdrop-filter` as a technique (the material fact — translucent fill over a 12px blur — is the carry), `aria-*` attribute names as the native API.
- The production chip's "Decide" + subtitle treatment. This handoff replaces it; do not keep a subtitle slot "just in case."
- The header's protective scrim (116px progressive blur, tint `rgba(252,252,252)` 0.7 → 0.25 at 45% → 0 at 80%) — sibling chrome with its own job.
- The list surfaces' melt bands under their headers (sports 28px, flights 40px, tint `rgba(252,252,252)` 0.9 → 0 at 70%) — sibling chrome, not the island.
- The corner glyph buttons' own designs (collapse chevrons, menu dots, back chevron) beyond the 44×44 target and 0.90 press already noted as context.
- The full-list surfaces themselves: the clip-open morph from the View More pill, chips rails, filter rows, list content.
- What the receipts tap opens (the trip file surface) — the island's job ends at "it is the doorway."
- Library and stack choices from the web prototype.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| Receipt sandbox `/#receipt` | `src/components/receipt/ConversationHeader.tsx` | A 1:1 fork of the island with identical numbers. The transaction component is the source of truth. |
| Home 5B / 5C | `src/components/home/ProjectGrid5B.tsx`, `ProjectGridHome.tsx` (TrioChrome) | A morphing pill in the same frosted material (`p-1`, layout spring 380/32) that swaps segment content. Different control: TrioChrome owns the name on trio routes, so the header island there intentionally receives **no title** and the two never double up. Do not borrow its 4px padding or its 380/32 spring. Other 5B chrome may still pass a named title; that is not this handoff. |
| Stays full list | `src/components/transaction/StaysListView.tsx` | Carries **no** island. Its map header uses a floating 48px back disc in the same material. Do not add an island there on this doc's authority. |
| Thread headers generally | `TransactionView.tsx`, `SportsView.tsx`, `StaysView.tsx`, `FlightsView.tsx`, `FlightBookingView.tsx` | Hosts that pass the title and corner handlers. Their threads, decks, and flows are other handoffs. |
| Receipts gallery 4C | `ReceiptGalleryConversation.tsx` | Renders the island as set dressing over a gallery; nothing island-specific beyond what is here. |

---

## Grill resolutions

- Stacking split corrected: the thread header overlays scrolling content; the list-surface header is in-flow and nothing scrolls under it. Same centering grammar, different stacking. "Legible over moving content" is a thread-only job; the frost paint stays on both.
- The thread title is left-aligned; at the 176px ceiling it ellipsizes on the right. It is not centered inside the ceiling box.
- Anchor route is 8C (the screenshot), but the island is shared chrome; the Source table says both, and the thread painting is documented from `ConversationHeader`, the list painting from the 8C/8A list surfaces.
- `#171717` stays distinct from ink `#0d0d0d`, and `rgba(250,250,250,0.7)` stays distinct from the surface token. Both are Gaps; neither is snapped. No prototype hex/rgba goes into a component or `style`.
- The 176px ceiling caps the text node, not the pill. The pill has no min or max width of its own. The width/height row is an absence contract, not a token lookup. The list painting gets no invented ceiling and no wrapping.
- Thread 9px vertical padding and list 10px vertical padding are both kept; so are the differing top insets (+6 vs +10) and the thread's asymmetric 12/8 side pads. They are two paintings, not one component with a bug.
- The badge is opaque (`#f5f5f5` on `#ececec`) inside the frosted pill — no frost on the badge, radius 30 kept as written, glyph drawn at its natural ratio (no stretch), no count.
- The rename replay is carried as a perceptible beat; the keyed remount that produces it on the web is named web-only. "No name, no island" covers an empty name too, not just a missing one.
- Native **can** paint the frost (translucent fill over a 12px blur); only the CSS backdrop-filter technique is web-only. The destination picks the technique.
- The press is transform-only (0.97, 200ms, ease-out, center). The stack's `active:opacity-80` example is not this control.
- The empty center column (hosts with their own top-right) is the carry; the web's placeholder grid-cell element is not.
- No subtitle slot survives. The production "Decide" treatment is named in the doc as the thing being replaced, per the user's decision. Nothing escalated.
