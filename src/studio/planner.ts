/**
 * The scripted experience agent — a regex grammar standing in for the
 * model. Prompts resolve against the generated specs: the listing card
 * and the stay-page spec. The composer dispatches whatever this plans.
 */
import { PROVIDER_STAYS, stayFields } from '../components/transaction/staysData'
import { sectionDef } from './sources'
import type { CardLine, ListingCard, StudioAction, StudioState } from './store'
import type { StayPageSpec } from './types'

export interface Plan {
  actions: StudioAction[]
  reply: string
  /** Short line for the property changelog. */
  log?: string
}

const LEAD = PROVIDER_STAYS.airbnb[0]
const FIELDS = stayFields(LEAD)

/** The card grammar accumulates — "photo-led, price first, no rating"
    lands as one change. The card is an ordered list of lines; the
    grammar moves, resizes, rewrites, and toggles them. */
function planCard(text: string, state: StudioState): Plan | null {
  const t = text.toLowerCase()
  const card = state.listingCard
  const patch: Partial<ListingCard> = {}
  const notes: string[] = []
  let lines = card.lines

  const setLine = (key: string, p: Partial<CardLine>) => {
    lines = lines.map((l) => (l.key === key ? { ...l, ...p } : l))
  }
  const toTop = (key: string, size: 'lead' | 'detail') => {
    const self = lines.find((l) => l.key === key)
    lines = [{ key, on: true, size, label: self?.label }, ...lines.filter((l) => l.key !== key)]
  }

  const off = /\b(hide|remove|drop|without|take off)\b/.test(t)
  const on = /\b(show|add|include|bring back|put back)\b/.test(t)

  // The field being talked about — named, or the one the builder drilled
  // into when they say "it".
  const named = FIELDS.find(
    (d) => t.includes(d.key.replace(/s$/, '')) || t.includes(d.value.toLowerCase()),
  )
  const focused = state.focus ? FIELDS.find((d) => d.key === state.focus) : undefined
  const target = named ?? (/\b(it|this one|this)\b/.test(t) ? focused : undefined)

  /* The photo — placement, not a line. */
  if (/\bphoto[- ]?led|hero photo|big(ger)? photos? on the card|photo card|lead with the photo\b/.test(t)) {
    patch.photoStyle = 'hero'
    notes.push('The photo carries the card.')
  } else if (/\bphoto tile|small(er)? photo|thumbnail\b/.test(t)) {
    patch.photoStyle = 'tile'
    notes.push('The photo sits back as a tile.')
  } else if (/\bphotos?\b/.test(t) && off) {
    patch.photoStyle = 'none'
    notes.push('The photo is off the card — it still opens your stay page.')
  } else if (/\bphotos?\b/.test(t) && on && card.photoStyle === 'none') {
    patch.photoStyle = 'tile'
    notes.push('The photo is back.')
  }

  /* What leads — any element can open the card. */
  let priceMoved = false
  if (/\bprice[- ]?first|lead with the price|price leads|start with the price\b/.test(t)) {
    toTop('price', 'lead')
    if (lines.some((l) => l.key === 'title' && l.size === 'lead')) setLine('title', { size: 'detail' })
    priceMoved = true
    notes.push('The price opens the card.')
  } else if (/\btitle[- ]?first|lead with the title|name first\b/.test(t)) {
    toTop('title', 'lead')
    notes.push('The title leads again.')
  } else if (/\b(rating|stars)\b/.test(t) && /\b(first|lead|on top|up top)\b/.test(t) && !off) {
    toTop('rating', 'lead')
    notes.push('The rating opens the card.')
  }

  /* "Just the photo, title and price" — compose from what's named. */
  if (/^\s*(just|only)\b/.test(t) || /\bnothing but\b/.test(t)) {
    lines = lines.map((l) => {
      let mentioned: boolean
      if (l.key === 'title') mentioned = /\b(title|name)\b/.test(t)
      else if (l.key === 'price') mentioned = /\bprice\b/.test(t)
      else if (l.key === 'rating') mentioned = /\b(rating|stars)\b/.test(t)
      else {
        const d = FIELDS.find((x) => x.key === l.key)
        mentioned = d
          ? t.includes(d.key.replace(/s$/, '')) || t.includes(d.value.toLowerCase()) || /\bdetails\b/.test(t)
          : false
      }
      return { ...l, on: mentioned }
    })
    patch.heart = /\b(save|heart)\b/.test(t)
    if (!/\bphotos?\b/.test(t)) patch.photoStyle = 'none'
    else if (card.photoStyle === 'none' && patch.photoStyle === undefined) patch.photoStyle = 'tile'
    notes.push('Stripped the card to what you named.')
  }

  /* "Say it as 3b" / "I want it to say 3b not 3 bedrooms" — a rewrite of
     how the source reading prints. */
  const sayVerb = /\b(say|says|reads?|call|label|print)\b/i.test(text)
  const asMatch = text.match(/\bas\s+["“]?([^"”.!?]+?)["”]?[.!?]?\s*$/i)
  const sayMatch = text.match(
    /\b(?:to say|say it|make it say|should say|say)\s+["“]?(.+?)["”]?(?:\s+(?:not|instead of|rather than)\b.*)?[.!?]?$/i,
  )
  const label = (asMatch?.[1] ?? sayMatch?.[1])?.trim()
  if (target && sayVerb && label && label.toLowerCase() !== target.value.toLowerCase()) {
    setLine(target.key, { on: true, label })
    notes.push(`“${target.value}” prints as “${label}” now.`)
  } else if (target && /\b(first|lead|on top|up top)\b/.test(t) && !off) {
    toTop(target.key, 'lead')
    notes.push(`${target.value} leads the card now.`)
  } else if (target && (off || on)) {
    setLine(target.key, { on: !off })
    notes.push(off ? `Dropped ${target.value} from the card.` : `${target.value} is on the card.`)
  }

  /* Rating — presentation first, then on/off. */
  if (/\bwithout stars|no stars|rating as a number|number only\b/.test(t)) {
    patch.ratingStyle = 'number'
    setLine('rating', { on: true })
    notes.push('The rating reads as a number.')
  } else if (/\bwith stars|show stars|stars back\b/.test(t)) {
    patch.ratingStyle = 'stars'
    setLine('rating', { on: true })
    notes.push('Stars are back beside the rating.')
  } else if (/\b(rating|stars|reviews)\b/.test(t) && (off || on) && !target) {
    setLine('rating', { on: !off })
    notes.push(!off ? 'The rating is back.' : 'Hid the rating.')
  }

  /* Price — total vs. nightly is presentation; the source sends total + nights. */
  if (/\b(per night|nightly|a night)\b/.test(t)) {
    patch.priceMode = 'nightly'
    setLine('price', { on: true })
    notes.push('Showing the nightly rate — guests still pay the stay total at checkout.')
  } else if (/\b(trip total|full price|stay total|for the stay)\b/.test(t)) {
    patch.priceMode = 'total'
    setLine('price', { on: true })
    notes.push('Showing the stay total — whatever each listing quotes.')
  } else if (/\bprice\b/.test(t) && (off || on) && !priceMoved && !/^\s*(just|only)\b/.test(t)) {
    setLine('price', { on: !off })
    notes.push(!off ? 'The price is back.' : 'Hid the price — guests still see it on your page and at checkout.')
  }

  /* Save / heart — the platform affordance. */
  if (/\b(heart|save)\b/.test(t) && (off || on)) {
    patch.heart = !off
    notes.push(!off ? 'Save is back on the card.' : 'Removed save — the card is one tap into the stay.')
  }

  /* All details at once. */
  if (/\b(specs|details)\b/.test(t) && (off || on) && !target && !/^\s*(just|only)\b/.test(t)) {
    const payload = new Set(FIELDS.map((d) => d.key))
    lines = lines.map((l) => (payload.has(l.key) ? { ...l, on: !off } : l))
    notes.push(!off ? 'All the details print.' : 'Hid the details line.')
  }

  /* Simplify. */
  if (/\bsimplif/.test(t)) {
    patch.photoStyle = 'tile'
    patch.heart = false
    const rest = lines.filter((l) => l.key !== 'title' && l.key !== 'price')
    lines = [
      { key: 'title', on: true, size: 'lead' },
      { key: 'price', on: true, size: 'detail' },
      ...rest.map((l) => ({ ...l, on: false })),
    ]
    notes.length = 0
    notes.push('The card is the photo, the title, and the price.')
  }

  /* Title. */
  if (/\b(neighborhood|neighbourhood)\b/.test(t) && /\b(title|name|card|headline)\b/.test(t)) {
    patch.title = `Home in ${LEAD.area}`
    notes.push(`The card names the neighborhood — ${patch.title}.`)
  } else if (!target || !sayVerb) {
    const quoted = text.match(/[“"]([^”"]+)[”"]/)
    const called = text.match(/\b(?:call it|rename(?: it| the card)?(?: to)?|title it)\s+(.+)$/i)
    const nextTitle = (quoted?.[1] ?? called?.[1])?.replace(/[.?!]+$/, '').trim()
    if (nextTitle && /\b(call it|rename|title)\b/.test(t)) {
      patch.title = nextTitle
      notes.push(`The card title is now “${nextTitle}”.`)
    }
  }

  const changed = Object.keys(patch).length > 0 || lines !== card.lines
  if (!changed) return null
  if (lines !== card.lines) patch.lines = lines
  return {
    actions: [
      { type: 'SET_CARD', patch },
      { type: 'OPEN_SURFACE', id: 'shared-results' },
    ],
    reply: notes.join(' ') || 'Done — the card has it.',
  }
}

/* ------------------------------------------------------------------ */
/* Structural grammar — the agent re-composes the generated page spec   */
/* ------------------------------------------------------------------ */

/** How people name sections of the stay page, mapped to spec ids. */
const SECTION_WORDS: [string, RegExp][] = [
  ['reviews', /\b(reviews? section|guest reviews?|what guests say|testimonial\w*|quotes?)\b/],
  ['policies', /\b(polic\w*|house rules|things to know|cancellation|check.?in details)\b/],
  ['amenities', /\b(amenit\w*|what this place offers)\b/],
  ['map', /\b(map|where you.?ll be)\b/],
  ['sleep', /\b(sleep\w*|bedrooms? section)\b/],
  ['about', /\b(about|description)\b/],
  ['host', /\bhost\b/],
  ['trust', /\b(trust|rating row|guest favorite)\b/],
  ['banner', /\b(banner|rare find|status)\b/],
  ['actions', /\b(action chips?|actions section|buttons)\b/],
  ['identity', /\b(identity|headline)\b/],
]

/** Section ids named in the text, in the order they appear. */
function namedSections(t: string): string[] {
  const found = SECTION_WORDS.filter(([, re]) => re.test(t)).map(
    ([id, re]) => [id, t.search(re)] as const,
  )
  return found.sort((a, b) => a[1] - b[1]).map(([id]) => id)
}

/** Plans against the stay-page spec: move, drop, place, and re-style. */
function planSpec(text: string, state: StudioState): Plan | null {
  const t = text.toLowerCase()
  const spec = state.staySpec
  const patch: Partial<StayPageSpec> = {}
  const notes: string[] = []
  let sections = spec.sections

  const off = /\b(hide|remove|drop|without|take off|get rid of)\b/.test(t)
  const on = /\b(show|add|include|bring back|put back|place|generate)\b/.test(t)
  const ids = namedSections(t)
  const subject = ids[0]
  const target = ids[1]

  const nameOf = (id: string) => sectionDef(id)?.name ?? id

  /* Placement — "move amenities above the map", "reviews first". */
  const wantsMove =
    /\b(move|reorder|shift|swap)\b/.test(t) ||
    /\b(first|to the top|lead the page|at the top|to the bottom|last)\b/.test(t) ||
    /\b(above|below|before|after|under)\b/.test(t)

  if (subject && off) {
    sections = sections.map((s) => (s.id === subject ? { ...s, on: false } : s))
    notes.push(`Dropped ${nameOf(subject)} from the page — it stays in the spec, switched off.`)
  } else if (subject && on && !wantsMove) {
    const placed = sections.some((s) => s.id === subject)
    sections = placed
      ? sections.map((s) => (s.id === subject ? { ...s, on: true } : s))
      : [...sections, { id: subject, on: true }]
    const def = sectionDef(subject)
    notes.push(
      placed
        ? `${nameOf(subject)} is back on the page.`
        : `Generated a ${nameOf(subject)} section from ${def?.binding ?? 'your source'} and placed it.`,
    )
  } else if (subject && wantsMove) {
    const moving = sections.find((s) => s.id === subject) ?? { id: subject, on: true }
    const rest = sections.filter((s) => s.id !== subject)
    const after = /\b(below|after|under)\b/.test(t)
    if (target && rest.some((s) => s.id === target)) {
      const i = rest.findIndex((s) => s.id === target)
      rest.splice(after ? i + 1 : i, 0, { ...moving, on: true })
      sections = rest
      notes.push(`${nameOf(subject)} now sits ${after ? 'below' : 'above'} ${nameOf(target)}.`)
    } else if (/\b(to the bottom|last|at the end)\b/.test(t)) {
      sections = [...rest, { ...moving, on: true }]
      notes.push(`${nameOf(subject)} moved to the end of the page.`)
    } else {
      sections = [{ ...moving, on: true }, ...rest]
      notes.push(`${nameOf(subject)} leads the page now, right under the hero.`)
    }
  }

  /* Hero. */
  if (/\b(photos? bigger|bigger photos?|taller hero|hero taller|grow the hero|photo[- ]led page)\b/.test(t) || (/\bhero\b/.test(t) && /\b(tall|bigger|larger)\b/.test(t))) {
    patch.hero = 'tall'
    notes.push('The hero runs taller — photos carry the page.')
  } else if (/\b(smaller|tighter|less photo)\b/.test(t) && /\b(hero|photo)\b/.test(t)) {
    patch.hero = 'standard'
    notes.push('Dialed the hero back to standard.')
  }

  /* Brand intensity. */
  if (/\b(more (like )?(our|the) brand|brand[- ]forward|bolder|feel more like)\b/.test(t) || t.includes('like airbnb')) {
    patch.brand = 2
    if (patch.hero === undefined) patch.hero = 'tall'
    notes.push('Leaned the page into your brand — coral actions, tinted banner, photo-led hierarchy.')
  } else if (/\b(quieter|less brand|tone (it|the brand) down|neutral)\b/.test(t)) {
    patch.brand = 0
    notes.push('Brand sits quiet — neutral chrome, your content leads.')
  }

  /* Assistant. */
  if (/\b(assistant|answer (guest )?questions|ask airbnb)\b/.test(t) && !off) {
    patch.assistant = true
    notes.push('Your assistant is on the page — “Ask Airbnb” answers from your listing data.')
  } else if (/\bassistant\b/.test(t) && off) {
    patch.assistant = false
    notes.push('Took the assistant off the page.')
  }

  /* AI adaptation. */
  if (/\b(ai|for each guest|per guest|personalize|adapt)\b/.test(t) && /\b(reorder|adapt|personalize|change)\b/.test(t)) {
    patch.aiReorder = true
    notes.push('The AI now adapts section and amenity order per guest — this long-weekend trip leads with the pool and kitchen.')
  }

  const changed = Object.keys(patch).length > 0 || sections !== spec.sections
  if (!changed) return null
  if (sections !== spec.sections) patch.sections = sections
  return {
    actions: [
      { type: 'SET_SPEC', patch },
      { type: 'OPEN_SURFACE', id: 'stay-detail' },
    ],
    reply: `${notes.join(' ')} The canvas re-composed.`,
    log: notes[0],
  }
}

export function planPrompt(text: string, state: StudioState): Plan {
  const card = planCard(text, state)
  if (card) return card

  const structural = planSpec(text, state)
  if (structural) return structural

  const t = text.toLowerCase()

  if (/\bback to (the )?results\b/.test(t)) {
    return { actions: [{ type: 'RUN' }], reply: 'Back in the thread.' }
  }

  if (t.includes('preview') || t.includes('try') || t.includes('book')) {
    return {
      actions: [{ type: 'RUN' }],
      reply: 'Back to the thread. Tap your card — it opens into the stay, then the OS takes payment.',
    }
  }

  return {
    actions: [{ type: 'MARK_DIRTY' }],
    reply:
      'Describe the change structurally and I\u2019ll re-compose the spec — “move reviews above amenities”, “add a policies section”, “drop the map” — or name a field on the card.',
  }
}
