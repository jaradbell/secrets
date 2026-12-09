import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'
import type { StayCardFace } from '../components/transaction/StayCard'
import { PROVIDER_STAYS, stayFields } from '../components/transaction/staysData'
import {
  AI_CAN_CHANGE,
  DEFAULT_EDGES,
  DEFAULT_NODES,
  GENERIC_REGIONS,
  PROVIDER_CONTROLS,
  SURFACE_REGIONS,
} from './data'
import { DEFAULT_STAY_SPEC } from './sources'
import type {
  Adaptability,
  Customization,
  GraphEdge,
  GraphNode,
  Ownership,
  RegionMark,
  StayPageSpec,
  StudioNav,
  SurfaceRegion,
} from './types'

/** One element of the card: 'title', 'price', 'rating', or a payload
    field key — placed in the builder's order, at either emphasis, with
    an optional rewrite of how a payload reading prints ("3 bedrooms" →
    "3b"). The card has no reserved slots: everything is a line. */
export interface CardLine {
  key: string
  on: boolean
  size: 'lead' | 'detail'
  label?: string
}

export interface ListingCard {
  photoStyle: 'none' | 'tile' | 'hero'
  heart: boolean
  title: string
  lines: CardLine[]
  priceMode: 'total' | 'nightly'
  ratingStyle: 'stars' | 'number'
}

const LEAD_STAY = PROVIDER_STAYS.airbnb[0]

/** The shipped card, expressed as lines: title leads, the specs share
    the detail line, price and rating close the card. Extras wait, off. */
export const DEFAULT_CARD: ListingCard = {
  photoStyle: 'tile',
  heart: true,
  title: '',
  lines: [
    { key: 'title', on: true, size: 'lead' },
    ...LEAD_STAY.details.map((d): CardLine => ({ key: d.key, on: true, size: 'detail' })),
    { key: 'price', on: true, size: 'detail' },
    { key: 'rating', on: true, size: 'detail' },
    ...(LEAD_STAY.extras ?? []).map((d): CardLine => ({ key: d.key, on: false, size: 'detail' })),
  ],
  priceMode: 'total',
  ratingStyle: 'stars',
}

/** How a line currently reads on the lead listing — the label both the
    editor and the navigator print for it. */
export function cardLineReading(line: CardLine, card: ListingCard): string {
  if (line.key === 'title') return card.title || LEAD_STAY.title
  if (line.key === 'price') {
    const nightly = Math.max(1, Math.round(LEAD_STAY.price / Math.max(1, LEAD_STAY.nights)))
    return card.priceMode === 'nightly'
      ? `$${nightly.toLocaleString()} / night`
      : `$${LEAD_STAY.price.toLocaleString()} for ${LEAD_STAY.nights} nights`
  }
  if (line.key === 'rating') return `${LEAD_STAY.rating} (${LEAD_STAY.reviews})`
  const field = stayFields(LEAD_STAY).find((d) => d.key === line.key)
  return line.label || field?.value || line.key
}

/** The card's face: visible lines in order, plus presentation. Rewrites
    carry the reading they replace so other listings keep their own facts. */
export function faceFor(card: ListingCard): StayCardFace {
  const fields = stayFields(LEAD_STAY)
  return {
    photoStyle: card.photoStyle,
    heart: card.heart,
    title: card.title,
    lines: card.lines
      .filter((l) => l.on)
      .map((l) => ({
        key: l.key,
        size: l.size,
        label: l.label || undefined,
        of: fields.find((d) => d.key === l.key)?.value,
      })),
    priceMode: card.priceMode,
    ratingStyle: card.ratingStyle,
  }
}

export type StudioView = 'journey' | 'screen' | 'preview'

export interface ChatMessage {
  role: 'user' | 'assistant'
  text: string
}

/** One line in the property's changelog — what changed, when. */
export interface ChangeEntry {
  text: string
  at: string
}

