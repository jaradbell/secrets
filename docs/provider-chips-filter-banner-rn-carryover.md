# Provider chips and filter banner — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

Two subjects, two depths:

- **Provider chips** — behavior and visual design. One shared choice, painted in the thread and again on the compare sheet.
- **Filter banner** — visual design only. The paint of the row under the chips. What the pills do is out of scope.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. Unmatched **dimensions** stay literals in `StyleSheet` — do not snap them to a nearby token. Unmatched **colors** do not go in `style` (native ignores `hsl()` in `style`; never paste hex) — they need a destination `className` or bound `THEME` key after your spec lookup. This doc does not invent that key.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`. These controls have **no shadow**.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.
- Do not snap: 42→40/44 chip size or hit target, 40px glyph and pill height→42, 32→36 disc, 18→16/20 marks, 12px chip type→13px pill type, 4% shell fill→5% pill fill, name capsule `rgba(255,255,255,0.8)`→disc `#ffffff`, name tracking `0.2px`→the body's `-0.01em`, Yelp mark `#FF1A1A`→star red `#D32323`, fully rounded radii→a small corner radius. Do not put the 20px inset on the banner scrollport. The scrollport is full-bleed and the 20px is content padding. Do not add a 52px banner height.
- The inactive chip's laid-out box and its hit target are the same 42×42 circle. Do not grow the paint to 40 or 44, and do not add a larger invisible hit target outside the shell.
- The shell's 4% black is an inline style in the prototype. On RN it is still a color, so it does not go in `style`. It stays a Gap until a NativeWind `className` matches. Do not copy `rgba(0,0,0,0.04)` into `style`.
- Banner press scales the glyph to 0.95 and each pill to 0.97, 200ms, ease-out, about the center. That press is a `className` transform. Do not replace it with an opacity dip, and do not write it as a function-form `style`. Chips have no press scale and no press opacity.
- Do not fade the provider name out. It fades in, and on the way out it is simply removed while the capsule springs shut. Do not write a duration on that fade, including 300ms. Do not apply the shell spring (stiffness 380, damping 32) to the name's opacity.
- Do not give the three chips equal widths. The active chip hugs its name.
- The filter banner's job in this handoff is paint. Do not invent sort, filter, or scroll-away behavior from the fact that the pills look pressable.

---

## Synopsis

The provider chips are one shared choice, painted twice: in the thread above the place deck, and on the compare sheet above the filter banner. Exactly one source is on. It unrolls its name to the right of its mark; the others stay a mark inside a soft circle. Yelp starts on. Tapping another source springs the capsule (stiffness 380, damping 32) and the new name fades in. The old name is simply gone. Tapping the one already on does nothing. There is no empty selection, and the chips have no press scale.

The choice belongs to the thread. The compare sheet reads and writes the same value, so a switch on either surface re-sources the ranking and the star color. Valette stays first. The other places reorder, and their ratings and review counts change. The assistant's match number does not.

The filter banner under the chips is paint only here. A 40px circle with a sliders glyph, then pills of the same height: one ink pill (Best match, at rest) and quiet gray pills after it. The row scrolls sideways, inset 20px, sitting 12px under the chips.

---

## Source

| | |
| --- | --- |
| Hash route | `/#transaction-2a`, `/#transaction-2c`, `/#transaction-2d` (the 7A–7J match routes render the same thread). The compare sheet is not its own route; it opens from the thread. |
| `id` / `tag` / `label` | `transaction-2a` / `2A` / Composer Transform — same chrome on `transaction-2c` (`2C`, Return to Conversation) and `transaction-2d` (`2D`, Checkout) |
| `ambient` | `composer` |
| Named interaction | Provider chips (behavior and visual), and the filter banner row's visual design only |
| Design-spec | not resolved locally — all mappings Gap |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/TransactionView.tsx` (`ProviderChips`; the thread paints them and owns the choice)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/CompareView.tsx` (the same chips, and `FilterRow`)
- `/Users/jaradbell/Documents/Secrets.dev/src/components/transaction/data.ts` (names, order, rankings, star colors)
- `/Users/jaradbell/Documents/Secrets.dev/src/styles/globals.css` (ink `#0d0d0d`, type stack, body tracking)
- `/Users/jaradbell/Documents/Secrets.dev/public/providers/yelp.svg`
- `/Users/jaradbell/Documents/Secrets.dev/public/providers/googlemaps.svg`
- `/Users/jaradbell/Documents/Secrets.dev/public/providers/opentable.svg`

---

## Principles (do not break)

