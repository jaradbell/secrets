import type {
  Customization,
  GraphEdge,
  GraphNode,
  ProviderPack,
  SurfaceRegion,
} from './types'

/* ------------------------------------------------------------------ */
/* Providers — aligned with the 8D prototype's marketplaces             */
/* ------------------------------------------------------------------ */

export const PROVIDERS: Record<string, ProviderPack> = {
  airbnb: {
    id: 'airbnb',
    name: 'Airbnb',
    domain: 'Stays',
    color: '#FF385C',
    tint: '#fff1f3',
    logo: '/stays/airbnb.svg',
    badge: 'Guest favorite',
    status: 'live',
    objects: ['Stay', 'Host', 'Reservation'],
    surfaces: 5,
    agents: 1,
  },
  vrbo: {
    id: 'vrbo',
    name: 'Vrbo',
    domain: 'Stays',
    color: '#245ABC',
    tint: '#eef3fc',
    logo: '/stays/vrbo.svg',
    badge: 'Premier Host',
    status: 'live',
    objects: ['Property', 'Booking'],
    surfaces: 4,
    agents: 0,
  },
  expedia: {
    id: 'expedia',
    name: 'Expedia',
    domain: 'Travel',
    color: '#1D2E7B',
    tint: '#eef1f7',
    logo: '/providers/expedia.png',
    badge: 'Member Price',
    status: 'live',
    objects: ['Room', 'Trip'],
    surfaces: 4,
    agents: 0,
  },
  opentable: {
    id: 'opentable',
    name: 'OpenTable',
    domain: 'Dining',
    color: '#DA3743',
    tint: '#fdeff0',
    logo: '/providers/opentable.svg',
    badge: 'Top Rated',
    status: 'available',
    objects: ['Restaurant', 'Reservation'],
    surfaces: 0,
    agents: 0,
  },
  spotify: {
    id: 'spotify',
    name: 'Spotify',
    domain: 'Music',
    color: '#1DB954',
    tint: '#ecf9f1',
    letter: 'S',
    badge: 'Made For You',
    status: 'available',
    objects: ['Playlist', 'Track'],
    surfaces: 0,
    agents: 0,
  },
  ticketmaster: {
    id: 'ticketmaster',
    name: 'Ticketmaster',
    domain: 'Events',
    color: '#026CDF',
    tint: '#ecf4fd',
    logo: '/providers/ticketmaster.png',
    badge: 'Verified Resale',
    status: 'available',
    objects: ['Event', 'Ticket'],
    surfaces: 0,
    agents: 0,
  },
  uber: {
    id: 'uber',
    name: 'Uber',
    domain: 'Rides',
    color: '#000000',
    tint: '#f1f1f1',
    logo: '/logos/uber.svg',
    badge: 'Uber One',
    status: 'available',
    objects: ['Ride', 'Driver'],
    surfaces: 0,
    agents: 0,
  },
  booking: {
    id: 'booking',
    name: 'Booking.com',
    domain: 'Stays',
    color: '#003B95',
    tint: '#edf2fb',
    letter: 'B.',
    badge: 'Genius',
    status: 'available',
    objects: ['Room', 'Reservation'],
    surfaces: 0,
    agents: 0,
  },
}

/* ------------------------------------------------------------------ */
/* Ownership + customization language                                  */
/* ------------------------------------------------------------------ */

export const OWNERSHIP_COLORS: Record<string, string> = {
  SYSTEM: '#71717a',
  SHARED: '#6366f1',
  PROVIDER: '#e8505b',
  AGENT: '#a855f7',
}

export function ownershipColor(ownership: string, provider?: string): string {
  if (ownership === 'PROVIDER' && provider && PROVIDERS[provider]) {
    return PROVIDERS[provider].color
  }
  return OWNERSHIP_COLORS[ownership] ?? '#71717a'
}

