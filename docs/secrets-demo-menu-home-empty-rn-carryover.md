# xy Home Empty State (Landing / Create / Connect) — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- Press on list/lane rows is a **fill change** (`rgba(255,255,255,0.5)`, 150ms), not an opacity dip. When a token matches, express it as `className` `active:` background. Do not substitute `active:opacity-80`. Do not use function-form `style` on NativeWind pressables.

---

## Synopsis

The resting home is three vertical slots on one axis, paged by the right-edge notch (that pager is its own carryover doc — `secrets-demo-menu-notch-pager-rn-carryover.md`). This doc is the **contents of the three slots**. Landing: the agent speaks first — a centered two-line greeting ("Hi Jarad," / "what would you like to do?") — and the answer sits under it as a left-aligned list: Projects (title + status meta + provider-disc fingerprint) and Recent convos (glyph + title + timestamp). Create: a left-aligned "Start a project" header with one supporting paragraph at full column width, then six lanes — the decisions the agent runs end-to-end — each a row of line glyph, title, one-line promise, and a trailing +. Connect: the liquid goo logo cluster (blobs absorb and re-bud, carrying connectable-app logos), two lines of copy, one ink CTA pill. Every slot composes itself top-down on staggered rises, the way it would be spoken.

---

## Source

| | |
| --- | --- |
| Hash route | `/#secrets-demo-menu` |
| `id` / `tag` / `label` | `secrets-demo-menu` / `xy` / `Secrets Demo (5E Menu)` |
| `ambient` | `composer` (white canvas; mesh glow pooled at the frame's base) |
| Named interaction | The three slot contents of the Assistant face (`pages={['landing', 'create', 'connect']}`) |
| Design-spec | not resolved locally — all mappings Gap |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/components/voice/HomeStates.tsx` (LandingPage, CreatePage, FileRows)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/voice/EmptyState.tsx` (Connect slot)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/voice/LogoGoo.tsx` (Connect goo cluster)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/demo/SecretsDemoMenuHome.tsx` (host wiring)
- `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx`

---

## Principles (do not break)

1. **The agent speaks first.** The Landing slot opens with the greeting in the assistant's voice; the files below it read as the answer space. Greeting and list are one composition, not a header and a screen.
2. **One ink voice.** The greeting is a single color (full ink) at medium weight — no two-tone fade, no semibold. Heaviness was explicitly designed out.
3. **Centered question, left-aligned answers.** The greeting centers on the frame's axis (Google-app landing grammar); the lists below return to the left margin shared with the corner chrome (~24px).
4. **Rows are doorways, not cells.** No card chrome on list rows — bare rows on the ambient with a soft press tint. Project rows carry a provider-disc fingerprint; planning projects show a dashed empty disc where marks will collect.
5. **Screens compose themselves top-down** on staggered rises (greeting → projects → convos; header → lanes), the order they would be spoken.
6. **End-to-end promise copy.** Each Create lane pairs a verb ("Plan a trip") with how far the agent carries it ("Flights, stay, dinners — all booked"). The copy is the product story; carry it verbatim.
7. **Clear air from the notch.** List rows stop short of the right edge so provider discs / plus glyphs never collide with the notch (the lists' right inset is larger than their left bleed).

---

## Interaction paradigm

```
slot visible → rows develop in (staggered)
project row tap → doorway: goo veil → conversation (see project-board doc §Goo)
convo row tap   → same doorway (host may leave inert; in xy only wired titles drop)
create lane tap → affordance only in this prototype (no draft flow wired); press feedback still shown
Connect CTA     → affordance only (sketch)
```

- Press feedback on rows: background tint `rgba(255,255,255,0.5)` over the ambient, 150ms. Press feedback on the Connect CTA: scale to 0.97, 200ms ease-out.
- Slots re-run their entrance each time they become the visible page (remount per page swap).

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

All Spec token cells are **Gap (resolve in destination)** — no local design-spec was available. RN expression stays empty on Gap rows per contract.

### Slot 1 — Landing

#### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Slot padding | 24px horizontal; 126px top | Gap | | resolve |
| Greeting → list gap | 40px | Gap | | resolve |
| List left bleed / right inset | rows pulled 12px left of the 24px margin (row box at 12px from frame left); right edge held 8px inside the 24px margin (row box ends 32px from frame right). Row padding 12px → text at 24px (chrome-aligned); provider discs sit 44px from the frame's right edge. Do not write 40. Same pair on the Create lanes. | Gap | | resolve |
| Section label | 12px left padding offset aligns its text with row text; 6px bottom padding | Gap | | resolve |
| Project row | 12px horizontal padding, 14px vertical, 18px radius, 14px gap between text block and trailing discs | Gap | | resolve |
| Convo row | 12px horizontal padding, 12px vertical, 18px radius, 14px gap | Gap | | resolve |
| Rows gap | 2px | Gap | | resolve |
| Projects → Recent convos gap | 20px | Gap | | resolve |
| Provider disc | 24px circle; overlapped stack at −6px; white ring 1px | Gap | | resolve |
| Planning placeholder disc | 24px circle, dashed border 1.5px | Gap | | resolve |
| Convo glyph | 22px circle, 1.5px border; 11px chat glyph inside | Gap | | resolve |

#### Typography

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Greeting | 26px, weight 500 (medium), line-height 1.3, letter-spacing −0.01em, centered, ink. Two lines: `Hi Jarad,` / `what would you like to do?` (26px is the max size that holds the question on one line — do not upsize) | Gap | | resolve |
| Section label (`Projects`, `Recent convos`) | 12px, weight 600, letter-spacing −0.01em, **full ink** (deliberately not gray) | Gap | | resolve |
| Project title | 14.5px, letter-spacing −0.01em, ink, truncates | Gap | | resolve |
| Project meta | 11.5px, ink-secondary (e.g. `4 receipts · Jul 25 – 27`) | Gap | | resolve |
| Convo title | 14px, letter-spacing −0.01em, ink, truncates | Gap | | resolve |
| Convo timestamp | 11px, ink-secondary, trailing edge | Gap | | resolve |

#### Color and material

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Ink | `#0d0d0d` | Gap | | resolve |
| Ink secondary | `#636363` | Gap | | resolve |
| Row press tint | `rgba(255,255,255,0.5)` | Gap | | resolve |
| Provider disc | white fill; shadow `0 1px 4px rgba(0,0,0,0.12)`; 1px white ring | Gap | | resolve |
| Dashed placeholder / convo glyph border | `rgba(13,13,13,0.25)` (ink at 25%) | Gap | | resolve |
| Chat glyph stroke | `rgba(23,23,23,0.6)`, 2.2 stroke width | Gap | | resolve |

#### Motion intent

| Role | Prototype | Notes |
| --- | --- | --- |
| Greeting entrance | opacity 0→1, y 14→0; delay 80ms, duration 380ms, house ease | first voice |
| Project rows | same rise; delay 280ms + 50ms per row, duration 350ms | after the greeting lands |
| Convo rows | same rise; delay 460ms + 50ms per row, duration 350ms | section follows section |
| Row press | background tint in 150ms; no scale | rows are paper, not buttons |
| Must not animate | the greeting never re-animates on scroll or focus; no letter/word effects | |

#### Content contract

- Greeting slot: `Hi {firstName},` newline `what would you like to do?` — name is data, question is fixed copy.
- Project row: `title` (1 line), `meta` (1 line status), `fingerprint` = 0..3 provider marks; zero marks renders the dashed placeholder disc.
- Convo row: `title`, `timestamp` (relative day or date).
- Section labels: `Projects`, `Recent convos`.

### Slot 2 — Create ("Start a project")

#### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Slot padding | 24px horizontal; block vertically centered then nudged down 64px (top padding on the centering container) | Gap | | resolve |
| Header → lanes gap | 20px | Gap | | resolve |
| Paragraph width | full column (no max-width cap) | Gap | | resolve |
| Lane list bleed | same as Landing: 12px left bleed, 8px right hold-off | Gap | | resolve |
| Lane row | 12px horizontal padding, 12px vertical, 18px radius, 14px gap; rows 2px apart | Gap | | resolve |
| Lane glyph box | 22px square; glyphs ~15px | Gap | | resolve |
| Trailing plus | 14px glyph | Gap | | resolve |

#### Typography

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Header `Start a project` | 20px, weight 600, letter-spacing −0.02em, line-height 1.25, ink | Gap | | resolve |
| Supporting paragraph | 12.5px, line-height 1.45, ink-secondary, 6px below header | Gap | | resolve |
| Lane title | 14.5px, letter-spacing −0.01em, ink | Gap | | resolve |
| Lane detail | 11.5px, ink-secondary, truncates | Gap | | resolve |

#### Color and material

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Lane glyph primary stroke | `rgba(23,23,23,0.65)`, 2px width | Gap | | resolve |
| Lane glyph accent stroke | `rgba(23,23,23,0.45)`, 2px width (inner/secondary paths) | Gap | | resolve |
| "Something else" glyph | 13px dashed circle, 2px border, ink at 35% | Gap | | resolve |
| Trailing plus stroke | `rgba(23,23,23,0.35)`, 2.2px width | Gap | | resolve |
| Row press tint | `rgba(255,255,255,0.5)`, 150ms | Gap | | resolve |

Lane / plus / chat strokes are **effective** weights (authored stroke × rendered-size/24 viewBox). Do not paint authored 2–2.2 widths at 1:1 — a 15px glyph with authored stroke 2 renders ~1.25px. Primary 0.65 and accent 0.45 alphas are one glyph style, not two icon sets.

#### Motion intent

| Role | Prototype | Notes |
| --- | --- | --- |
| Header entrance | opacity 0→1, y 14→0; delay 80ms, duration 380ms, house ease | |
| Lane rows | same rise; delay 180ms + 50ms per row, duration 350ms | |
| Must not animate | the plus glyphs are static affordances — no pulse, no rotate | |

#### Content contract (copy is product, carry verbatim)

Paragraph: `Tell me what you're deciding and I'll run it end-to-end — from first look to booked, paid, and tracked.`

| Lane | Glyph | Detail line |
| --- | --- | --- |
| Plan a trip | paper plane (send) | `Flights, stay, dinners — all booked` |
| Book a night out | plate (two concentric circles) | `Tables compared, held, and confirmed` |
| Get tickets | ticket (notched rect + perforation ticks) | `Games and shows at all-in prices` |
| Make a purchase | shopping bag | `Options side by side, then checkout` |
| Find a gift | gift box | `Ideas to doorstep, deadline watched` |
| Something else | dashed circle | `Name the decision — I'll see it through` |

### Slot 3 — Connect

#### Layout, type, material

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Composition | column centered in the slot: goo cluster → copy (32px below) → CTA (24px below copy) | Gap | | resolve |
| Copy | 17px, snug line-height, ink, centered, max width ~224px: `Your apps, one voice.` / `Connect them to get started.` | Gap | | resolve |
| CTA pill | ink fill, white text 14px weight 500, 24px horizontal / 12px vertical padding, full radius; press scale 0.97 over 200ms | Gap | | resolve |

- Connect copy: `Your apps, one voice.` / `Connect them to get started.`
- Connect CTA label: `Connect apps` (affordance only in xy).

#### Goo cluster (motion intent — the technique is web-only, the *behavior* carries)

- Design-space canvas 132×134 rendered at 0.5 scale (~66px footprint). Blob ink `#141118`.
- Home layout: big blob r40 at (65, 40); companion r29 at (101, 102) — goo-connected to the big one; isolated disc r29 at (29, 102).
- 9000ms loop: the companion is **absorbed** into the big blob, the form breathes, then the companion **re-buds** carrying the next app logo from the pool (`uber, yelp, expedia, airbnb, doordash, lyft` — white marks). The big blob and isolated disc swap their logos with gentle shrink/crossfade pulses at other points in the cycle.
- The merge/neck is a metaball read (web does blur + alpha threshold; choose any native technique that reads as liquid merging — the neck between touching blobs is the signature).
- The isolated disc is **outside** the liquid layer — it never grows a neck. Only the big blob and companion merge (three blobs, two of them liquid-connected; this is designer-visible).
- Reduced motion: hold the home layout with static logos.

---

## Do not carry

- Web-only mechanics: hash routing, DOM portals, SVG `feGaussianBlur`+`feColorMatrix` goo filter (a technique, not the intent), CSS `mask-image`.
- The `upcoming` (receipt pile) and `files` (standalone list) pages of the same component — other hosts' slots, not xy's.
- The notch-pull-to-receipts handle (`onNotchPull`, 5F) — present in source, **not wired in xy**.
- `hideCaptions` / utterance-dial airspace — dial chrome, not these slots.
- The notch rail and page slide — `secrets-demo-menu-notch-pager-rn-carryover.md`.
- framer-motion and all library choices.

---

## Inexpressible on native

- `hsl()` in `style` — native ignores it. Colors via `className` or `THEME` after spec match.
- Hex literals in components — never.
- Function-form `style` on NativeWind pressables — never. Press fills are `className` `active:`.
- SVG `feGaussianBlur`+`feColorMatrix` — technique only. Goo neck + absorb/re-bud still carry.
- Overflow-hidden on a disc clips its shadow — keep ring + shadow; wrap the shadow if needed.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#secrets-demo` (xx) | `src/components/demo/SecretsDemoHome.tsx` | older demo: slots are `upcoming/files/connect`, board is a moodboard collage |
| `/#home-states` (1B) | `src/app/App.tsx` → `HomeStates` default pages | receipt pile + files, no landing/create |
| `/#project-grid-menu` (5E) | `src/components/home/ProjectGridHome.tsx` | 5E's home face is a spoken briefing (`BriefingHome`), not the three slots |

---

## Grill resolutions

- List right inset is 32px to the row box (24 + 8), not 40. Discs sit 44px from the right frame edge. Carry 12 left / 8 right; do not "simplify" to a single symmetric inset.
- Greeting line-break: the two lines are a designed break (`Hi {firstName},` / question), not natural wrapping — express as two explicit lines, never auto-wrap. 26px is a frame-width-derived max: treat as "largest size that holds the question on one line"; if the destination frame is wider, the question must still sit on one line and the name line above it.
- Landing list asymmetric insets (12px left bleed vs 8px right hold-off) are load-bearing (notch clearance), not sloppiness — carry both numbers.
- Create slot vertical seat: express as "optically centered, biased down 64px", not a fixed top offset; the 64px bias is the measured intent.
- Section labels in full ink (not gray) is deliberate — do not "fix" to a muted token.
- Lane glyph two-tone strokes (0.65 primary / 0.45 accent ink alphas) are one glyph style, not two icon sets — carry both alphas.
- Connect goo: carry behavior contract (absorb → breathe → re-bud with next logo, 9s loop, static under reduced motion); the blur+threshold filter is explicitly web-only.
- Press feedback split (rows tint, CTA scales) is a system rule — rows are paper, pills are buttons.