1. **One choice, two paintings.** The thread and the compare sheet show the same selection. Changing it on either surface changes both. The sheet does not keep a private provider.
2. **Exactly one source is on.** Yelp is the arrival state. There is no "none selected." Re-tapping the active chip does nothing.
3. **The active chip names itself.** The name unrolls to the right of a disc whose resting size is 32×32, and the capsule hugs that name. Inactive chips are mark-only, and they do not share the active chip's width.
4. **The name fades in and is cut out.** Opacity on the way in, with no duration written. On the way out the word is removed immediately; only the capsule width springs shut. Do not add an exit fade. The word is not stretched by that spring. The mark is not given a counter-scale.
5. **A switch re-sources the provider, not the assistant.** Order, star color, rating, and review count change. The assistant's match number does not. Valette stays the lead on every provider.
6. **The chips do not press-scale.** Compression belongs to the filter banner, not to this control.
7. **The filter banner in this handoff is a paint.** Carry its two materials, its glyph, its type, and its resting assignment. Do not carry what a tap does to the list, the map, or the row's presence.

---

## Interaction paradigm

The chips are a single-select control. The thread owns the value. Both paintings read it and request a new one.

```
Yelp on (arrival)
  ├─ tap Google Places or OpenTable
  │     → that chip's capsule springs open, its name fades in
  │     → the previous name is removed, its capsule springs shut
  │     → ranking, star color, rating, and review count re-source
  │     → match numbers stay
  ├─ tap the chip already on → nothing
  └─ the other painting shows the new source without a second tap
```

**Where the chips sit**

- **Thread.** In the assistant's pick column, above the place deck. The column's gap is 14px and the deck's wrapper adds 4px, so the deck starts 18px below the chips. The thread has no filter banner. Do not add one.
- **Compare sheet.** In the sheet header, 14px under the grabber, with the filter banner 12px below the chips. Both rows' content starts 20px in from the sheet edge. The grabber, the sheet detents, and the frost behind the header are not this handoff.

**What a switch does, perceptibly**

- **Thread.** The deck is replaced with that provider's ranking and returns to its front card (always Valette). It plays its own entrance again. The deck's motion is not this control's motion.
- **Compare sheet.** Rows keep their identity and move to the new order. The previous rating line is removed immediately. The new rating line fades in over 250ms. No easing is written on that fade. Do not add a fade-out. Map pins rewrite to the new ratings. Pin and row chrome are not this handoff.

**Press and accessibility**

- A chip answers a tap. No press scale, no hover paint, no drag.
- Each chip answers as a button. The active chip exposes a pressed state. Every chip's accessible name is the full spoken name even while the chip is mark-only, so the collapsed Google chip is "Google Places," not "Google." Do not carry DOM `aria-*` attribute names as the native API.
- The chip has no reduced-motion branch. The shell spring is not a CSS transition, and the page rule that collapses CSS animation and transition durations does not snap it. Do not write that the capsule snaps, and do not invent a reduced-motion duration for the shell or the name.

**Filter banner (visual only)**

The row is a sideways scroller: a leading glyph circle, then pills. At rest, Best match wears the ink material and Top Rated, Open Now, Cuisine, and Price wear the quiet material. The glyph circle wears the quiet material. This handoff stops at that paint. It does not say when the ink moves, whether a pill can turn off, or what a tap changes.

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. **Spec token** is a `tokens.json` path when the value matches, else `Gap (resolve in destination)`. **RN expression** is NativeWind `className`, a bound `THEME` key (color props), or `StyleSheet` (layout) — empty when Spec token is Gap.

### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Chip row gap | 8px (`gap-2`), horizontal, no wrap, does not scroll | Gap (resolve in destination) | | Gap |
| Chip shell padding | 4px all sides (`p-1`) | Gap (resolve in destination) | | Gap |
| Chip shell border width | 1px | Gap (resolve in destination) | | Gap |
| Chip shell radius | fully rounded (`rounded-full`) | Gap (resolve in destination) | | Gap |
| Inactive chip box | 42×42 including the 1px border (4 + 32 + 4 + 2). Reads as a circle | Gap (resolve in destination) | | Gap |
| Mark disc | 32×32 (`h-8 w-8`), fully rounded, `shrink-0`, overflow hidden | Gap (resolve in destination) | | Gap |
| Mark disc border width | 1px | Gap (resolve in destination) | | Gap |
| Mark art box | 18×18, `object-contain` (centered, not cropped) | Gap (resolve in destination) | | Gap |
| Name gap from disc | 4px (`ml-1`) | Gap (resolve in destination) | | Gap |
| Name capsule height | 32px, same as the disc, vertically filling the shell | Gap (resolve in destination) | | Gap |
| Name capsule padding | 12px horizontal (`px-3`), hug width, no wrap | Gap (resolve in destination) | | Gap |
| Name capsule radius | fully rounded | Gap (resolve in destination) | | Gap |
| Thread: chips to deck | 18px (column `gap-3.5` 14px + wrapper `mt-1` 4px) | Gap (resolve in destination) | | Gap |
| Sheet: grabber to chips | 14px (`mt-3.5`) | Gap (resolve in destination) | | Gap |
| Sheet: chips to filter banner | 12px (`mt-3` on the banner) | Gap (resolve in destination) | | Gap |
| Shared content inset | 20px (`px-5`). Chips and banner content share this edge | Gap (resolve in destination) | | Gap |
| Banner scrollport | full-bleed of the sheet (the 20px inset is content padding, so a scrolled pill travels to the sheet edge). The row scrolls sideways and shows no scrollbar | Gap (resolve in destination) | | Gap |
| Banner gap | 8px, single row, no wrap (`w-max`, `shrink-0`) | Gap (resolve in destination) | | Gap |
| Glyph circle | 40×40 (`size-10`), fully rounded | Gap (resolve in destination) | | Gap |
| Sliders glyph | 15×15, stroke width 2, round caps. Two horizontal tracks; top knob toward the right, bottom knob toward the left | Gap (resolve in destination) | | Gap |
| Banner pill height | 40px (`h-10`) | Gap (resolve in destination) | | Gap |
| Banner pill padding | 16px horizontal (`px-4`), hug width, no wrap | Gap (resolve in destination) | | Gap |
| Banner pill radius | fully rounded | Gap (resolve in destination) | | Gap |
| Header padding under the banner | 12px (`pb-3` on the sheet header). Not the banner's own padding | Gap (resolve in destination) | | Gap |

The disc's 1px white border is inside the 32×32 disc. The shell's 1px border is inside the 42×42 box. Keep the white disc border even though it is invisible on the white fill. Do not add it outside the 32. Pills, the glyph circle, and the name capsule have no border.

### Typography

Type stack is the system sans: SF Pro Display / SF Pro Text, then Inter. `font-medium` is 500. The body sets `letter-spacing: -0.01em`. The chip name replaces that with `0.2px`. The banner pills do not, so they keep `-0.01em`.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Chip name | 12px, weight 500, tracking `0.2px`, color ink, no wrap | Gap (resolve in destination) | | Gap |
| Banner pill label | 13px, weight 500, tracking `-0.01em` (inherited), no wrap | Gap (resolve in destination) | | Gap |
| Glyph button name | accessible name "Filters". No visible label | Gap (resolve in destination) | | Gap |

Do not copy a CSS `line-height` onto these labels. Neither control sets one. The 32px name capsule and the 40px pill center the text; the text node has no line-height, offset, or extra font padding.

Pill tracking `-0.01em` stays relative. Do not convert it in this doc, and do not replace it with the chip name's `0.2px`. Chip name tracking `0.2px` is the absolute override. StyleSheet letter-spacing cannot take em; the destination resolves the relative value against the carried 13px without a new number in this table.

### Color and material

No shadow on the shell, the disc, the name, the glyph circle, or the pills. Do not add elevation.

Star colors are the ranking paint a switch re-sources. They are not fills on the chip. Yelp's mark `#FF1A1A` and Yelp's stars `#D32323` stay different. OpenTable's mark and stars both measure `#DA3743`; that shared measurement does not recolor the Yelp mark or the Yelp stars. The Google pin stays the asset's own artwork; do not recolor it to the star yellow `#FBBC04`. Pin facet colors live in the Google mark asset and are not tokens in this table.

