# xy Side Navigation Menu — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- Menu / sheet row press is a **fill change** (black 5% light / white 10% dark), not `active:opacity-80`. `Done` is the exception (50% opacity on press). No function-form `style` on NativeWind pressables.

---

## Synopsis

The menu is a **full page that grows out of the hamburger as a circle** (Gemini-app grammar) — born at the handle's exact center, swelling until it owns the frame, and dying back into the same corner on close. It is not a drawer and not a card-pull. One face: the Atom mark top-left with the X opposite; six nav rows as full-radius pills (New chat seated as the active pill); a Recents list of bare conversation titles; the account row pinned at the foot (avatar + name + gear). The gear presents **Settings as a bottom sheet over the menu** — a scrim dims the nav, the sheet rides up on a subtle spring carrying Preferences/Notifications/Privacy/Help/Support, a live dark-mode switch that re-inks the entire menu in place, and Log out in warning red. Sheet leaves by Done, scrim tap, or a downward drag past 90px. Rows develop in with a light top-down stagger each time the menu opens.

---

## Source

| | |
| --- | --- |
| Hash route | `/#secrets-demo-menu` |
| `id` / `tag` / `label` | `secrets-demo-menu` / `xy` / `Secrets Demo (5E Menu)` |
| `ambient` | `composer` |
| Named interaction | Hamburger → menu page morph, nav/recents, settings sheet, dark re-ink |
| Design-spec | not resolved locally — all mappings Gap |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/components/demo/DemoMenu.tsx`
- `/Users/jaradbell/Documents/Secrets.dev/src/components/demo/SecretsDemoMenuHome.tsx` (host: hamburger, open state, row routing)

---

## Principles (do not break)

1. **The menu is a page born from the handle.** The reveal is a circular aperture anchored at the hamburger's center — opening and closing both. No slide-in panel, no dimmed underlay while open: the menu owns the whole frame. The menu **contents stay full-frame and still**; the aperture reveals them. Do not scale the page with the circle.
2. **One face plus one sheet.** Settings never replaces the menu; it arrives *over* it as a bottom sheet with a scrim. Closing the sheet returns to the same menu state.
3. **Dark mode re-inks in place.** The toggle flips the page, rows, mark, sheet, and all ink tones with ~300ms color transitions — no remount, no flash. Light `#FCFCFC` / dark `#131117` page.
4. **Rows are pills.** Nav and recents rows are full-radius; press tints them (black 5% light / white 10% dark). The current place (New chat) wears the tint at rest.
5. **The mark is the brand, not a label.** The Atom mark (28×28.3) sits where a wordmark would; it re-inks with the mode (ink light / white dark).
6. **Reopening never inherits a hanging sheet** — the sheet state resets after the close morph finishes (~500ms), invisible to the user.

---

## Interaction paradigm

```
closed → opening (circle grows, rows stagger in) → open
open → row tap → host routes (New chat / Search / Projects / Wallet are live; Artifacts / Apps close only)
open → recents tap → straight into that conversation (menu closes as part of the drop)
open → gear → sheet up (scrim in) → [Done | scrim tap | drag down >90px or fling >600] → sheet down (scrim out)
open → X → closing (circle shrinks to the handle's corner)
sheet → Dark mode toggle → whole menu re-inks live, sheet stays
```

Ownership: the menu covers **everything** including the dock while open (it is the top surface of the frame). The host owns which rows are doorways; the menu only reports taps.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

All Spec token cells are **Gap (resolve in destination)**.

### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Aperture origin | the hamburger's visual center: 32px from the frame's left, 50px from its top (= handle inset 10px + half its 44px hit box; vertically safe-top + 6 + 22 — re-derive from the destination's handle position, do not hard-code 50) | Gap | | resolve |
| Aperture radii | closed: 22px circle at origin; open: a radius that covers the frame's far corner (prototype uses 1200px) | Gap | | resolve |
| Page padding | top safe-top + 10px; bottom safe-bottom + 10px; header band left 20px / right 16px; scroll column 12px horizontal | Gap | | resolve |
| Header band | 48px tall; Atom mark 28 × 28.3; X button 40px circle | Gap | | resolve |
| Nav row | 48px tall, full radius, 16px horizontal padding, 16px glyph→label gap | Gap | | resolve |
| Nav glyphs | 21px, stroke width 1.8, round caps/joins | Gap | | resolve |
| Recents header | 28px above the list block, 16px left padding | Gap | | resolve |
| Recents row | 44px tall, full radius, 16px horizontal padding | Gap | | resolve |
| Footer | pinned; left 20px / right 16px, 8px top padding; avatar 36px circle; gear button 40px circle | Gap | | resolve |
| Settings sheet | full-width, top radius 28px, 12px horizontal padding, bottom padding safe-bottom + 12px | Gap | | resolve |
| Sheet grabber | 36 × 4px, full radius, centered, 10px from sheet top | Gap | | resolve |
| Sheet title band | 48px tall, 10px horizontal padding inside the sheet column | Gap | | resolve |
| Sheet rows | 48px tall, full radius, 16px horizontal padding, 16px glyph gap | Gap | | resolve |
| Dark-mode switch | track 44 × 26, 3px padding; thumb 20px | Gap | | resolve |

### Typography

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Nav label | 16px, letter-spacing −0.01em | Gap | | resolve |
| Recents header `Recents` | 13px, letter-spacing −0.01em, tertiary ink | Gap | | resolve |
| Recents title | 15px, letter-spacing −0.01em, truncates | Gap | | resolve |
| Account name | 15px, weight 500, letter-spacing −0.01em | Gap | | resolve |
| Sheet title `Settings` | 17px, weight 500, letter-spacing −0.01em | Gap | | resolve |
| `Done` | 15px, weight 500; press drops to 50% opacity | Gap | | resolve |
| Sheet row label | 16px, letter-spacing −0.01em | Gap | | resolve |

### Color and material

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Page | light `#FCFCFC` / dark `#131117`; mode swap transitions colors over 300ms | Gap | | resolve |
| Primary ink | light `#0d0d0d` / dark `#ffffff` | Gap | | resolve |
| Secondary ink (glyphs) | light `#636363` / dark `rgba(255,255,255,0.55)` | Gap | | resolve |
| Tertiary ink (Recents header) | light `#969696` / dark `rgba(255,255,255,0.35)` | Gap | | resolve |
| Row press / active pill | light `rgba(0,0,0,0.05)` / dark `rgba(255,255,255,0.10)` | Gap | | resolve |
| X button fill | same pair as row press | Gap | | resolve |
| Sheet surface | light `#ffffff`, shadow `0 −8px 40px rgba(0,0,0,0.12)` / dark `#1E1B23`, shadow `0 −8px 40px rgba(0,0,0,0.5)` | Gap | | resolve |
| Scrim | `rgba(0,0,0,0.4)` | Gap | | resolve |
| Danger (Log out) | light `#C5221F` / dark `#F28B82` | Gap | | resolve |
| Grabber | light `rgba(0,0,0,0.15)` / dark `rgba(255,255,255,0.25)` | Gap | | resolve |
| Switch track | on: ink (light) / white (dark); off: `rgba(0,0,0,0.15)` light / `rgba(255,255,255,0.2)` dark; 300ms color transition | Gap | | resolve |
| Switch thumb | white (off and light-on); dark-on: `#131117`; shadow `0 1px 3px rgba(0,0,0,0.25)` | Gap | | resolve |

### Motion intent

