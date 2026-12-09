/**
 * The generator — compositions the studio proposes over the source.
 * Nothing here is a template to fill in: each variant is a different
 * composition of the same schema fields. Regenerate deals a new set;
 * applying one rewrites the spec the agent and inspector already edit.
 */
import type { ListingCard } from './store'
import type { GuestLens, StayPageSpec, StaySection } from './types'

/* ------------------------------------------------------------------ */
/* Listing card compositions                                           */
/* ------------------------------------------------------------------ */

export interface CardVariant {
  id: string
  name: string
  blurb: string
  card: ListingCard
}

const ALL_KEYS = [
  'title',
  'price',
  'rating',
  'bedrooms',
  'beds',
  'bathrooms',
  'location',
  'badge',
  'host',
  'cancellation',
]

/** A composition is just an ordering: the named lines print in order at
    the given emphasis; every other element stays in the spec, off. */
const lines = (...on: [key: string, size?: 'lead' | 'detail'][]): ListingCard['lines'] => {
  const used = on.map(([k]) => k)
  return [
    ...on.map(([key, size]): ListingCard['lines'][number] => ({
      key,
      on: true,
      size: size ?? 'detail',
    })),
    ...ALL_KEYS.filter((k) => !used.includes(k)).map(
      (key): ListingCard['lines'][number] => ({ key, on: false, size: 'detail' }),
    ),
  ]
}

const base: Omit<ListingCard, 'lines'> = {
  photoStyle: 'tile',
  heart: true,
  title: '',
  priceMode: 'total',
  ratingStyle: 'stars',
}

/** Three compositions per deal. Each deal recombines differently so
    Regenerate visibly re-composes rather than reshuffling labels. */
const CARD_DEALS: CardVariant[][] = [
  [
    {
      id: 'classic',
      name: 'Classic',
      blurb: 'The marketplace grammar — photo tile, specs, trip total.',
      card: {
        ...base,
        lines: lines(['title', 'lead'], ['bedrooms'], ['beds'], ['bathrooms'], ['price'], ['rating']),
      },
    },
    {
      id: 'gallery',
      name: 'Gallery',
      blurb: 'The photo carries it. Place and badge, rating as a number.',
      card: {
        ...base,
        photoStyle: 'hero',
        ratingStyle: 'number',
        lines: lines(['title', 'lead'], ['location'], ['badge'], ['price'], ['rating']),
      },
    },
    {
      id: 'essentials',
      name: 'Essentials',
      blurb: 'Price first, nightly rate, one spec — built for scanning.',
      card: {
        ...base,
        priceMode: 'nightly',
        heart: false,
        lines: lines(['price', 'lead'], ['title'], ['bedrooms'], ['cancellation']),
      },
    },
  ],
  [
    {
      id: 'host',
      name: 'Host-forward',
      blurb: 'Leads with who you\u2019re staying with — host big, then the place.',
      card: {
        ...base,
        lines: lines(['host', 'lead'], ['title'], ['badge'], ['bedrooms'], ['price'], ['rating']),
      },
    },
    {
      id: 'story',
      name: 'Photo story',
      blurb: 'Hero photo, nightly price up top, the neighborhood below.',
      card: {
        ...base,
        photoStyle: 'hero',
        priceMode: 'nightly',
        ratingStyle: 'number',
        lines: lines(['price', 'lead'], ['title'], ['location'], ['rating']),
      },
    },
    {
      id: 'compact',
      name: 'Compact',
      blurb: 'No photo — title, specs, and total in the tightest card.',
      card: {
        ...base,
        photoStyle: 'none',
        lines: lines(['title', 'lead'], ['bedrooms'], ['bathrooms'], ['price']),
      },
    },
  ],
]

export function dealCardVariants(seed: number): CardVariant[] {
  return CARD_DEALS[seed % CARD_DEALS.length]
}

/* ------------------------------------------------------------------ */
/* Stay page compositions                                              */
/* ------------------------------------------------------------------ */

export interface PageVariant {
  id: string
  name: string
  blurb: string
  patch: Partial<StayPageSpec>
}

const order = (...ids: string[]): StaySection[] => ids.map((id) => ({ id, on: true }))

const PAGE_DEALS: PageVariant[][] = [
  [
    {
      id: 'classic',
      name: 'Classic',
      blurb: 'The shipped anatomy — identity, trust, host, the facts.',
      patch: {
        hero: 'standard',
        brand: 1,
        sections: order('identity', 'actions', 'banner', 'trust', 'host', 'about', 'sleep', 'amenities', 'map'),
      },
    },
    {
      id: 'editorial',
      name: 'Editorial',
      blurb: 'Tall hero, the story and guest voices before the specs.',
      patch: {
        hero: 'tall',
        brand: 2,
        sections: order('identity', 'about', 'reviews', 'sleep', 'host', 'trust', 'amenities', 'map'),
      },
    },
    {
      id: 'facts',
      name: 'Facts first',
      blurb: 'Quiet brand. Amenities and policies up top, prose last.',
      patch: {
        hero: 'standard',
        brand: 0,
        sections: order('identity', 'trust', 'amenities', 'policies', 'banner', 'sleep', 'host', 'about', 'map'),
      },
    },
  ],
  [
    {
      id: 'host-story',
      name: 'Host story',
      blurb: 'Devon leads — the person, then the place, then the proof.',
      patch: {
        hero: 'standard',
        brand: 1,
        sections: order('identity', 'host', 'about', 'reviews', 'sleep', 'amenities', 'trust', 'map'),
      },
    },
    {
      id: 'showcase',
      name: 'Showcase',
      blurb: 'Brand-forward and photo-led, built to convert the scroll.',
      patch: {
        hero: 'tall',
        brand: 2,
        sections: order('identity', 'banner', 'sleep', 'amenities', 'trust', 'about', 'map'),
      },
    },
    {
      id: 'weekend',
      name: 'Weekend brief',
      blurb: 'Short stay, short page — the essentials and the rules.',
      patch: {
        hero: 'standard',
        brand: 1,
        sections: order('identity', 'trust', 'banner', 'amenities', 'policies', 'map'),
      },
    },
  ],
]

export function dealPageVariants(seed: number): PageVariant[] {
  return PAGE_DEALS[seed % PAGE_DEALS.length]
}

/* ------------------------------------------------------------------ */
/* Guest lenses — the same spec, generated per guest                    */
/* ------------------------------------------------------------------ */

export const GUEST_LENSES: Record<GuestLens, { label: string; amenities: string[] }> = {
  couple: {
    label: 'Weekend couple',
    amenities: ['Pool', 'Full kitchen', 'Fast wifi', 'Free parking', 'Washer'],
  },
  family: {
    label: 'Family trip',
    amenities: ['Full kitchen', 'Washer', 'Free parking', 'Pool', 'Fast wifi'],
  },
  work: {
    label: 'Work trip',
    amenities: ['Fast wifi', 'Free parking', 'Washer', 'Full kitchen', 'Pool'],
  },
}
