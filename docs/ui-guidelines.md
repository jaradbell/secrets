# Secrets OS — Provider UI Guidelines (v1)

How provider experiences render inside the Secrets OS: what the system owns,
what the provider owns, and the display modes that hold both.

Modeled on the role the [OpenAI Apps SDK UI guidelines](https://developers.openai.com/plugins/concepts/ui-guidelines)
play for ChatGPT apps — with one deliberate difference in philosophy:

> **ChatGPT constrains the content; Secrets constrains the chrome.**
> In the Apps SDK, partners assemble fixed cards from system components and
> system type. In Secrets, providers get *generative* control of content —
> cards and pages are compositions of their own source schema, re-composed
> by the agent — while the conversational chrome (composer, thread, payment,
> attribution) is invariant and OS-owned. More freedom inside the frame,
> zero freedom over the frame.

---

## 1. Ownership model

Three layers, like the App Store: the platform's chrome, a shared slot, your app.

| Layer | Owner | What lives there |
| --- | --- | --- |
| The OS | Fixed | Thread, **composer**, navigation, payment, confirmation frame, attribution, maps |
| Shared moments | Yours, inside ours | Your card riding in the OS thread — its composition is yours; the deck physics, attribution chip, and "View More" are ours |
| Your surfaces | Yours | The stay page and celebration — sections, imagery, copy, brand, end to end, under OS chrome |

In the demo, the **Layers** toggle in Preview draws this on the live
experience: red outlines are provider-owned, gray dashed are OS-owned.

## 2. The composer zone (the rule that anchors everything)

The composer belongs to the OS and is present on **every** guest surface,
including fullscreen provider pages. This is the Secrets equivalent of
ChatGPT's fullscreen rule — "design your UX to work with the system
composer" — and it is not optional:

- The composer is always the bottom-most element of the guest viewport.
- Its placeholder is contextual and OS-written: "Ask anything" on the
  thread, "Ask about this stay" on a provider page.
- A provider's primary action (Reserve, Book, Order) docks in the **action
  lane directly above the composer** as a single full-width pill. It may
  carry brand color and the provider icon.
- Providers never replace, cover, restyle, or duplicate the composer. No
  provider input fields that compete with it.
- Only OS sheets may cover the composer: payment (Apple Pay) and the
  confirmation frame. They are system surfaces.

One primary action in the lane, maximum. Secondary actions belong inside
the page content (the "Message host / Directions / Share" chip row).

## 3. Display modes

### Thread turn (≈ inline card / carousel)

Your content rides in the OS conversation: OS voice speaks your facts,
your attribution chip names you, your card deck renders your composition.

- The card is **generated from your schema** (photo, lead, facts, price,
  rating), not hand-built. The studio proposes compositions; the agent
  re-composes on request.
- Deck physics, the user bubble, OS prose, attribution, and "View More"
  are system-owned and identical for every provider.
- Keep card facts to what decides the tap. The OS prose already carries
  the summary — don't duplicate it on the card.

### Provider surface (≈ fullscreen)

Opening a card morphs it into your page. The page is a **spec** — an
ordered list of sections bound to your source fields — not fixed JSX.

- Sections, order, hero treatment, and brand level (Quiet / Standard /
  Bold) are yours; the agent and guests' lenses may re-compose them.
- The OS keeps: close affordance, save affordance, the composer, and the
  action lane contract above it.
- Maps, payment, and identity are OS services rendered inside your page
  ("OS MAPS" badge stays visible).

### OS sheets

Payment and confirmation chrome are the OS's lane, borrowed verbatim
(Apple Pay sheet, confirmation frame). Your brand appears *inside* them —
glow colors, logo, celebration content — but the frame, the Done button,
and the receipt rows are fixed.

### Keepsake

After booking, a compact version of your card lands back in the thread as
a persistent object. Same composition rules as the thread turn.

## 4. Visual rules

- **Color** — System text, dividers, and backgrounds use OS ink tokens.
  Brand color is allowed on: the action pill, accent chips, the banner at
  Bold brand level, and the celebration glow. Never on body text or page
  backgrounds.
- **Type** — The OS type stack everywhere. Providers vary weight and the
  content itself, not the fonts.
- **Brand levels** — Quiet (ink action pill, no tinted chrome), Standard
  (brand action pill), Bold (brand pill + tinted chips and banner). The
  guest always gets the same anatomy at every level.
- **Motion** — Re-composition animates (sections move with position
  layout animation; new content arrives with the OS blur-rise). Providers
  don't bring their own motion system inside OS surfaces; the celebration
  is the one surface where motion is theirs.
- **AI adaptation** — When the agent re-composes for a guest (lenses,
  reordering), the OS labels it: the violet "Composed for …" badge is
  system-owned and cannot be suppressed.

## 5. Rules of thumb

- One primary action per surface, in the action lane. Two max on a card.
- No nested scrolling inside cards; pages scroll as one sheet.
- No provider chrome that imitates OS chrome (fake composers, fake
  payment buttons, fake attribution).
- Attribution is appended by the OS — don't add your logo to card content.
- Everything on a surface must bind to a source field. If it isn't in the
  schema, it doesn't render — that's what keeps generation trustworthy.
