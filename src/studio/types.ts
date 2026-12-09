/**
 * Provider Experience Studio — shared types.
 *
 * The studio models one idea: the AI is the OS, providers own properties
 * within it. Everything here hangs off that — nodes in the experience graph
 * carry an ownership type (who owns the moment) and a customization level
 * (how much of the moment the provider authored).
 */

export type Ownership = 'SYSTEM' | 'SHARED' | 'PROVIDER' | 'AGENT'

export type Customization = 'GENERATED' | 'THEMED' | 'COMPOSED' | 'CUSTOM' | 'FIXED'

export type Adaptability = 'Low' | 'Medium' | 'High'

export type NodeKind =
  | 'intent'
  | 'surface'
  | 'agent'
  | 'capability'
  | 'transaction'
  | 'object'

/** Which mini preview the node card renders. */
export type PreviewKind =
  | 'intent'
  | 'shared-results'
  | 'source'
  | 'stay-detail'
  | 'payment'
  | 'confirmation'
  | 'trip-object'
  | 'agent'
  | 'capability'
  | 'compact-result'
  | 'watch'
  | 'generic'

export interface GraphNode {
  id: string
  name: string
  kind: NodeKind
  ownership: Ownership
  /** Optional co-ownership suffix, e.g. "+ SYSTEM" on the confirmation. */
  ownershipExtra?: string
  customization?: Customization
  adaptability: Adaptability
  capabilities?: string[]
  /** Provider pack id when a provider owns or brands this node. */
  provider?: string
  preview: PreviewKind
  x: number
  y: number
  /** True while a node is animating in from an AI prompt or onboarding. */
  fresh?: boolean
}

export type EdgeKind = 'flow' | 'capability' | 'agent'

export interface GraphEdge {
  id: string
  from: string
  to: string
  kind: EdgeKind
}

/** How a region inside a surface is governed. */
export type RegionMark = 'fixed' | 'ai' | 'provider'

export interface SurfaceRegion {
  id: string
  name: string
  mark: RegionMark
  /** One-line description shown in the builder. */
  note?: string
}

/* ------------------------------------------------------------------ */
/* Generative spec — surfaces are specs over sources, not fixed UI      */
/* ------------------------------------------------------------------ */

/** One section the generator can place on a surface — its name, what
    source fields it binds, and who governs it. */
export interface SectionDef {
  id: string
  name: string
  /** Where the content comes from — source fields or an OS capability. */
  binding: string
  mark: RegionMark
  /** Short line for the inspector. */
  note?: string
}

/** One placed section in a generated surface spec. */
export interface StaySection {
  id: string
  on: boolean
}

/** The guest the AI is composing for right now. */
export type GuestLens = 'couple' | 'family' | 'work'

/** The generated stay-page spec — the agent and the inspector both edit
    this; the surface renders from it. */
export interface StayPageSpec {
  hero: 'standard' | 'tall'
  brand: 0 | 1 | 2
  assistant: boolean
  /** AI may reorder sections/amenities per guest. */
  aiReorder: boolean
  /** Which guest the adaptive pieces compose for. */
  guest: GuestLens
  /** Ordered sheet sections between the hero and the Reserve CTA. */
  sections: StaySection[]
}

/** Where you are in the studio. */
export type StudioNav = 'home' | 'sources' | 'surfaces' | 'preview' | 'publish'

export interface ProviderPack {
  id: string
  name: string
  domain: string
  color: string
  /** Soft tint used on provider-owned chrome. */
  tint: string
  logo?: string
  /** Fallback lettermark when there is no SVG. */
  letter?: string
  badge: string
  status: 'live' | 'draft' | 'available'
  objects: string[]
  surfaces: number
  agents: number
}
