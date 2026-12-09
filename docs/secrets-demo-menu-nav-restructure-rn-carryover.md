# xy. Secrets Demo (5E Menu) — navigation restructure (Todo · Do · Decide → ingresses) — RN carryover

How the designer restructured the app's top-level navigation in the Secrets.dev web prototype. This is a **structural contract** for React Native — it names what replaces what in shipped product. It is not an implementation architecture and carries almost no measurements of its own; the measured interactions live in the four xy section docs.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME). The destination app **currently shows a Todo · Do · Decide segmented control when drilling into the projects / to-do experience**. This handoff changes shipped product: that segmented control does not survive in the xy grammar. Read this doc before building any of the four xy sections — it explains why none of them contain a trio pill.

**Supersedes (in this grammar):** `docs/project-grid-5b-trio-pill-rn-carryover.md`. That doc is the contract for the trio pill *in 5B's grammar* and remains accurate for 5B; it is **not** part of the xy handoff. Do not build the pill and the xy corner chrome together — they are competing answers to the same question.

---

## Synopsis

Production navigates three sibling rooms by segmented control: Todo (the board), Do (the assistant, the implicit home), Decide (where option sets gather). xy keeps all three *experiences* but retires the control that named them. **Do stops being a tab and becomes the ground** — the assistant home face is simply where you are; nothing names it. **Todo stops being a tab and becomes a place behind an ingress** — the four-dot corner glyph flips the home face to the Board and becomes the X back out (one button, both directions). **Decide stops being a destination entirely — it is an artifact of a result.** A user intent generates a ranked list of options; that result carries its own compare affordance (`Compare restaurants ›`), which drills into the review surface (map + ranked results sheet); and the artifact is replaced by the receipt the moment the decision resolves. It is never global chrome, never an empty state, never navigable from anywhere but the result that produced it. Navigation stops being "three equal rooms on a rail" and becomes "one ground, with doorways that exist only when they lead somewhere."

---

## Scope

| Fact | Value |
| --- | --- |
| Hash route | `/#secrets-demo-menu` |
| `id` / `tag` / `label` | `secrets-demo-menu` / `xy` / `Secrets Demo (5E Menu)` |
| Named interaction | The top-level navigation restructure: trio pill retired; Do = ground, Todo = board behind the dots ingress, Decide = contextual ingress only |
| Production change | **Yes — deliberate.** The Todo · Do · Decide segmented control in the projects / to-do drill-in is removed, per the designer's decision |
| Design-spec | not resolved locally — the few geometry facts here are owned by the section docs |

---

## Principles (do not break)

1. **Do is the ground, not a room.** The assistant home is where the app rests. No tab, segment, or label names it. "Returning to Do" is simply every other surface closing — the X, the menu's close morph, the goo doorway's back-out.
2. **Todo is a place behind an ingress, not a sibling on a rail.** The Board is reached through the four-dot corner glyph (top-right host chrome) and left through the same seat (the X). There is no second way to stand on the Board, and the Board never appears as a peer tab. The word "Todo" itself does not appear in the xy chrome — the Board titles itself with the shelf chip (`Active ⌄`).
3. **Decide is an artifact of a result, never a destination.** A decide affordance exists only because a user intent produced a reviewable result — the agent answers with a ranked option set, and the result turn itself carries the compare pill. It is born with the result, drills into the result's own review surface, and is replaced (with the rest of the result stack) by the receipt when the decision resolves. There is no empty Decide room, no dead tab, no global entry — 5B/5C's `DecideFloor` ("quiet until one exists") is the intermediate form this retires completely.
4. **Doorways exist only when they lead somewhere.** This is the restructure's one sentence. The dots glyph always leads somewhere (the Board always exists). The compare pill leads to one specific option set, so it lives and dies with that set.
5. **No lateral grammar survives.** The trio pill's sibling floor-swap ("old floor fades fast, new floor develops in place") is retired along with the pill. The xy face swap has its own material (Home lifts with scale + self-blur; Board fades) — measured in the project-board doc. Do not blend the two.

---

## Structure map (production → xy)