export interface StudioState {
  view: StudioView
  /** Where you are in the studio — the rail's sections. */
  nav: StudioNav
  /** The conversation with the experience agent. */
  messages: ChatMessage[]
  /** The generated stay-page spec — the agent and inspector edit this. */
  staySpec: StayPageSpec
  /** Everything that changed since the property went live. */
  changes: ChangeEntry[]
  /** When the property last published, and how many changes it covered. */
  publishedAt: string | null
  publishedChangeCount: number
  nodes: Record<string, GraphNode>
  nodeOrder: string[]
  edges: GraphEdge[]
  selectedId: string | null
  /** Node currently open in the Surface Builder. */
  surfaceId: string
  /** Region governance per surface. */
  regions: Record<string, SurfaceRegion[]>
  /** `${surfaceId}:${item}` → enabled, for "AI can change". */
  aiToggles: Record<string, boolean>
  /** `${surfaceId}:${item}` → enabled, for provider controls. */
  providerToggles: Record<string, boolean>
  /** The listing card in results — content and which elements print. */
  listingCard: ListingCard
  /** Field the builder drilled into — scopes the conversation to it. */
  focus: string | null
  /** Card line selected in the navigator — the Design tab inspects it. */
  selectedLine: string | null
  /** Ownership overlay — annotates the live experience OS vs. yours. */
  layers: boolean
  onboarding: boolean
  objectsOpen: boolean
  thinking: boolean
  toast: string | null
  /** Nodes to pulse after an AI change. */
  pulseIds: string[]
  /** Bumped to replay the graph entrance animation. */
  revealKey: number
  saved: boolean
  /** Run counter — Run button jumps into Preview and restarts the flow. */
  runKey: number
  /** Bumped when the generator re-composes — surfaces re-arrive. */
  composeKey: number
}

const initialRegions: Record<string, SurfaceRegion[]> = Object.fromEntries(
  Object.entries(SURFACE_REGIONS).map(([k, v]) => [k, v.map((r) => ({ ...r }))]),
)

const defaultToggles = (items: string[], on: (item: string, i: number) => boolean) => {
  const out: Record<string, boolean> = {}
  for (const surfaceId of Object.keys(SURFACE_REGIONS)) {
    items.forEach((item, i) => {
      out[`${surfaceId}:${item}`] = on(item, i)
    })
  }
  return out
}

export const initialState: StudioState = {
  view: 'screen',
  nav: 'preview',
  messages: [
    {
      role: 'assistant',
      text: 'Home in Los Angeles, generated from airbnb.com. Describe a change and I\u2019ll re-compose the experience.',
    },
  ],
  staySpec: DEFAULT_STAY_SPEC,
  changes: [],
  publishedAt: 'May 2',
  publishedChangeCount: 0,
  nodes: Object.fromEntries(DEFAULT_NODES.map((n) => [n.id, n])),
  nodeOrder: DEFAULT_NODES.map((n) => n.id),
  edges: DEFAULT_EDGES,
  selectedId: null,
  surfaceId: 'shared-results',
  regions: initialRegions,
  aiToggles: defaultToggles(AI_CAN_CHANGE, (_item, i) => i < 4),
  providerToggles: defaultToggles(PROVIDER_CONTROLS, () => true),
  listingCard: DEFAULT_CARD,
  focus: null,
  selectedLine: null,
  layers: false,
  onboarding: false,
  objectsOpen: false,
  thinking: false,
  toast: null,
  pulseIds: [],
  revealKey: 0,
  saved: true,
  runKey: 0,
  composeKey: 0,
}

