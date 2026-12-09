# xy. Secrets Demo (5E Menu) — RN carryover index

The production-app handoff for `/#secrets-demo-menu` is split into four section HLDs plus one structural contract. Each section doc is **self-contained** (every measured value lives in its own doc); this index only orders them and holds the facts they all share.

| # | Section | Doc |
| --- | --- | --- |
| 0 | **Navigation restructure** (trio pill retired; Do = ground, Todo = board behind the dots ingress, Decide = contextual ingress only) — read first; changes shipped product | `docs/secrets-demo-menu-nav-restructure-rn-carryover.md` |
| 1 | Home empty state (Landing / Create / Connect slot contents) | `docs/secrets-demo-menu-home-empty-rn-carryover.md` |
| 2 | Side navigation menu (circle-morph page + settings sheet) | `docs/secrets-demo-menu-side-nav-rn-carryover.md` |
| 3 | Project affordance and transition (board face, cards, shelf chip, goo drop) | `docs/secrets-demo-menu-project-board-rn-carryover.md` |
| 4 | Side notch, pages and transition (the vertical-slot pager) | `docs/secrets-demo-menu-notch-pager-rn-carryover.md` |

Suggested build order: 0 (structural ground rules) → 4 (the pager is the Assistant face's skeleton) → 1 (slot contents) → 3 (board face) → 2 (menu, independent of both).

## Shared facts (repeated in each doc; recorded once here for orientation)

- **Prototype**: `id: secrets-demo-menu`, `tag: xy`, `label: Secrets Demo (5E Menu)`, `ambient: 'composer'` (white canvas, mesh glow pooled at the frame's base behind the dock).
- **House easing**: `cubic-bezier(0.32, 0.72, 0, 1)` — every non-spring move in these docs uses it unless stated.
- **Ink palette** (prototype values; resolve against destination tokens): ink `#0d0d0d`, ink-secondary `#636363`, ink-tertiary `#969696`, notch/menu dark ink `#131117`, goo ink `#141118`, check fill `#171717`.
- **Do not collapse darks or greys.** ink `#0d0d0d` ≠ check/mark `#171717` / `rgba(23,23,23,…)` ≠ goo `#141118` ≠ notch/menu-page `#131117` ≠ settings-sheet dark `#1E1B23`. Chevron `#9a9a9a` ≠ ink-tertiary `#969696`. Three radii in this family: card `24`, shelf chip `26`, settings sheet `28`. Do not snap any of these.
- **Ambient:** white composer canvas; mesh glow is host chrome pooled at the frame base (behind the dock). Not owned by any of the four sections. Cards that reach that glow are the only place card frost reads as frost rather than flat translucency.
- **Do not "fix":** page enter 180 / exit −170; list 12 left / 8 right; greeting 26; chip radius 26; notch 34×120; discs 24/−6; dissolve 72; two-clock glyph 180ms vs face 320/240ms; aperture closed 22; sheet 90px / spring-up vs 280ms slide-down; Create 64px down-bias. Do not unify the Sisters meta copy across faces (Landing `4 receipts · Jul 25 – 27` vs Board `Jul 25 – 27 · 3 of 4 done`).
- **Type**: system sans (SF Pro on iOS), body letter-spacing `-0.01em`.
- **Design-spec**: not resolved locally — **all token mappings in all four docs are Gap (resolve in destination)**.
- **Reduced motion**: the prototype globally collapses all transitions/animations to ~0ms under `prefers-reduced-motion`; carry that contract.
- **Out of scope everywhere**: the voice dock (orb, +, keyboard), the utterance dial, the wallet/receipts deck, and the conversation thread the doorways drop into. They are separate carryovers.