The sliders glyph stroke is a JS color, prototype `#0d0d0d`. Spec token is Gap, so this doc names no `THEME` key and forbids pasting the hex. After a spec match, that stroke is a `THEME` key from `useColorScheme()`. Mark colors that remain inside the asset files stay in those files.

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| Ink | `#0d0d0d` (`--color-ink`, `bg-ink`, `text-ink`) | Gap (resolve in destination) | | Gap |
| Chip shell fill | `rgba(0,0,0,0.04)` | Gap (resolve in destination) | | Gap |
| Chip shell border | 1px `rgba(255,255,255,0.2)` | Gap (resolve in destination) | | Gap |
| Mark disc fill | `#ffffff` | Gap (resolve in destination) | | Gap |
| Mark disc border | 1px `#ffffff` (invisible against the disc; still drawn) | Gap (resolve in destination) | | Gap |
| Name capsule fill | `rgba(255,255,255,0.8)` | Gap (resolve in destination) | | Gap |
| Name text | `#0d0d0d` | Gap (resolve in destination) | | Gap |
| Quiet pill and glyph-circle fill | `rgba(0,0,0,0.05)`. Not the chip shell's 4% | Gap (resolve in destination) | | Gap |
| Quiet pill text | `#0d0d0d` | Gap (resolve in destination) | | Gap |
| Ink pill fill | `#0d0d0d` | Gap (resolve in destination) | | Gap |
| Ink pill text | `#ffffff` | Gap (resolve in destination) | | Gap |
| Sliders glyph stroke | `#0d0d0d`, width 2, round caps. A paint color on the glyph, same value as ink | Gap (resolve in destination) | | Gap |
| Yelp mark | burst, fill `#FF1A1A`. Not the star red | Gap (resolve in destination) | | Gap |
| Yelp stars | `#D32323` | Gap (resolve in destination) | | Gap |
| Google mark | the Maps pin, contained in the 18px box (tall viewBox, so the pin does not fill the disc) | Gap (resolve in destination) | | Gap |
| Google stars | `#FBBC04` | Gap (resolve in destination) | | Gap |
| OpenTable mark | red disc `#DA3743` with a white ring and a white dot on the left, contained at 18px so the red disc does not fill the 32px well | Gap (resolve in destination) | | Gap |
| OpenTable stars | `#DA3743` | Gap (resolve in destination) | | Gap |

### Motion intent

Recorded as written. The chip name's fade has **no duration** on it. Do not invent one (including a 300ms library default).

| Role | Prototype | Notes |
| --- | --- | --- |
| Capsule width | spring on the shell, stiffness 380, damping 32 | Both directions. Opening is onto the new name. Shutting is after the old name is removed. On the web, that width change scales the shell on X, so the mark (which has no counter-scale) stretches with the engine and then settles at 32×32. That stretch is the engine, not its own beat. Do not add a counter-scale the mark never had. Do not add a stretch if the shell's width changes without scaling its children. |
| Name in | opacity 0 → 1. No duration, delay, or easing written | Do not write 300ms. Do not apply stiffness 380 / damping 32 to this opacity. The name is the only element protected from the shell's horizontal scale, so the word is not stretched. The word does not slide in on its own. |
| Name out | removed immediately. No exit opacity, no exit duration | Do not add a fade-out. The shell still springs shut. |
| Re-tap active chip | no motion | Selection does not change, so the spring does not replay. |
| Chip press | none | No scale, no opacity dip. |
| Reduce Motion | none on this control | The chip does not snap. Do not import the page stylesheet's duration collapse onto the shell spring or the name opacity. |
| Banner press, glyph | scale 1 → 0.95 while pressed, 200ms, ease-out | Transform only. |
| Banner press, pills | scale 1 → 0.97 while pressed, 200ms, ease-out | |
| Banner ink move | background-color and color, 200ms, ease-out | How the ink and quiet materials trade if the host moves the ink. Not a license to invent the rule that moves it. |
| Banner scroll-away | not carried | The prototype collapses this row on scroll. That behavior is out of scope. Paint the row as present. |
| Result of a switch | thread deck replaced; the new compare rating line fades in over 250ms. No easing is written | The previous rating line does not fade out. Do not add a fade-out. Acknowledgment on the surfaces that consume the choice. Their own layout is not specified here. |

### Content contract

**Chips, left to right.** One of these is always on. Arrival: Yelp.

| id | Spoken name (the unrolled label and the accessible name) | Mark |
| --- | --- | --- |
| `yelp` | Yelp | burst, `#FF1A1A` |
| `google` | Google Places | Maps pin |
| `opentable` | OpenTable | red disc `#DA3743` |

The unrolled word is the spoken name. Do not shorten Google Places to Google.

**What the switch re-sources.** Star color is the provider's, above. Match numbers are the assistant's and do not change: Valette 88, Chalkboard 81, Barndiva 76, Bravas 71. Valette is first on every provider. The other three reorder.

| Provider | Order (rating, review count) |
| --- | --- |
| Yelp | Valette 4.7 (735), Bravas 4.5 (612), Chalkboard 4.4 (489), Barndiva 4.2 (858) |
| Google Places | Valette 4.6 (1204), Barndiva 4.5 (1876), Bravas 4.4 (1521), Chalkboard 4.4 (967) |
| OpenTable | Valette 4.8 (2103), Chalkboard 4.7 (1345), Barndiva 4.6 (2914), Bravas 4.5 (1078) |