export type StudioAction =
  | { type: 'SET_VIEW'; view: StudioView }
  | { type: 'SELECT'; id: string | null }
  | { type: 'OPEN_SURFACE'; id: string }
  | { type: 'MOVE_NODE'; id: string; x: number; y: number }
  | { type: 'ADD_NODE'; node: GraphNode; edges?: GraphEdge[] }
  | { type: 'ADD_EDGE'; from: string; to: string }
  | { type: 'SET_OWNERSHIP'; id: string; ownership: Ownership }
  | { type: 'SET_CUSTOMIZATION'; id: string; customization: Customization }
  | { type: 'SET_ADAPTABILITY'; id: string; adaptability: Adaptability }
  | { type: 'SET_REGION_MARK'; surfaceId: string; regionId: string; mark: RegionMark }
  | { type: 'TOGGLE_AI'; surfaceId: string; item: string }
  | { type: 'TOGGLE_PROVIDER'; surfaceId: string; item: string }
  | { type: 'SET_NAV'; nav: StudioNav }
  | { type: 'SET_SPEC'; patch: Partial<StayPageSpec> }
  | { type: 'RECOMPOSE' }
  | { type: 'LOG_CHANGE'; text: string }
  | { type: 'PUBLISH' }
  | { type: 'SET_CARD'; patch: Partial<ListingCard> }
  | { type: 'SET_FOCUS'; key: string | null }
  | { type: 'SELECT_LINE'; key: string | null }
  | { type: 'SET_LAYERS'; on: boolean }
  | { type: 'ADD_MESSAGE'; message: ChatMessage }
  | { type: 'SET_ONBOARDING'; open: boolean }
  | { type: 'SET_OBJECTS'; open: boolean }
  | { type: 'SET_THINKING'; thinking: boolean }
  | { type: 'TOAST'; message: string | null }
  | { type: 'PULSE'; ids: string[] }
  | { type: 'REVEAL_GRAPH' }
  | { type: 'MARK_DIRTY' }
  | { type: 'SAVE' }
  | { type: 'RUN' }
  | { type: 'CLEAR_FRESH' }