export const OWNERSHIP_DESCRIPTIONS: Record<string, string> = {
  SYSTEM:
    'The OS runs this. Payment, navigation, and the thread always work the same way — you never build or maintain them.',
  SHARED:
    'A shared moment. The OS owns the layout; your listings appear side by side with other providers.',
  PROVIDER:
    'This is yours. Your brand, your photos, your layout — inside the OS frame.',
  AGENT: 'An assistant. The OS delegates questions in your domain to it.',
}

export const CUSTOMIZATION_LEVELS: {
  id: Customization
  name: string
  description: string
}[] = [
  {
    id: 'GENERATED',
    name: 'Generated',
    description: 'AI builds the surface automatically from capabilities and data.',
  },
  {
    id: 'THEMED',
    name: 'Themed',
    description:
      'Provider controls brand, visual tokens, density, imagery, motion, and component variants.',
  },
  {
    id: 'COMPOSED',
    name: 'Composed',
    description:
      'Provider controls layout, module hierarchy, content priority, flow, and OS primitives.',
  },
  {
    id: 'CUSTOM',
    name: 'Custom',
    description:
      'Provider supplies custom components or a complete surface inside the runtime.',
  },
]

export const OS_CAPABILITIES = [
  'Identity',
  'Location',
  'Payment',
  'Maps',
  'Calendar',
  'Notifications',
  'Voice',
  'Memory',
  'Sharing',
]

/* ------------------------------------------------------------------ */
/* The guest journey — the OS runs the flow; Airbnb designs its         */
/* moments inside it. Purely this provider's setup: no competitors.    */
/* ------------------------------------------------------------------ */

export interface JourneyStep {
  id: string
  title: string
  caption: string
  owner: 'you' | 'os' | 'shared'
  editable: boolean
}

export const JOURNEY: JourneyStep[] = [
  {
    id: 'user-intent',
    title: 'Guest request',
    caption: 'The OS hears the ask',
    owner: 'os',
    editable: false,
  },
  {
    id: 'shared-results',
    title: 'Results',
    caption: 'Your card — you control what’s on it',
    owner: 'shared',
    editable: true,
  },
  {
    id: 'stay-detail',
    title: 'Your stay page',
    caption: 'Fully yours to design',
    owner: 'you',
    editable: true,
  },
  {
    id: 'payment-auth',
    title: 'Payment',
    caption: 'Apple Pay, handled by the OS',
    owner: 'os',
    editable: false,
  },
  {
    id: 'confirmation',
    title: 'Confirmation',
    caption: 'Your brand\u2019s celebration',
    owner: 'you',
    editable: true,
  },
  {
    id: 'trip-object',
    title: 'Trip keepsake',
    caption: 'Your booking lives on in the guest\u2019s trip',
    owner: 'os',
    editable: false,
  },
]

export const DEFAULT_NODES: GraphNode[] = [
  {
    id: 'user-intent',
    name: 'User Intent',
    kind: 'intent',
    ownership: 'SYSTEM',
    adaptability: 'High',
    preview: 'intent',
    x: 360,
    y: 20,
  },
  {
    id: 'shared-results',
    name: 'Shared Stay Results',
    kind: 'surface',
    ownership: 'SHARED',
    customization: 'GENERATED',
    adaptability: 'High',
    capabilities: ['Maps', 'Location'],
    preview: 'shared-results',
    x: 330,
    y: 230,
  },
  {
    id: 'stay-detail',
    name: 'Airbnb Stay Detail',
    kind: 'surface',
    ownership: 'PROVIDER',
    customization: 'CUSTOM',
    provider: 'airbnb',
    adaptability: 'Medium',
    capabilities: ['Maps', 'Location', 'Payment'],
    preview: 'stay-detail',
    x: 740,
    y: 170,
  },
  {
    id: 'payment-auth',
    name: 'Payment Authorization',
    kind: 'transaction',
    ownership: 'SYSTEM',
    customization: 'FIXED',
    adaptability: 'Low',
    capabilities: ['Payment', 'Identity'],
    preview: 'payment',
    x: 1120,
    y: 230,
  },
  {
    id: 'confirmation',
    name: 'Airbnb Confirmation',
    kind: 'surface',
    ownership: 'PROVIDER',
    ownershipExtra: '+ SYSTEM',
    customization: 'CUSTOM',
    provider: 'airbnb',
    adaptability: 'Low',
    preview: 'confirmation',
    x: 1480,
    y: 190,
  },
  {
    id: 'trip-object',
    name: 'Trip Keepsake',
    kind: 'object',
    ownership: 'SYSTEM',
    adaptability: 'Medium',
    capabilities: ['Memory', 'Calendar'],
    preview: 'trip-object',
    x: 1840,
    y: 250,
  },
]

