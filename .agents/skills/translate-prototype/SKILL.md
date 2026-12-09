---
name: translate-prototype
description: Translates a Secrets.dev web prototype into an RN carry-over HLD — geometry, spacing, theming, and motion intent, not implementation architecture — producing a self-contained handoff doc another Cursor agent can build from in the destination React Native (Expo + NativeWind) repo. Use when the user says /translate-prototype, asks to translate a prototype for React Native, requests an RN handoff or carryover from a prototype hash/id/tag (e.g. /#transaction-2c, 2C), or wants an HLD translating a secrets prototype to mobile. Do not use for generic HLDs or user-app screen architecture.
---

# Translate Prototype

Turn a **Secrets.dev** web prototype (this repo) into a Design Document that agents in the destination RN project can use to understand how the designer scoped the interaction.

DO NOT architect the implementation. Carry scalable styling, spacing, theming, geometry, motion intent, and perceptible interaction. Drop web mechanics.

```
translate-prototype:
- [ ] Locate prototype
- [ ] Fan out and measure
- [ ] Resolve against design-spec (if configured) — else all mappings stay Gap
- [ ] Chat synopsis (≤200 words)
- [ ] Write draft HLD
- [ ] Grill RN architect (local Task)
- [ ] Patch HLD from resolutions
- [ ] Present (unresolved to user)
```

Do not implement RN code. Do not dump the HLD into chat.

---

## Configuration

The destination project ("NewTechCo") keeps a design-spec tree (`spec-manifest.json`, `tokens.json`, `component-contracts.json`, `intent-rules.json`) that measured values resolve against.

- **DESIGN_SPEC_ROOT**: *(unset)* — set this to the absolute path of a local `design-spec/` clone when available.

If DESIGN_SPEC_ROOT is unset or the tree is missing, say so once, keep **every** token mapping as **Gap (resolve in destination)**, and continue. The handoff doc instructs the building agent to resolve gaps against the spec in their repo — never guess token ids on their behalf.

---

## 1. Locate

Start at `/Users/jaradbell/Documents/Secrets.dev/src/app/App.tsx` `PROTOTYPES`.

`useActivePrototype()` reads `window.location.hash.slice(1)` (empty hash → first prototype). Match **`id` / hash first**. Also match `tag` / `label` when the user says `2C` or `Return to Conversation`.

Each entry: `id`, `tag`, `label`, `ambient` (`full` | `composer`), `render()`.

If several entries could match, list them. Pick only when the named interaction is unambiguous; otherwise ask.

If a Figma URL is also given, **the prototype wins**. Measure from source constants, classNames, and motion configs — do not invent.

## 2. Fan out

Read `render()` and every module that participates in the **named** interaction (buses, stores, sibling chrome that own the moment). Stop at `MobileAppShell` unless that chrome *is* the subject (island, dock).

If the user names an interaction inside a gallery, document that moment. If they only name a route, document the primary user-visible moment of `render()` and say that is the default.

`ambient` is a surface fact (full-bleed vs composer). Include it in Source.

## 3. Resolve against the design-spec

Only when DESIGN_SPEC_ROOT is set: Read `AGENTS.md`, then `spec-manifest.json`, `tokens.json`, `component-contracts.json`, `intent-rules.json` in that order (JSON wins if a doc disagrees). Do not load `check/`.

**Resolve, do not decide.** Map a prototype measurement to a spec token path only when the value matches (color hex/components, or dimension `{value, unit}`). Distinctive prototype numbers that are not in `tokens.json` stay measured and **Gap** — do not snap them onto the nearest token (36 ≠ `radius.sheet-20`). Do not invent token ids. Record the spec `version` in Source. Pull applicable intent-rule ids into Principles when they govern the moment; underspecified rules stay named, not silently resolved.

### Destination RN stack (expression layer — not a source of truth)

The destination app is **Expo + NativeWind + THEME**. These facts govern how the HLD expresses mapped tokens:

| Need | RN expression |
| --- | --- |
| Colors, backgrounds, borders | NativeWind `className` (`bg-card`, `text-foreground`) — never `style` color; native ignores `hsl()` in `style` |
| Icon / prop that needs a JS color string | `THEME` key via `useColorScheme()` — never a hex literal |
| Layout, dimensions, radius, padding, flex | `StyleSheet` / `style` |
| Press / interaction | `className` (`active:opacity-80`) — not function-form `style` on NativeWind components |
| Shadows | `style` + `Platform.select` |

`THEME` keys are a closed consumer set bound to spec tokens. Name the expression layer in tables (`className` / `THEME` / `StyleSheet`) only — never cite destination implementation paths.

## 4. Chat synopsis (always first)

Print **≤200 words in chat**, then write the file. No file paste in chat.

Voice must show fluency in the requested interaction paradigm or flow — name the paradigm (one surface / three scales; fan → expand → sheet), not a file list.

## 5. Write the draft HLD

Path: `/Users/jaradbell/Documents/Secrets.dev/docs/{slug}.md`

- Default `{slug}` = matched prototype `id` + `-rn-carryover`
- Honor an explicit user filename
- If that file already exists (including empty files), **fill it** — do not invent a second name

Copy [hld-template.md](hld-template.md) and fill it. Cite secrets files as absolute `/Users/jaradbell/Documents/Secrets.dev/...` paths. The doc must be **self-contained**: every measured value lives in the doc itself, because the building agent may not be able to read this repo. Source paths are provenance, not required reading.

### Carry vs forbid

**Carry:** paradigm; do-not-break principles; perceptible states; gestures; ownership/stacking contract (who owns the moment); geometry; type; material; measured motion; content slots; sibling hazards; out-of-scope.

**Forbid:** RN file trees; animation/canvas libraries (Reanimated, Skia, Gesture Handler, Moti, Framer); destination component architecture; portal/z-index recipes; "dependencies to port"; porting checklists; numbered "how to implement" recipes.

Keep "who owns the moment." Drop "portal into `#app-viewport`." Hash remount is web-only; `idle → listening → thinking → responding` is carry-over.

**Do not place** the feature on a destination screen or tab route. Name design surfaces (island, card, fan, sheet, dock, composer). A host analog may be named only after a destination-app lookup proves it — never hard-code screen mappings.

### Token tables

Columns: **Role | Prototype (px/hex/class/ms) | Spec token | RN expression | Gap**

- Prototype-measured values are source of truth (including hex, `12.5px`, radius `36`)
- **Spec token** is a path in `tokens.json` when the value matches; without a local spec, write `Gap (resolve in destination)`
- **RN expression** is how the stack paints a mapped token: NativeWind `className`, a bound `THEME` key (color props only), or `StyleSheet` (layout/radius/padding). Empty when Spec token is Gap
- Never invent token ids; never instruct hex in RN; never snap distinctive sizes onto a nearby token
- Never put color in `style` (native `hsl()` no-op). Never function-form `style` on NativeWind components

### Motion

Record duration, delay, from/to, origin, easing character or measured curve (cubic-bezier, smoothstep), spring k/d **as written in the prototype**, and explicit non-animations. Omit every animation library and RN API name.

## 6. Grill (required)

Not done until this runs and patches land.

Launch one **local** `generalPurpose` Task (never `environment: cloud` — cloud agents cannot see local paths). **Model** = latest listed Cursor Grok **4.6 or higher** slug from `available_subagent_models` at invoke time (currently `cursor-grok-4.6-high-fast`). Never inherit.

Persona: Principal RN architect (Expo + NativeWind + THEME) consuming the carry-over contract (resolve, don't decide). Grill the **draft HLD path**, not the user. The grill must **not** edit the HLD or source. Parent owns the file.

In the Task prompt include: the draft HLD path + full contents; the facts already found (source files, measured tokens, competing surfaces, styling-split notes); the RN stack table from §3; and, when DESIGN_SPEC_ROOT is set, the spec file paths with instruction to Read them before token decisions.

### Grill brief

```
You are a Principal React Native architect (Expo + NativeWind + THEME) being grilled on this carry-over HLD. Answer every decision. Be decisive. Cite the draft and the RN styling split. If a fact is missing, say what to look up — do not invent it.

Push back when the interviewer's recommendation is wrong.

This HLD translates a Secrets.dev web prototype to RN for other agents. DO NOT architect the implementation. Carry scalable styling, spacing, theming, geometry, motion intent, and perceptible interaction. Drop web mechanics. Do not prescribe file trees, animation libraries, or destination routes.

Measured prototype values are the source of truth. Gaps stay gaps — do not invent tokens or snap distinctive measurements onto nearby values. Express each mapped token the way the stack paints it: NativeWind className for colors/backgrounds/borders; THEME key via useColorScheme() only for JS color props; StyleSheet for layout/radius/padding. Flag anything the HLD implies that native cannot do (hex in components, hsl() in style, function-form style on NativeWind Pressable).

## Decision tree (dependency order)
1. What is load-bearing designer intent vs web-only mechanic?
2. Token-role mapping (prototype value → spec token path / gap)
3. RN expression of each mapped token (className / THEME prop / StyleSheet) and anything inexpressible on native
4. Out-of-scope siblings / chrome in the same files
5. Distinctive measurements the RN agent must not "fix"
6. Anything that changes designer-visible product (escalate)

## Constraints
- You may decide: web-only mechanics (hash routing, DOM portal, CSS filter-as-technique); sibling out-of-scope; exact token matches; which RN expression bucket a mapped token uses.
- You may NOT silently drop distinctive designer facts (constant capsule radius, transform origin, off-grid type, opacity-only words) or treat ownership as web-only because the prototype used a portal.
- You may NOT map 36→sheet-20 (or similar) because it is "close." That is a Gap.
- You may NOT fill RN expression when Spec token is Gap.
- Do not name Reanimated, Skia, Gesture Handler, Gorhom, or destination routes. NativeWind / THEME / StyleSheet are in bounds as the expression layer.
- Do not edit any files.

## For each decision return
- Decision:
- Answer:
- Why:
- Plan edit: (concrete text to write into the HLD, or "none")
- Needs user: (yes only if this changes designer-visible product and the conversation has not settled it)

Also return sections: Carry | Web-only | Token map | RN expression | Inexpressible on native | Out-of-scope | Load-bearing | Escalate
```

Resume the same agent to challenge weak, vague, or contradictory answers. Prefer fewer UNRESOLVED items.

If the architect wants to drop a distinctive measurement, that is an **escalate**, not a silent edit.

## 7. Patch and present

Parent patches the **same** HLD: grill resolutions + Carry / Do-not-carry / table edits from Plan edit lines.

Then return:

```
## Verdict
<2–4 sentences: is the HLD handoff-ready, or what must change>

## Resolved (written into the HLD)
- Decision: ...
  Why: ...
  Plan edit: ...

## Unresolved (ask the user)
- Question: ...
  Options: A / B
  Recommend: ...
  Why we cannot decide: ...

## Fact corrections
- ...
```

Omit Open questions in the HLD when none remain. Point the user at the file path (and remind them the doc is the handoff artifact to give the destination agent). Do not paste the HLD.