| Production concept | xy answer | Measured in |
| --- | --- | --- |
| Segmented control (trio pill) | **Removed.** Corner chrome is two bare glyphs: hamburger (menu) top-left, dots/X (Board) top-right | `secrets-demo-menu-project-board-rn-carryover.md` ("Face swap and corner chrome") |
| Do room (assistant, implicit home) | The ground — the home face with its three notch slots (Landing / Create / Connect) | `secrets-demo-menu-home-empty-rn-carryover.md`, `secrets-demo-menu-notch-pager-rn-carryover.md` |
| Todo room (the board) | The Board face behind the dots ingress; titles itself with the shelf chip | `secrets-demo-menu-project-board-rn-carryover.md` |
| Decide room (open calls gather) | **No room.** The result turn in the thread carries a compare pill that clip-morphs open into the review surface (map + ranked results sheet) | Rendered in the prototype's transaction threads (`/#transaction-2a`, `-2c`, `-2d`): `TransactionView.tsx` (the pill) + `CompareView.tsx` (the surface). Chips/filter paint: `provider-chips-filter-banner-rn-carryover.md` |
| Room-switch motion (floor fade/develop) | Face swap: glyph answers instantly (180ms), Home lifts out (320ms), Board fades (240ms) — the two-clock model | `secrets-demo-menu-project-board-rn-carryover.md` |
| Pill-names-the-place | The place names itself: Board via shelf chip, conversations via the context island (topic only — see `context-island-rn-carryover.md`) | respective docs |

---

## What this means for existing carryover docs

- `project-grid-5b-trio-pill-rn-carryover.md` — **do not build** in the xy grammar. Its geometry stays valid only as a record of 5B.
- `project-grid-5b-rn-carryover.md` (the Todo board internals: masonry, cards, board-options chip) — **still live.** The board's content contract is unchanged; only the way you *arrive* changed. xy mounts the same grid (see the project-board doc for the xy-specific mount differences: `drafts=[]`, no sort chips, no ⋯).
- `context-island-rn-carryover.md` — reinforced. That doc already removes the production "Decide" prefix from the conversation chip; this doc removes "Decide" as a room. Together: the word "Decide" disappears from chrome entirely.

---

## Decide-ingress contract (rendered in the prototype)

The decide artifact is rendered in the prototype's transaction threads (not in xy's demo data — xy's board stops at task checks and reservation meta). The contract, with the prototype's measured facts:

**Where it lives.** Inside the result turn of the conversation: the agent's answer stacks provider chips + the ranked place cards, and the compare pill sits centered (`mx-auto`) beneath that stack as part of the same turn. When the decision resolves (a booking confirms), the whole pick turn — pill included — is replaced by the receipt. The artifact never outlives its result.

**The pill** (all mappings Gap — resolve in destination):

| Role | Prototype |
| --- | --- |
| Shape / fill | full-radius pill, black 5% fill (`bg-black/[0.05]`) — note: 5%, not the chip shell's 4%; do not unify |
| Padding / gap | 16px x / 10px y; 6px gap between label and chevron |
| Label | 12px, weight 500, ink. Copy is intent-derived: `Compare restaurants` for the restaurant intent; generic form `Compare options` |
| Chevron | 11px, stroke `#9a9a9a` (the chevron grey, not ink-tertiary), width 2.5, round caps, pointing right |
| Press | scale 0.97, 200ms ease-out — transform only |

**What it opens.** The review surface clip-morphs open **from the pill's exact measured bounds** (the details grammar — the pill is the doorway, not a push): a full-bleed neighborhood map with provider-branded rating pins, and a results sheet with three detents (docked 164px visible / half resting / full-screen with squared radius). Provider chips on that surface are the **same state** as the thread's — switching providers there re-ranks rows, rewrites pins, and the thread is already re-sourced when you morph back. Tapping a row drills into the single option (the details morph).

**What this doc does not carry.** The review surface's own anatomy (map, pins, sheet detents, match rings) is its own carryover — the chips/filter paint already lives in `provider-chips-filter-banner-rn-carryover.md`; the full `CompareView` surface needs its own HLD when that build is scheduled. This doc pins the structure: result → artifact pill → clip-morph review → receipt replaces all of it.

---

## Do not carry

- The trio pill: its 64px segments, thumb spring (k480 d38), `#a3a3a3` inactive grey, floor-swap motion — all retired with the control (in this grammar).
- `DecideFloor` / the empty Decide room ("quiet until one exists" on the full mesh) — the restructure's explicit casualty. Never ship an empty decide state.
- Any breadcrumb, back-label, or header that names the ground ("Do", "Home") — the ground is unnamed.
- The 5B rule "Do is the implicit home, seated center" — true in spirit (Do is still home) but its *seating* was a pill fact; there is no seat anymore.

---

## Open questions

None. The earlier draft escalated "what does the decide ingress look like?" — resolved by the designer: Decide is an **artifact of a result** (not a global empty state, not top-level nav), and the prototype renders it in the transaction threads: the `Compare restaurants ›` pill inside the result turn, clip-morphing into the map + ranked-results review surface. Facts above.