export const DEFAULT_EDGES: GraphEdge[] = [
  { id: 'e-intent-shared', from: 'user-intent', to: 'shared-results', kind: 'flow' },
  { id: 'e-shared-detail', from: 'shared-results', to: 'stay-detail', kind: 'flow' },
  { id: 'e-detail-payment', from: 'stay-detail', to: 'payment-auth', kind: 'flow' },
  { id: 'e-payment-confirm', from: 'payment-auth', to: 'confirmation', kind: 'flow' },
  { id: 'e-confirm-trip', from: 'confirmation', to: 'trip-object', kind: 'flow' },
]

/* ------------------------------------------------------------------ */
/* Surface structures — mirror the real prototype anatomy              */
/* ------------------------------------------------------------------ */

export const SURFACE_REGIONS: Record<string, SurfaceRegion[]> = {
  'stay-detail': [
    { id: 'hero', name: 'Hero Photo', mark: 'provider', note: 'Full-bleed listing photo + pager' },
    { id: 'identity', name: 'Identity', mark: 'provider', note: 'Headline + spec line' },
    { id: 'actions', name: 'Action Chips', mark: 'provider', note: 'Message host · Directions · Share' },
    { id: 'banner', name: 'Status Banner', mark: 'ai', note: '“Rare find” — availability facts' },
    { id: 'trust', name: 'Trust Trio', mark: 'provider', note: 'Rating · Guest favorite · Reviews' },
    { id: 'host', name: 'Host', mark: 'provider', note: 'Stay with Devon · Superhost' },
    { id: 'about', name: 'About This Place', mark: 'ai', note: 'AI-summarized for this user' },
    { id: 'sleep', name: 'Where You\u2019ll Sleep', mark: 'provider', note: 'One card per bedroom' },
    { id: 'amenities', name: 'Amenities', mark: 'ai', note: 'Reorder by user intent' },
    { id: 'map', name: 'Where You\u2019ll Be', mark: 'fixed', note: 'OS Maps capability' },
    { id: 'cta', name: 'Reserve CTA', mark: 'provider', note: 'Brand pill in the dock lane' },
  ],
  'shared-results': [
    { id: 'bubble', name: 'User Bubble', mark: 'fixed', note: 'The thread is the platform\u2019s' },
    { id: 'prose', name: 'Assistant Prose', mark: 'fixed', note: 'Platform voice, provider facts' },
    { id: 'chips', name: 'Provider Chips', mark: 'fixed', note: 'Attribution — who sourced this' },
    { id: 'deck', name: 'Card Deck', mark: 'provider', note: 'Provider designs the card body' },
    { id: 'viewmore', name: 'View More', mark: 'fixed', note: 'Door to the full list' },
  ],
  'payment-auth': [
    { id: 'sheet', name: 'Pay Sheet', mark: 'fixed', note: 'Apple Pay / Link / card lanes' },
    { id: 'summary', name: 'Merchant Line', mark: 'provider', note: 'Provider name + total' },
    { id: 'faceid', name: 'Face ID Confirm', mark: 'fixed', note: 'Never voice-only' },
  ],
  'confirmation': [
    { id: 'celebration', name: 'Celebration Stage', mark: 'provider', note: 'The brand\u2019s moment · ≤ 4s' },
    { id: 'facts', name: 'Facts', mark: 'fixed', note: 'Platform typeset · develop-in' },
    { id: 'attribution', name: 'Provider Row', mark: 'fixed' },
    { id: 'post-actions', name: 'Post-actions', mark: 'provider', note: 'Message host · Modify' },
  ],
}

