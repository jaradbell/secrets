# 5B Todo — build correction: vertical rhythm (pill → chip → cards)

A focused fix brief for the destination RN build. One defect, one contract. Base documents: `project-grid-5b-rn-carryover.md` (behavior), `project-grid-5b-todo-ui-spec.md` (full measurements). Everything needed for *this* fix is in this file.

---

## Symptom (current build)

Too much vertical air between the top banner (avatar · Todo/Do/Decide pill · action icons) and the "Active ⌄" dropdown, and again between "Active ⌄" and the first row of project cards. The board reads as three stacked bands with slack between them; the prototype reads as one tight column under a floating pill.

## Root cause

**The pill band is being treated as a stacked banner.** In the prototype it is floating frame furniture: the board's scrollable content begins at the *same y as the pill*, with an empty 44px spacer row sitting exactly behind it, and the pill painting over. A build that lays out `banner → then board content` below it inherits the banner's full height (~44–50px) as phantom spacing, and every gap below drifts.

---

## The contract (measured in the running prototype, not derived from CSS classes)

Probed via DOM geometry on a 393×852 frame with safe-area top = 22 (prototype desktop shell). On device, hang the chain off the real top inset.

```
frame top
├─ inset + ~29   pill band top        (pill outer height 44, incl. 1px borders)
│                board content ALSO starts here — its first 44px is an
│                empty spacer row coincident with the pill
├─ pill bottom
├─    ── 16 ──
├─ chip top      "Active ⌄" (35 tall: 9 pad + 17 label window + 9 pad)
├─ chip bottom
├─    ── 13 ──
└─ first card row top
```

Reference absolute values at inset 22: pill 51 → 95 · chip 111 → 146 · first card 159.

**The two numbers that matter: 16 (pill → chip) and 13 (chip → cards).**

Horizontal companions (same probe): cards 17 from the frame edge; chip pressable at 22; the "Active" label text at 26 — i.e. the label indents **9** inside the cards' left edge. The chevron rides 6 after the label.

---

## What to change

1. **Overlay, don't stack.** The pill/banner must float over the board's scroll region (absolute over the scroll view, or equivalent). The board's content starts at the pill's own y and reserves the pill's zone with an empty 44 spacer row — content scrolls *under* the pill.
2. **Set the two gaps.** Pill bottom → chip top = **16**. Chip bottom → first card top = **13**. If the build's chip box is not 35 tall (9 + 17 + 9), fix that first or the gaps will measure wrong.
3. **Do not re-derive from the prototype's CSS.** The web source compounds nested paddings (container at inset + 1, padding inset + 6, spacer 44, margin 12, slot 36, seat +3, margin 16). The measured chain above is the truth; the class math is provenance only.

## What NOT to touch while fixing this

- The chip's own box (9/17/9 vertical, 35 total) and its left-bare styling.
- Card internals, masonry gaps (10), and the 2px list-row gap — all unrelated to this defect.
- The 200 bottom run-out and the 72 bottom dissolve.
- The scroll behavior: pill and corner icons never scroll; the shelf does.

## Acceptance checks

With the build at a 393-wide frame and the same inset, measure frame-relative y:

- [ ] Board scroll content top == pill band top (not below it).
- [ ] Pill bottom → "Active ⌄" top = 16 (±1).
- [ ] "Active ⌄" box height = 35; its label text left = cards' left edge + 9.
- [ ] "Active ⌄" bottom → first card top = 13 (±1).
- [ ] Scrolling the shelf slides cards under the pill; the pill does not move.
- [ ] Opening the chip's popover does not shift the pill or the cards (the panel overlays).

---

*Separate open correction, different doc section: glyph stroke weights (chevron / plus / dashed circles) — see "Icon marks — authored vs effective weight" in `project-grid-5b-todo-ui-spec.md`.*
