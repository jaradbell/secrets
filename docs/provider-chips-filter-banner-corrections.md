# Provider chips and filter banner — build corrections

A correction pass against the first build of `provider-chips-filter-banner-rn-carryover.md`. That document is still the contract; this one names where the build deviated from it and restates the value to build instead. Where the two documents say the same thing, the contract's tables win on detail.

**Audience:** the destination RN agent (Expo + NativeWind + THEME) correcting the screens already built. The place data on the rows (Roots, Urban Taco, live ratings) is the destination's own content and is not in question. Every correction below is chrome.

**Reference look.** The prototype paints this exact grammar on its sports surface: a mark-only chip and an unrolled active chip with no outline, then a banner of one ink pill among quiet pills. The chips and banner being corrected here should read as that family — same materials, different marks and words.

---

## Provider chips

### 1. Remove the outlines

**Build:** a dark ink outline around the active capsule and a dark ring around each inactive disc.
**Contract:** no ink outline anywhere on this control.

- Chip shell: fill `rgba(0,0,0,0.04)`, border 1px `rgba(255,255,255,0.2)`. On a white sheet that border is nearly invisible; the chip reads as a soft gray capsule, not a stroked one.
- Mark disc: fill `#ffffff`, border 1px `#ffffff` — white on white, drawn but invisible.
- The inactive chip reads as a soft gray circle holding a white disc. Nothing on it is stroked in ink.

### 2. Restore the name's own capsule

**Build:** the active name sits directly on the shell, so the whole chip reads as one outlined pill.
**Contract:** the name lives in its own capsule inside the shell.

- Name capsule: fill `rgba(255,255,255,0.8)`, 32px tall (same as the disc), fully rounded, 12px horizontal padding, 4px gap from the disc, hug width.
- The shell stays the 4% gray behind both the disc and the name capsule, with its 4px padding all around.
- Name type: 12px, weight 500, tracking `0.2px`, ink `#0d0d0d`, no wrap.

### 3. Delete the lightbulb

**Build:** a bulb glyph after the active name.
**Contract:** nothing follows the name. The active chip is disc + name capsule and ends there. No trailing glyph, badge, or affordance.

### 4. Do not reorder the row

**Build:** the active provider moved to the front of the row.
**Contract:** the row order is fixed regardless of which chip is on. Selecting a chip changes its capsule in place; no chip changes seats. (In the prototype the fixed order is Yelp, Google Places, OpenTable. If the destination's source list differs, keep whatever its fixed order is — the rule is that selection never reorders.)

### 5. Fix the marks

**Build:** the Yelp disc is brand-red with the burst knocked out white, and Google shows the G logo.
**Contract:** every mark is the brand's artwork at 18×18, contained (not cropped), centered in the 32×32 white disc.

- Yelp: the burst mark, fill `#FF1A1A`, on the white disc. The disc is never red.
- Google: the Maps pin artwork, not the G roundel. The pin's viewBox is tall, so contained at 18px it does not fill the disc — that smallness is correct.
- OpenTable: its red-disc-and-dot mark at 18px inside the 32px white well. The red artwork does not fill the well.
- The white disc is the constant frame; brands differ only in the small artwork inside it.

### 6. Chip motion and press (verify, not restyle)

- Shell width springs between states: stiffness 380, damping 32, both directions.
- The name fades in, opacity 0 → 1, no written duration. On deselect the word is removed immediately — no exit fade — while the shell springs shut.
- No press scale and no press opacity on the chips.
- Re-tapping the active chip does nothing.

---

## Filter banner

### 7. Split the merged sort pill

**Build:** one pill reading "Sort by Top Rated" with a chevron.
**Contract:** there is no combined sort control, no "Sort by" prefix, and no chevron on any pill. Each word is its own plain pill: the pill's entire content is its label.

### 8. Restore the words and their order

**Build:** glyph, Sort by Top Rated, Price, Open Now. Cuisine missing. No ink pill.
**Contract, left to right:** glyph circle, **Best match** (ink at rest), Top Rated, Open Now, Cuisine, Price — all quiet except Best match. If the destination's product renamed or re-scoped the filter words, the paint contract still holds: the leading glyph circle, then a sort word wearing ink at rest, then quiet word pills.

### 9. Fix the pill material

**Build:** white/outlined pills.
**Contract:** quiet pills are `rgba(0,0,0,0.05)` fill with **no border**. The ink pill is `#0d0d0d` fill with white text, no border. The glyph circle wears the same quiet 5% fill, no border. Note this 5% is not the chip shell's 4% — the two grays stay different.

- Pill geometry: 40px tall, fully rounded, 16px horizontal padding, hug width, 8px gaps, single row, no wrap.
- Pill type: 13px, weight 500, tracking `-0.01em` (the body's), ink text on quiet pills, white on the ink pill.
- The row scrolls sideways with no scrollbar; content is inset 20px while the scrollport bleeds to the sheet edge.

### 10. Fix the sliders glyph

**Build:** a different sliders drawing.
**Contract:** a 40×40 quiet circle holding a 15×15 glyph — two horizontal tracks, stroke width 2, round caps, ink-colored stroke; the top track's knob sits toward the right, the bottom track's knob toward the left. No visible label (accessible name "Filters").

### 11. Press (verify)

- Glyph circle compresses to 0.95 while pressed; pills to 0.97. Both 200ms, ease-out, about the center. Transform only — no opacity dip.

---

## Still out of scope

Unchanged from the contract: sort behavior (toggling, mutual exclusion, what a tap re-ranks), the banner's scroll-away, sheet chrome, and the chips' effect on list data. These corrections are paint and the chip behavior already specified — they do not add behavior.

---

## Acceptance

The corrected build should match these checks against the contract:

1. No ink outlines on any chip, disc, or pill.
2. The active chip is: soft gray shell → white disc with 18px brand art → white 80% name capsule with the 12px name. Three layers, no stroke, nothing after the name.
3. Inactive chips are 42×42 soft gray circles with white discs. Row order never changes.
4. Yelp's disc is white with a red burst; Google's mark is the Maps pin.
5. The banner starts with a quiet glyph circle, then an ink **Best match** pill, then quiet 5% pills for the remaining words — no chevrons, no "Sort by," no borders.
6. Pills are 40px, 13px/500 labels; the chip name is 12px/500 at `0.2px` tracking.
