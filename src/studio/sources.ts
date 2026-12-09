/**
 * The ingested source — what the studio knows about this provider.
 * Everything generated in the studio binds to these fields: the schema
 * crawled from airbnb.com, the brand tokens extracted from it, and the
 * capabilities the OS matched against its own.
 */
import { PROVIDER_STAYS } from '../components/transaction/staysData'
import type { SectionDef, StayPageSpec } from './types'

const LEAD = PROVIDER_STAYS.airbnb[0]

/* ------------------------------------------------------------------ */
/* Connected sources                                                   */
/* ------------------------------------------------------------------ */

export interface ConnectedSource {
  id: string
  name: string
  kind: 'website' | 'api' | 'brand'
  detail: string
  status: 'synced' | 'syncing'
  lastSync: string
  count: string
}

export const CONNECTED_SOURCES: ConnectedSource[] = [
  {
    id: 'site',
    name: 'airbnb.com',
    kind: 'website',
    detail: 'Crawled — product, listings, and experience patterns',
    status: 'synced',
    lastSync: '2h ago',
    count: '4 listings · 11 patterns',
  },
  {
    id: 'api',
    name: 'Listings API',
    kind: 'api',
    detail: 'api.airbnb.com/v2 — live availability, pricing, reviews',
    status: 'synced',
    lastSync: '4m ago',
    count: '14 fields · 6 endpoints',
  },
  {
    id: 'brand',
    name: 'Brand system',
    kind: 'brand',
    detail: 'Extracted from airbnb.com — color, type, radius, voice',
    status: 'synced',
    lastSync: '2h ago',
    count: '9 tokens',
  },
]

/* ------------------------------------------------------------------ */
/* The Stay entity — the schema the generator binds to                  */
/* ------------------------------------------------------------------ */

export interface SourceField {
  key: string
  type: string
  example: string
  usedOn: string[]
}

export const STAY_SCHEMA: SourceField[] = [
  { key: 'title', type: 'string', example: LEAD.title, usedOn: ['Card', 'Stay page', 'Keepsake'] },
  { key: 'photos[]', type: 'image', example: '17 photos', usedOn: ['Card', 'Stay page'] },
  { key: 'location', type: 'place', example: `${LEAD.area}, Los Angeles`, usedOn: ['Stay page', 'Map'] },
  { key: 'bedrooms', type: 'number', example: '3 bedrooms', usedOn: ['Card', 'Stay page'] },
  { key: 'beds', type: 'number', example: '3 beds', usedOn: ['Card', 'Stay page'] },
  { key: 'bathrooms', type: 'number', example: '2.5 bathrooms', usedOn: ['Card', 'Stay page'] },
  { key: 'price', type: 'money', example: `$${LEAD.price.toLocaleString()} / ${LEAD.nights} nights`, usedOn: ['Card', 'Stay page', 'Payment'] },
  { key: 'rating', type: 'number', example: `${LEAD.rating}`, usedOn: ['Card', 'Stay page'] },
  { key: 'reviews[]', type: 'list', example: `${LEAD.reviews} reviews`, usedOn: ['Stay page'] },
  { key: 'host', type: 'entity', example: 'Devon · Superhost', usedOn: ['Stay page'] },
  { key: 'amenities[]', type: 'list', example: 'Fast wifi, parking, pool…', usedOn: ['Stay page'] },
  { key: 'about', type: 'text', example: `“${LEAD.aboutLead}…”`, usedOn: ['Stay page'] },
  { key: 'cancellation', type: 'policy', example: 'Free before May 15', usedOn: ['Card', 'Stay page'] },
  { key: 'availability', type: 'calendar', example: 'May 22 – 26 open', usedOn: ['Stay page', 'Payment'] },
]

/* ------------------------------------------------------------------ */
/* Brand tokens — extracted, not configured                             */
/* ------------------------------------------------------------------ */

export const BRAND_TOKENS = {
  colors: [
    { name: 'brand', value: '#FF385C' },
    { name: 'brand-deep', value: '#BD1E59' },
    { name: 'brand-soft', value: '#FF7A97' },
    { name: 'ink', value: '#171717' },
  ],
  type: 'Airbnb Cereal — bold headlines, quiet captions',
  radius: 'Soft — 16 to 28px',
  voice: 'Warm, host-first, plain words',
}

/* ------------------------------------------------------------------ */
/* Section library — everything the generator can place on the page     */
/* ------------------------------------------------------------------ */

export const SECTION_LIBRARY: SectionDef[] = [
  { id: 'identity', name: 'Identity', binding: 'title · bedrooms · location', mark: 'provider', note: 'Headline and spec line' },
  { id: 'actions', name: 'Actions', binding: 'host · location', mark: 'provider', note: 'Message host · Directions · Share' },
  { id: 'banner', name: 'Status banner', binding: 'availability · price', mark: 'ai', note: '“Rare find” — availability facts' },
  { id: 'trust', name: 'Trust', binding: 'rating · reviews[]', mark: 'provider', note: 'Rating · Guest favorite · Reviews' },
  { id: 'host', name: 'Host', binding: 'host', mark: 'provider', note: 'Stay with Devon · Superhost' },
  { id: 'about', name: 'About', binding: 'about', mark: 'ai', note: 'AI-composed per guest' },
  { id: 'sleep', name: 'Sleeping', binding: 'photos[] · bedrooms', mark: 'provider', note: 'One card per bedroom' },
  { id: 'amenities', name: 'Amenities', binding: 'amenities[]', mark: 'ai', note: 'AI may reorder per guest' },
  { id: 'map', name: 'Map', binding: 'location → OS Maps', mark: 'fixed', note: 'The OS Maps capability' },
  { id: 'reviews', name: 'Guest reviews', binding: 'reviews[] · rating', mark: 'ai', note: 'Pulled from 165 reviews' },
  { id: 'policies', name: 'Things to know', binding: 'cancellation · availability', mark: 'provider', note: 'Check-in, checkout, cancellation' },
]

export function sectionDef(id: string): SectionDef | undefined {
  return SECTION_LIBRARY.find((s) => s.id === id)
}

/** What the generator placed by default — reviews and policies stay in
    the library until asked for. */
export const DEFAULT_STAY_SPEC: StayPageSpec = {
  hero: 'standard',
  brand: 1,
  assistant: false,
  aiReorder: false,
  guest: 'couple',
  sections: [
    { id: 'identity', on: true },
    { id: 'actions', on: true },
    { id: 'banner', on: true },
    { id: 'trust', on: true },
    { id: 'host', on: true },
    { id: 'about', on: true },
    { id: 'sleep', on: true },
    { id: 'amenities', on: true },
    { id: 'map', on: true },
  ],
}

/* ------------------------------------------------------------------ */
/* The account — who's signed in, which workspace                       */
/* ------------------------------------------------------------------ */

export const ACCOUNT = {
  name: 'Jarad Bell',
  email: 'jarad@airbnb.com',
  initials: 'JB',
  role: 'Owner',
  workspace: 'Airbnb',
  plan: 'Provider · Live',
}