| Role | Prototype | Notes |
| --- | --- | --- |
| Open morph | circular aperture 22px → frame-covering, 550ms house ease; page opacity 0→1 in the first 120ms | the circle is the reveal of a **still, full-size** page; opacity only kills the first-frame pop. Do not scale contents 22→frame |
| Close morph | aperture back to 22px, 400ms house ease; opacity 1→0 over the last 120ms (delayed 300ms) | dies into the same corner |
| Row stagger | each row/section: opacity 0→1, y 10→0; delay 120ms + 30ms per index, duration 300ms, house ease | replays on every open |
| Sheet up | y 100% → 0, spring stiffness 420 / damping 38 | "responsive, barely physical" |
| Sheet down | y → 100%, 280ms house ease | exit is a slide, not a spring |
| Sheet drag | vertical drag, elastic downward only (0.6); dismiss past 90px offset or 600 velocity | |
| Scrim | fade in 250ms / out 200ms, house ease | |
| Switch thumb | travels track on a spring, stiffness 520 / damping 32 | |
| Mode re-ink | all surface/ink colors transition ~300ms in place | nothing moves, everything re-inks |
| X / press scale | icon buttons scale to 0.9 on press, 200ms ease-out | |
| Must not animate | rows never slide horizontally; the sheet never bounces on entry overshoot visible past its top radius | |

### Content contract

- Nav rows (order fixed): `New chat` (active pill), `Search chats`, `Projects`, `Artifacts`, `Wallet`, `Apps` — each with a 21px line glyph. Which are live doorways is the **host's** decision; the menu renders all equally.
- Recents: bare conversation titles, newest first; tapping one lands in that conversation.
- Footer: user avatar (36px photo), display name, settings gear.
- Settings rows (order fixed): `Preferences`, `Notifications`, `Privacy`, `Help`, `Support`, `Dark mode` (with switch), `Log out` (danger).
- The Atom brand mark is a vector asset re-inkable to any color (prototype uses a mask; carry "tintable mark", not the mask technique).

---

## Do not carry

- CSS `clip-path` as a technique (the circular aperture + **still full-size contents** is the design fact).
- CSS `mask-image` for the brand mark (use a tintable vector).
- DOM portal to the frame layer; hash routing; framer-motion.
- The hamburger button itself (host chrome — see the project-board doc for corner chrome facts).

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| `/#project-grid-menu` (5E) | `src/components/home/ProjectGridHome.tsx` (`SideMenu`) | 5E's drawer is a **card-pull** (app parks as a floating card over a dark floor) — different grammar entirely |
| `/#secrets-demo` (xx) | `src/components/demo/SecretsDemoHome.tsx` | no menu; segmented pill chrome |

---

## Grill resolutions

- Aperture origin must be **derived from the live hamburger position** in the destination frame (the prototype's `32px/50px` encodes its own chrome metrics); the 22px closed radius carries as-is.
- The open radius is "cover the farthest corner", not literally 1200 — compute from frame diagonal.
- Dark mode: **resolved by the user.** The destination app already has light/dark scheme logic — do not change it. The switch in the Settings sheet is a *relocation* of the existing toggle: wire it to the app's real scheme so the whole app (Home, Board, menu) follows, exactly as it does today. What carries from the prototype is the **presentation**: the switch lives in this sheet, and flipping it re-inks the visible menu + sheet in place with ~300ms color transitions (no remount, no flash). The prototype's menu-local-only behavior is a demo artifact — do not reproduce it.
- The settings rows other than Dark mode close the menu in the prototype (sketch affordances) — carry as host-routed taps, default close.
- Sheet exit asymmetry (spring up, eased slide down) is deliberate — do not mirror the spring on exit.
- The aperture origin derives from the live hamburger position; the open radius is "cover the farthest corner" (compute from the frame diagonal), not a literal 1200.

---

## Inexpressible on native

- `hsl()` in `style` — native ignores it. Colors via `className` or `THEME` after spec match.
- Hex literals in components — never (`#131117`, `#1E1B23`, `#C5221F`, `#F28B82` all resolve to tokens / `THEME`).
- Function-form `style` on NativeWind pressables — never. Press fills are `className` `active:`.
- CSS `clip-path` circle — technique only. The aperture must reveal a still full-size page.
- CSS `mask-image` for the Atom mark — use a tintable vector.