The compare sheet also lists three further places (SingleThread, Willi's, Campo Fina) whose ratings rewrite the same way. Their rows are not this handoff. The four above are the shared set the thread's deck shows.

**Filter banner, left to right, resting paint.**

| Item | Words | Material at rest |
| --- | --- | --- |
| Glyph circle | none (accessible name "Filters") | quiet |
| Sort word | Best match | ink |
| Sort word | Top Rated | quiet |
| Filter word | Open Now | quiet |
| Filter word | Cuisine | quiet |
| Filter word | Price | quiet |

---

## Do not carry

- Web-only mechanics: hash routing, the compare sheet's clip-open from the "Compare restaurants" pill, DOM measurement of that pill, `scrollbarWidth: none` as a CSS technique (the fact to carry is: no visible scrollbar).
- Sort and filter behavior: toggling Best match or Top Rated off, mutual exclusion, re-ranking the list or rewriting map pins when the ink pill changes, and the fact that Open Now, Cuisine, and Price do nothing in the prototype.
- The banner's scroll-away (height to 0, opacity to 0, 6px upward, 320ms, ease `[0.32, 0.72, 0, 1]`).
- Sheet chrome: grabber, three detents, frost and progressive blur behind the header, map, row layout, place deck layout.
- Sibling controls that copy this shell with other sources: airline chips, stay chips, sports chips (NBA / ESPN), and the receipt sandbox's copy of the provider chips. Same shell numbers, different marks and names. This doc does not restyle them and does not license treating their data as this set.
- Sibling banners with the same paint and different words: flights (Best match, Cheapest, Nonstop, Time, Bags) and stays (Best match, Top Rated, Entire home, Pool, Free cancellation).
- Library and stack choices from the web prototype.

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |
| Flights `transaction-2e` / `2f` / `2h` | `FlightListView.tsx`, `FlightTicket.tsx` (`AirlineChips`) | Same capsule grammar and the same banner paint, pointed at airlines. Different names, different marks, no map. |
| Stays | `StaysListView.tsx`, `staysData.tsx` (`StayChips`) | Same grammar, rental sources, different banner words. |
| Sports | `sportsData.tsx` (`SportsChips`) | Same capsule numbers. ESPN's disc is brand-red with a knocked-out wordmark, not a white well. Not this set. |
| Receipt sandbox `/#receipt` | `src/components/receipt/TransactionView.tsx` | A forked copy. The transaction component is the source of truth. |
| Match routes 7A–7J | `App.tsx` | Same chips and same banner. They change how the match number is drawn on rows and pins, which is not this handoff. |
| Home project grid | `ProjectGrid5B.tsx`, `ProjectGridHome.tsx` | Renders the same chip component with a private provider, arriving on Yelp. It is not the thread's shared choice, and it has no filter banner. |

---

## Grill resolutions

- Filter behavior stays out. Resting paint stays: Best match ink, the other pills quiet, glyph quiet. "Quiet only" and "an ink material exists" were sort rules leaking into Carry; removed.
- Name fade keeps no duration. 300ms was not written into the doc.
- Inactive chip stays 42×42, and that box is the hit target. No slop outside the shell.
- Shell 4% and quiet pill 5% stay distinct Gaps. The 4% must not be copied into `style`.
- Spoken name is Google Places. Star colors are ranking paint, not chip fills. Yelp mark `#FF1A1A` stays different from Yelp stars `#D32323`. The Google pin is not recolored to star yellow.
- The 1px white disc border stays inside the 32. The shell border stays inside the 42. Pills, the glyph, and the name capsule have no border.
- The chip has no reduced-motion snap. The page's CSS duration collapse does not drive this spring.
- The name is protected from the shell's horizontal scale. The mark is not. The stretch is the web layout engine. Do not add a counter-scale, and do not add a stretch if width changes without scaling children.
- The new compare rating line fades in over 250ms with no written ease. The previous line does not fade out.
- Banner press is a `className` scale (0.95 / 0.97, 200ms, ease-out, center). Not an opacity dip, not a function-form `style`.
- Every token row stays Gap with an empty RN expression. Pill tracking `-0.01em` is not converted to px. The scrollbar is not a token row. The sliders stroke is a future `THEME` key, not a hex in a component.
- Home project-grid chips are a third, private owner. Out of scope. They are not the thread's shared choice.
