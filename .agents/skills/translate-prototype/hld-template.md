# {Name} — RN carryover

How the designer scoped this interaction in the Secrets.dev web prototype. This is a **behavior, geometry, and theming contract** for React Native. It is not an implementation architecture.

**Audience:** agents in the destination RN project (Expo + NativeWind + THEME) who need the nuance of the prototype — not a file tree, library list, or screen placement.

---

## For the building agent

- Every measured value you need is in this document. Source paths below are provenance from the prototype repo; you do not need to read them.
- Resolve each **Gap (resolve in destination)** row against your repo's `design-spec/tokens.json` before building. Map only exact value matches. A distinctive measurement with no matching token stays a literal in `StyleSheet` — do not snap it to a nearby token.
- Expression split: colors/backgrounds/borders via NativeWind `className`; JS color props via a bound `THEME` key from `useColorScheme()`; layout/dimensions/radius/padding via `StyleSheet`. Never hex literals, never color in `style`, never function-form `style` on NativeWind components. Shadows via `style` + `Platform.select`.
- Choose your own animation and gesture libraries; this doc records motion intent only.
- Do not "fix" distinctive measurements or drop opacity-only states. If a fact here conflicts with your design-spec, escalate — do not silently resolve.

---

## Synopsis

{Paste the ≤200-word chat synopsis here.}

---

## Source

| | |
| --- | --- |
| Hash route | `/#{id}` |
| `id` / `tag` / `label` | |
| `ambient` | `full` \| `composer` |
| Named interaction | {the moment the user asked for, or "primary `render()` moment (default)"} |
| Design-spec | {path + pinned `spec-manifest.version`, or "not resolved locally — all mappings Gap"} |

**Primary files** (absolute prototype paths, provenance only):

- `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx`
- …

---

## Principles (do not break)

1. {Paradigm rule that survives a port — e.g. one surface, three scales}
2. …
3. {Cite applicable design-spec rule ids when resolved, e.g. `surface.host-owns-chrome`. Underspecified rules stay named.}

---

## Interaction paradigm

{Perceptible state machine, gestures/press contract, who owns the moment vs competing surfaces. Ownership facts only — not DOM portals, z-index, or hash remount.}

```
idle → …
```

---

## Carry over

Tables use: **Role | Prototype (px / hex / class / ms) | Spec token | RN expression | Gap**

Prototype-measured values are the source of truth. **Spec token** is a `tokens.json` path when the value matches, else `Gap (resolve in destination)`. **RN expression** is NativeWind `className`, a bound `THEME` key (color props), or `StyleSheet` (layout) — empty when Spec token is Gap. Do not invent token ids. Do not paste hex into RN. Do not snap distinctive sizes onto a nearby token. Do not put color in `style`.

### Geometry and spacing

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| | | | | |

### Typography

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| | | | | |

### Color and material

| Role | Prototype | Spec token | RN expression | Gap |
| --- | --- | --- | --- | --- |
| | | | | |

### Motion intent

Record duration, delay, from/to, transform origin, easing character or measured curve, spring stiffness/damping as written in the prototype, and **what must not animate**. Do not name animation libraries or RN APIs.

| Role | Prototype | Notes |
| --- | --- | --- |
| | | |

### Content contract

{Slots, copy, data shape the chrome expects. Domain-agnostic jobs vs slot values.}

---

## Do not carry

- Web-only mechanics (hash routing, DOM portals, CSS `filter` as a technique)
- Sibling prototypes / chrome in the same file that are a different story
- Library and stack choices from the web prototype

---

## Sibling routes / confusion hazards

| Route | File | Why it is not this |
| --- | --- | --- |

---

## Grill resolutions

- …

---

## Open questions

<!-- Omit this section if none remain after grill. -->