export const GENERIC_REGIONS: SurfaceRegion[] = [
  { id: 'header', name: 'Header', mark: 'fixed' },
  { id: 'content', name: 'Content', mark: 'provider' },
  { id: 'actions', name: 'Actions', mark: 'provider' },
]

/** What the provider controls — read-only, plain words. */
export const PROVIDER_CONTROLS = [
  'Your photos & imagery',
  'Your brand colors & type',
  'Layout & section order',
  'Your content & pricing',
]

/** AI permissions — the keys are stable ids; display labels live beside them. */
export const AI_CAN_CHANGE = ['Summarize content', 'Reorder modules', 'Emphasize relevant attributes']

export const AI_CAN_CHANGE_LABELS: Record<string, string> = {
  'Summarize content': 'Summarize your content for each guest',
  'Reorder modules': 'Reorder sections for each guest',
  'Emphasize relevant attributes': 'Highlight what matters to each guest',
}

/** What the OS always handles — read-only. */
export const SYSTEM_CONTROLS = [
  'Payment & Face ID',
  'Close & navigation',
  'Accessibility',
  'Comparisons across providers',
]

/* ------------------------------------------------------------------ */
/* Comparison facts — normalized by the OS from each lead listing       */
/* ------------------------------------------------------------------ */

export const COMPARE_FACTS: Record<
  string,
  { bedrooms: string; pool: boolean; cancellation: string }
> = {
  'ab-1': { bedrooms: '3 bedrooms', pool: false, cancellation: 'Free before May 15' },
  'vr-1': { bedrooms: '4 bedrooms', pool: true, cancellation: 'Free before May 12' },
  'ex-1': { bedrooms: 'King room', pool: true, cancellation: 'Free before May 18' },
}

/* ------------------------------------------------------------------ */
/* Portable objects                                                    */
/* ------------------------------------------------------------------ */

export const STAY_OBJECT = {
  name: 'Stay',
  fields: [
    'provider',
    'title',
    'media',
    'location',
    'rating',
    'price',
    'availability',
    'amenities',
    'cancellation',
    'providerExtensions',
  ],
  actions: ['View', 'Save', 'Compare', 'Share', 'Reserve'],
  destinations: [
    'Conversation',
    'Shared search results',
    'Map',
    'Comparison',
    'Trip',
    'Saved items',
    'Recommendations',
  ],
}

/* ------------------------------------------------------------------ */
/* Onboarding analysis script                                          */
/* ------------------------------------------------------------------ */

export const ANALYSIS_STEPS: { label: string; items?: string[] }[] = [
  { label: 'Brand system identified' },
  { label: 'Primary objects identified', items: ['Stay', 'Host', 'Reservation'] },
  {
    label: 'Capabilities identified',
    items: ['Search', 'View property', 'Save', 'Compare', 'Check availability', 'Reserve', 'Cancel'],
  },
  {
    label: 'Experience patterns identified',
    items: [
      'Image-led discovery',
      'Map + list',
      'Trust signals',
      'Host identity',
      'Rich property detail',
    ],
  },
  {
    label: 'OS integrations identified',
    items: ['Location', 'Maps', 'Identity', 'Payment', 'Notifications'],
  },
  { label: 'Provider-owned surfaces generated' },
]

export const EXAMPLE_PROMPTS = [
  'Simplify the listing card',
  'Show the price per night',
  'Make this feel more like our brand',
  'Make the photos bigger',
]

/** What's worth trying on the moment you're looking at. */
export const MOMENT_SUGGESTIONS: Record<string, string[]> = {
  'shared-results': [
    'Photo-led, price first',
    'Say bedrooms as “3b”',
    'Add Guest favorite to the card',
    'Just the photo, title and price',
  ],
  'stay-detail': [
    'Add a guest reviews section',
    'Move amenities above the about section',
    'Make this feel more like our brand',
    'Let the AI adapt the page per guest',
  ],
  'payment-auth': ['Back to the results'],
  confirmation: ['Back to the results'],
  'trip-object': ['Back to the results'],
}