function reducer(state: StudioState, action: StudioAction): StudioState {
  switch (action.type) {
    case 'SET_VIEW':
      return { ...state, view: action.view }
    case 'SELECT':
      return { ...state, selectedId: action.id }
    case 'OPEN_SURFACE':
      return { ...state, surfaceId: action.id, selectedId: action.id, view: 'screen' }
    case 'MOVE_NODE': {
      const node = state.nodes[action.id]
      if (!node) return state
      return {
        ...state,
        saved: false,
        nodes: { ...state.nodes, [action.id]: { ...node, x: action.x, y: action.y } },
      }
    }
    case 'ADD_NODE': {
      if (state.nodes[action.node.id]) return state
      return {
        ...state,
        saved: false,
        nodes: { ...state.nodes, [action.node.id]: action.node },
        nodeOrder: [...state.nodeOrder, action.node.id],
        edges: action.edges ? [...state.edges, ...action.edges] : state.edges,
      }
    }
    case 'ADD_EDGE': {
      if (
        action.from === action.to ||
        state.edges.some((e) => e.from === action.from && e.to === action.to)
      ) {
        return state
      }
      const target = state.nodes[action.to]
      const kind =
        target?.kind === 'capability' ? 'capability' : target?.kind === 'agent' ? 'agent' : 'flow'
      return {
        ...state,
        saved: false,
        edges: [
          ...state.edges,
          { id: `e-${action.from}-${action.to}-${Date.now()}`, from: action.from, to: action.to, kind },
        ],
      }
    }
    case 'SET_OWNERSHIP': {
      const node = state.nodes[action.id]
      if (!node) return state
      return {
        ...state,
        saved: false,
        nodes: {
          ...state.nodes,
          [action.id]: { ...node, ownership: action.ownership, ownershipExtra: undefined },
        },
      }
    }
    case 'SET_CUSTOMIZATION': {
      const node = state.nodes[action.id]
      if (!node) return state
      return {
        ...state,
        saved: false,
        nodes: { ...state.nodes, [action.id]: { ...node, customization: action.customization } },
      }
    }
    case 'SET_ADAPTABILITY': {
      const node = state.nodes[action.id]
      if (!node) return state
      return {
        ...state,
        saved: false,
        nodes: { ...state.nodes, [action.id]: { ...node, adaptability: action.adaptability } },
      }
    }
    case 'SET_REGION_MARK': {
      const regions = state.regions[action.surfaceId] ?? GENERIC_REGIONS.map((r) => ({ ...r }))
      return {
        ...state,
        saved: false,
        regions: {
          ...state.regions,
          [action.surfaceId]: regions.map((r) =>
            r.id === action.regionId ? { ...r, mark: action.mark } : r,
          ),
        },
      }
    }
    case 'TOGGLE_AI': {
      const key = `${action.surfaceId}:${action.item}`
      return {
        ...state,
        saved: false,
        aiToggles: { ...state.aiToggles, [key]: !state.aiToggles[key] },
      }
    }
    case 'TOGGLE_PROVIDER': {
      const key = `${action.surfaceId}:${action.item}`
      return {
        ...state,
        saved: false,
        providerToggles: { ...state.providerToggles, [key]: !state.providerToggles[key] },
      }
    }
    case 'SET_NAV':
      return { ...state, nav: action.nav }
    case 'SET_SPEC':
      return {
        ...state,
        saved: false,
        staySpec: { ...state.staySpec, ...action.patch },
      }
    case 'RECOMPOSE':
      return { ...state, composeKey: state.composeKey + 1 }
    case 'LOG_CHANGE':
      return {
        ...state,
        changes: [
          ...state.changes,
          {
            text: action.text,
            at: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
          },
        ],
      }
    case 'PUBLISH':
      return {
        ...state,
        saved: true,
        publishedAt: 'Just now',
        publishedChangeCount: state.changes.length,
        toast: 'Published — live for every guest',
      }
    case 'SET_CARD':
      return {
        ...state,
        saved: false,
        listingCard: { ...state.listingCard, ...action.patch },
      }
    case 'SET_FOCUS':
      return { ...state, focus: action.key }
    case 'SELECT_LINE': {
      // Selecting a payload line also scopes the conversation to it.
      const isField = stayFields(LEAD_STAY).some((d) => d.key === action.key)
      return { ...state, selectedLine: action.key, focus: isField ? action.key : null }
    }
    case 'SET_LAYERS':
      return { ...state, layers: action.on }
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.message] }
    case 'SET_ONBOARDING':
      return { ...state, onboarding: action.open }
    case 'SET_OBJECTS':
      return { ...state, objectsOpen: action.open }
    case 'SET_THINKING':
      return { ...state, thinking: action.thinking }
    case 'TOAST':
      return { ...state, toast: action.message }
    case 'PULSE':
      return { ...state, pulseIds: action.ids }
    case 'REVEAL_GRAPH':
      return {
        ...state,
        view: 'screen',
        nav: 'preview',
        surfaceId: 'shared-results',
        onboarding: false,
        selectedId: null,
        revealKey: state.revealKey + 1,
        messages: [
          ...state.messages,
          {
            role: 'assistant',
            text: 'Home in Los Angeles, from airbnb.com.',
          },
        ],
      }
    case 'MARK_DIRTY':
      return { ...state, saved: false }
    case 'SAVE':
      return { ...state, saved: true }
    case 'RUN':
      return {
        ...state,
        view: 'screen',
        nav: 'preview',
        surfaceId: 'shared-results',
        runKey: state.runKey + 1,
      }
    case 'CLEAR_FRESH': {
      let changed = false
      const nodes: Record<string, GraphNode> = {}
      for (const [id, n] of Object.entries(state.nodes)) {
        if (n.fresh) {
          nodes[id] = { ...n, fresh: false }
          changed = true
        } else {
          nodes[id] = n
        }
      }
      return changed ? { ...state, nodes } : state
    }
    default:
      return state
  }
}

const StudioContext = createContext<{
  state: StudioState
  dispatch: Dispatch<StudioAction>
} | null>(null)

export function StudioProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}

export function useStudio() {
  const ctx = useContext(StudioContext)
  if (!ctx) throw new Error('useStudio must be used within StudioProvider')
  return ctx
}

/** Regions for a surface, falling back to the generic structure. */
export function regionsFor(state: StudioState, surfaceId: string): SurfaceRegion[] {
  return state.regions[surfaceId] ?? GENERIC_REGIONS
}
