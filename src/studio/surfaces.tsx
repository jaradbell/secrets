/**
 * The studio's live surfaces — faithful recreations of the shipped
 * prototype anatomy (8D stays), with region wrappers layered on so the
 * builder can mark each section Fixed / AI adaptable / Provider controlled.
 * Where the prototype components are portable we use them directly
 * (StayChips, StayCardStack, StayCard).
 */
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { StayCardStack, type StayCardFace } from '../components/transaction/StayCard'
import { hostFor, STAY_TRIP } from '../components/transaction/stayBookingStore'
import {
  PROVIDER_STAYS,
  STAY_PROVIDERS,
  type Stay,
  type StayProviderId,
} from '../components/transaction/staysData'
import { GUEST_LENSES } from './generate'
import { DEFAULT_STAY_SPEC } from './sources'
import type { RegionMark, StayPageSpec, SurfaceRegion } from './types'

export const MARK_COLORS: Record<RegionMark, string> = {
  fixed: '#71717a',
  ai: '#8b5cf6',
  provider: '#e8505b',
}

export const MARK_LABELS: Record<RegionMark, string> = {
  fixed: 'OS locked',
  ai: 'AI may adapt',
  provider: 'You control',
}

/* ------------------------------------------------------------------ */
/* Region wrapper — governance overlay + selection in builder mode      */
/* ------------------------------------------------------------------ */

function Region({
  id,
  regions,
  overlay,
  selectedRegion,
  onSelectRegion,
  children,
  className = '',
}: {
  id: string
  regions?: SurfaceRegion[]
  overlay?: boolean
  selectedRegion?: string | null
  onSelectRegion?: (id: string) => void
  children: ReactNode
  className?: string
}) {
  const region = regions?.find((r) => r.id === id)
  const interactive = Boolean(onSelectRegion && region)
  const selected = selectedRegion === id
  const color = region ? MARK_COLORS[region.mark] : '#71717a'

  return (
    <div
      className={`relative ${interactive ? 'cursor-pointer' : ''} ${className}`}
      onClick={
        interactive
          ? (e) => {
              e.stopPropagation()
              onSelectRegion!(id)
            }
          : undefined
      }
    >
      {children}
      {(overlay || selected) && region && (
        <>
          <div
            className="pointer-events-none absolute inset-0 z-10 rounded-[10px]"
            style={{
              boxShadow: `inset 0 0 0 ${selected ? 2 : 1.25}px ${color}${selected ? '' : '99'}`,
              background: `${color}0a`,
            }}
          />
          <span
            className="pointer-events-none absolute left-1 top-1 z-10 rounded-[4px] px-1.5 py-[1.5px] text-[8px] font-medium text-white"
            style={{ background: color }}
          >
            {region.name} · {MARK_LABELS[region.mark]}
          </span>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* OS composer — system chrome, present on every guest surface          */
/* ------------------------------------------------------------------ */

/**
 * The composer zone belongs to the OS. It persists on the thread and on
 * fullscreen provider surfaces alike — providers never replace it.
 * A provider's primary action docks in the `action` slot above it.
 */
export function OsComposer({
  placeholder = 'Ask anything',
  action,
}: {
  placeholder?: string
  action?: ReactNode
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[40] flex flex-col gap-2 bg-gradient-to-t from-[#fcfcfc] via-[#fcfcfc]/92 to-transparent px-4 pb-4 pt-9">
      {action && <div className="pointer-events-auto">{action}</div>}
      <div
        data-own="os"
        data-own-label="OS composer"
        className="pointer-events-auto flex h-[46px] items-center gap-2.5 rounded-full border border-black/[0.08] bg-white pl-2 pr-3 shadow-[0_6px_24px_-10px_rgba(20,16,28,0.28)]"
      >
        <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-black/[0.05]">
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="#171717" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M7 2v10M2 7h10" />
          </svg>
        </span>
        <span className="flex-1 truncate text-[13.5px] text-ink-tertiary">{placeholder}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#171717" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
        </svg>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Stay detail — the 8D drill-in anatomy                                */
/* ------------------------------------------------------------------ */

const AMENITIES = ['Fast wifi', 'Free parking', 'Pool', 'Full kitchen', 'Washer']

const AMENITY_ICONS: Record<string, ReactNode> = {
  'Fast wifi': (
    <>
      <path d="M4.5 12a11 11 0 0 1 15 0" />
      <path d="M8 15.2a6.2 6.2 0 0 1 8 0" />
      <path d="M12 18.6h.01" strokeWidth="3" />
    </>
  ),
  'Free parking': (
    <>
      <path d="M4 11.5 5.6 6.8A2 2 0 0 1 7.5 5.5h9a2 2 0 0 1 1.9 1.3L20 11.5" />
      <path d="M4 11.5h16v5.5H4zM5.5 17v1.8M18.5 17v1.8" />
    </>
  ),
  Pool: (
    <>
      <path d="M3 14c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 3-1.3 4.5 0 3 1.3 4.5 0" />
      <path d="M3 18.2c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 3-1.3 4.5 0 3 1.3 4.5 0" />
      <path d="M14.5 11V5.8a1.8 1.8 0 0 1 3.6 0" />
    </>
  ),
  'Full kitchen': (
    <>
      <path d="M7.5 3v18M7.5 10.5a3 3 0 0 0 3-3V3M7.5 10.5a3 3 0 0 1-3-3V3" />
      <path d="M16.5 3v18M16.5 12c-2.2-1.4-2.6-6.6 0-9" />
    </>
  ),
  Washer: (
    <>
      <rect x="4.5" y="3.5" width="15" height="17" rx="2" />
      <circle cx="12" cy="13" r="4.2" />
    </>
  ),
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <p className="mt-5 text-[15px] font-bold tracking-[-0.01em] text-ink">{children}</p>
  )
}

/** Guest quotes the generator pulled from the source's reviews feed. */
const REVIEW_QUOTES = [
  { name: 'Maya', when: 'March 2026', text: 'The deck at sunset is worth the trip alone. We cooked every night just to stay in.' },
  { name: 'Tom', when: 'February 2026', text: 'Spotless, quiet, and a real kitchen. The Griffith trail from the door was the highlight.' },
]

export function StayDetailSurface({
  stay = PROVIDER_STAYS.airbnb[0],
  providerId = 'airbnb',
  regions,
  overlay = false,
  selectedRegion,
  onSelectRegion,
  spec = DEFAULT_STAY_SPEC,
  onReserve,
  onBack,
}: {
  stay?: Stay
  providerId?: StayProviderId
  regions?: SurfaceRegion[]
  overlay?: boolean
  selectedRegion?: string | null
  onSelectRegion?: (id: string) => void
  /** The generated page spec — section order, brand level, hero, assistant. */
  spec?: StayPageSpec
  onReserve?: () => void
  onBack?: () => void
}) {
  const provider = STAY_PROVIDERS.find((p) => p.id === providerId)!
  const host = hostFor(stay.id)
  const nightly = Math.round(stay.price / stay.nights)
  const regionProps = { regions, overlay, selectedRegion, onSelectRegion }
  const aboutIsAi = regions?.find((r) => r.id === 'about')?.mark === 'ai'
  const heroEmphasis = spec.hero === 'tall'
  const brandLevel = spec.brand
  const assistantChip = spec.assistant
  const amenitiesAdaptive = spec.aiReorder
  const lens = GUEST_LENSES[spec.guest] ?? GUEST_LENSES.couple
  const amenityList = amenitiesAdaptive ? lens.amenities : AMENITIES
  const roomPhotos = PROVIDER_STAYS[providerId]
    .map((s) => s.photo)
    .filter((p) => p !== stay.photo)

  /* Every section the generator can place, keyed by spec id. The sheet
     renders these in the spec's order — reorder, drop, or add sections
     and the page recomposes. */
  const sheetSections: Record<string, ReactNode> = {
    identity: (
      <Region id="identity" {...regionProps}>
        <div className="flex flex-col gap-0.5 pr-10">
          <p className="text-[20px] leading-[1.2] font-bold tracking-[-0.02em] text-ink">
            {stay.title}
          </p>
          <p className="mt-0.5 text-[12px] text-ink-tertiary">
            {stay.specs.replace(/ • /g, ' \u00B7 ')} · {stay.area}
          </p>
        </div>
      </Region>
    ),
    actions: (
      <Region id="actions" {...regionProps} className="mt-4">
        <div className="flex items-center gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {assistantChip && (
            <span
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-medium text-white"
              style={{ background: provider.brandColor }}
            >
              <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
                <path d="M8 1.5c.3 2.9 2.6 5.2 5.5 5.5-2.9.3-5.2 2.6-5.5 5.5C7.7 9.6 5.4 7.3 2.5 7 5.4 6.7 7.7 4.4 8 1.5Z" />
              </svg>
              Ask Airbnb
            </span>
          )}
          {['Message host', 'Directions', 'Share'].map((label) => (
            <span
              key={label}
              className="flex h-9 shrink-0 items-center rounded-full px-3.5 text-[12.5px] font-medium transition-colors"
              style={
                brandLevel >= 2
                  ? { background: `${provider.brandColor}14`, color: provider.brandColor }
                  : { background: 'rgba(0,0,0,0.04)', color: '#171717' }
              }
            >
              {label}
            </span>
          ))}
        </div>
      </Region>
    ),
    banner: (
      <Region id="banner" {...regionProps} className="-mx-5 mt-3.5">
        <div
          className="px-5 py-2.5 transition-colors"
          style={{ background: brandLevel >= 2 ? `${provider.brandColor}0f` : 'rgba(0,0,0,0.04)' }}
        >
          <p
            className="text-[14.5px] font-bold tracking-[-0.01em]"
            style={{ color: brandLevel >= 2 ? provider.brandColor : '#171717' }}
          >
            Rare find &mdash; this place is usually booked
          </p>
          <p className="mt-0.5 text-[12.5px] text-ink-tertiary">
            ${nightly.toLocaleString()} / night &middot; free cancellation before May 15
          </p>
        </div>
      </Region>
    ),
    trust: (
      <Region id="trust" {...regionProps} className="mt-4">
        <div className="grid grid-cols-3 divide-x divide-black/[0.08] rounded-[18px] border border-black/[0.08] py-3">
          <div className="flex flex-col items-center justify-center gap-1">
            <p className="text-[16px] leading-none font-bold text-ink">{stay.rating}</p>
            <span className="flex items-center gap-[2px]" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <img
                  key={i}
                  src={i < Math.round(stay.rating) ? '/stays/star-fill.svg' : '/stays/star-dim.svg'}
                  alt=""
                  draggable={false}
                  className="size-[8px]"
                />
              ))}
            </span>
          </div>
          <div className="flex items-center justify-center">
            <p className="w-[52px] text-center text-[11px] leading-[1.2] font-semibold text-ink">
              Guest favorite
            </p>
          </div>
          <div className="flex flex-col items-center justify-center gap-1">
            <p className="text-[16px] leading-none font-bold text-ink">{stay.reviews}</p>
            <p className="text-[10.5px] leading-none text-ink-tertiary">Reviews</p>
          </div>
        </div>
      </Region>
    ),
    host: (
      <Region id="host" {...regionProps} className="mt-4">
        <div className="flex items-center gap-3 border-b border-black/[0.06] pb-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-white">
            {host.name[0]}
          </span>
          <div className="flex flex-col gap-px">
            <p className="text-[13px] font-semibold text-ink">Stay with {host.name}</p>
            <p className="text-[11.5px] text-ink-tertiary">
              Superhost &middot; {host.years} years hosting
            </p>
          </div>
        </div>
      </Region>
    ),
    about: (
      <Region id="about" {...regionProps}>
        <div>
          <div className="mt-5 flex items-center gap-2">
            <p className="text-[15px] font-bold tracking-[-0.01em] text-ink">About this place</p>
            {aboutIsAi && (
              <span className="flex items-center gap-1 rounded-full bg-violet-50 px-1.5 py-[2px] text-[8.5px] font-semibold text-violet-600">
                <span className="size-[5px] rounded-full bg-gradient-to-br from-violet-400 to-indigo-500" />
                AI-composed for your trip
              </span>
            )}
          </div>
          <p className="mt-2 text-[13.5px] leading-[21px] text-ink">
            <span className="font-bold">{stay.aboutLead}</span> &mdash; {stay.aboutRest}
          </p>
        </div>
      </Region>
    ),
    sleep: (
      <Region id="sleep" {...regionProps}>
        <div>
          <SectionTitle>Where you&rsquo;ll sleep</SectionTitle>
          <div className="mt-2.5 flex gap-2.5 overflow-hidden">
            {[0, 1].map((i) => (
              <div key={i} className="flex w-[152px] shrink-0 flex-col">
                <img
                  src={roomPhotos[i % roomPhotos.length]}
                  alt=""
                  draggable={false}
                  className="h-[110px] w-full rounded-[16px] object-cover"
                />
                <p className="mt-2 text-[12.5px] leading-none font-semibold text-ink">
                  Bedroom {i + 1}
                </p>
                <p className="mt-1 text-[11.5px] leading-none text-ink-tertiary">
                  {i === 0 ? '1 queen bed' : '1 double bed'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Region>
    ),
    amenities: (
      <Region id="amenities" {...regionProps}>
        <div>
          <div className="mt-5 flex items-center gap-2">
            <p className="text-[15px] font-bold tracking-[-0.01em] text-ink">
              What this place offers
            </p>
            {amenitiesAdaptive && (
              <motion.span
                key={spec.guest}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-full bg-violet-50 px-1.5 py-[2px] text-[8.5px] font-semibold text-violet-600"
              >
                ↑ Composed for the {lens.label.toLowerCase()}
              </motion.span>
            )}
          </div>
          <div className="mt-1 flex flex-col" key={amenitiesAdaptive ? spec.guest : 'source'}>
            {amenityList.map((label, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                className={`flex items-center gap-3.5 py-3 ${i > 0 ? 'border-t border-black/[0.05]' : ''}`}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#171717" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                  {AMENITY_ICONS[label]}
                </svg>
                <span className="text-[13px] text-ink">{label}</span>
              </motion.div>
            ))}
          </div>
          <span className="mt-1 flex h-10 w-full items-center justify-center rounded-full bg-black/[0.04] text-[13px] font-medium text-ink">
            Show all 17 amenities
          </span>
        </div>
      </Region>
    ),
    map: (
      <Region id="map" {...regionProps}>
        <div>
          <SectionTitle>Where you&rsquo;ll be</SectionTitle>
          <p className="mt-1 text-[12px] text-ink-tertiary">{stay.area}, Los Angeles</p>
          <div className="relative mt-2.5 h-[150px] overflow-hidden rounded-[18px] border border-black/[0.06]">
            <img
              src="/map/la.png"
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full scale-[1.6] object-cover"
            />
            <span
              aria-hidden
              className="absolute top-1/2 left-1/2 size-[90px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background: `${provider.brandColor}26`,
                border: `1px solid ${provider.brandColor}55`,
              }}
            />
            <span
              className="absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.28)]"
              style={{ background: provider.brandColor }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m4 11 8-7 8 7M6.5 9.3V20h11V9.3" />
              </svg>
            </span>
            <span className="absolute bottom-2 right-2 rounded-[5px] bg-white/90 px-1.5 py-[2px] text-[8px] font-medium text-ink-tertiary">
              OS Maps
            </span>
          </div>
        </div>
      </Region>
    ),
    reviews: (
      <Region id="reviews" {...regionProps}>
        <div>
          <div className="mt-5 flex items-center gap-2">
            <p className="text-[15px] font-bold tracking-[-0.01em] text-ink">What guests say</p>
            <span className="flex items-center gap-1 rounded-full bg-violet-50 px-1.5 py-[2px] text-[8.5px] font-semibold text-violet-600">
              <span className="size-[5px] rounded-full bg-gradient-to-br from-violet-400 to-indigo-500" />
              From {stay.reviews} reviews
            </span>
          </div>
          <div className="mt-2.5 flex flex-col gap-2">
            {REVIEW_QUOTES.map((q) => (
              <div key={q.name} className="rounded-[16px] border border-black/[0.07] p-3.5">
                <p className="text-[13px] leading-[1.55] text-ink">&ldquo;{q.text}&rdquo;</p>
                <p className="mt-2 text-[11px] text-ink-tertiary">
                  <span className="font-semibold text-ink-secondary">{q.name}</span> · {q.when}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Region>
    ),
    policies: (
      <Region id="policies" {...regionProps}>
        <div>
          <SectionTitle>Things to know</SectionTitle>
          <div className="mt-1.5 flex flex-col">
            {[
              ['Check-in', `${STAY_TRIP.checkInDay} · after ${STAY_TRIP.checkInTime}`],
              ['Checkout', `${STAY_TRIP.checkOutDay} · by ${STAY_TRIP.checkOutTime}`],
              ['Cancellation', 'Free before May 15'],
              ['House rules', 'No parties · No smoking'],
            ].map(([k, v], i) => (
              <div
                key={k}
                className={`flex items-baseline justify-between gap-3 py-2.5 ${i > 0 ? 'border-t border-black/[0.05]' : ''}`}
              >
                <span className="text-[12.5px] text-ink-tertiary">{k}</span>
                <span className="text-[13px] font-medium text-ink">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </Region>
    ),
  }

  return (
    <div
      data-own="you"
      data-own-label="Your surface — end to end"
      data-own-pos="in"
      className="relative flex h-full flex-col overflow-hidden bg-[#fcfcfc]"
    >
      <div className="min-h-0 flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
        {/* Hero — full-bleed listing photo. */}
        <Region id="hero" {...regionProps}>
          <div
            className="relative w-full overflow-hidden transition-all duration-500"
            style={{ height: heroEmphasis ? 268 : 218 }}
          >
            <img src={stay.photo} alt="" draggable={false} className="h-full w-full object-cover" />
            {onBack && (
              <button
                type="button"
                aria-label="Close stay details"
                onClick={(e) => {
                  e.stopPropagation()
                  onBack()
                }}
                className="absolute left-3.5 top-3.5 flex size-9 items-center justify-center rounded-full bg-white/85 shadow-[0_2px_12px_rgba(0,0,0,0.16)] backdrop-blur-[6px] transition-transform active:scale-90"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 3 13 13M13 3 3 13" stroke="#171717" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            )}
            <span className="absolute right-3.5 top-3.5 flex size-9 items-center justify-center rounded-full bg-white/85 shadow-[0_2px_12px_rgba(0,0,0,0.16)] backdrop-blur-[6px]">
              <img src="/stays/heart.svg" alt="Save" draggable={false} className="w-[17px]" />
            </span>
            <span className="absolute bottom-[72px] right-4 flex items-center rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-[6px]">
              1 / 17
            </span>
          </div>
        </Region>

        {/* The sheet — rounded over the photo. Sections render in the
            generated spec's order; the agent re-composes this list. */}
        <div className="relative z-[1] -mt-[56px] rounded-t-[28px] bg-white px-5 pb-36 pt-5 shadow-[0_-18px_50px_-20px_rgba(20,16,28,0.35)]">
          {spec.sections
            .filter((s) => s.on)
            .map((s) =>
              sheetSections[s.id] ? (
                <motion.div
                  key={s.id}
                  layout="position"
                  transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
                >
                  {sheetSections[s.id]}
                </motion.div>
              ) : null,
            )}
        </div>
      </div>

      {/* The bottom dock — the OS composer persists on your surface.
          Your Reserve action docks above it, never in its place. */}
      <OsComposer
        placeholder="Ask about this stay"
        action={
          <Region id="cta" {...regionProps}>
            <button
              type="button"
              data-own="you"
              data-own-label="Your action — above the composer"
              onClick={
                onReserve
                  ? (e) => {
                      e.stopPropagation()
                      onReserve()
                    }
                  : undefined
              }
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full px-4 text-white shadow-[0_10px_28px_-10px_rgba(0,0,0,0.4)] transition-[background-color,transform] active:scale-[0.98]"
              style={{ background: brandLevel === 0 ? '#171717' : provider.brandColor }}
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white">
                <img
                  src={provider.icon}
                  alt=""
                  draggable={false}
                  className={`${provider.iconClass} scale-[0.7] object-contain`}
                />
              </span>
              <span className="text-[13.5px] font-semibold">
                Reserve now · ${stay.price.toLocaleString()} total
              </span>
            </button>
          </Region>
        }
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Shared results — the real 8D assistant turn                          */
/* ------------------------------------------------------------------ */

export function SharedTurnSurface({
  onOpen,
  regions,
  overlay = false,
  selectedRegion,
  onSelectRegion,
  interactive = true,
  face,
}: {
  onOpen?: (stay: Stay) => void
  regions?: SurfaceRegion[]
  overlay?: boolean
  selectedRegion?: string | null
  onSelectRegion?: (id: string) => void
  interactive?: boolean
  /** The builder's card — content and elements. */
  face?: StayCardFace
}) {
  const provider = STAY_PROVIDERS.find((p) => p.id === 'airbnb')!
  const stays = PROVIDER_STAYS.airbnb
  const lead = stays[0]
  const title = face?.title?.trim() || lead.title
  const perNight = face?.priceMode === 'nightly'
  const nightly = Math.max(1, Math.round(lead.price / Math.max(1, lead.nights)))
  const regionProps = { regions, overlay, selectedRegion, onSelectRegion }

  const arrive = {
    initial: { opacity: 0, y: 14, filter: 'blur(10px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.55, ease: [0.32, 0.72, 0, 1] as const },
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#fcfcfc] px-4 pb-6 pt-5" style={{ scrollbarWidth: 'none' }}>
      {/* User turn. */}
      <motion.div {...arrive}>
      <Region id="bubble" {...regionProps}>
        <div className="flex flex-col items-end">
          <div data-own="os" data-own-label="OS" className="max-w-[80%] rounded-[18px] rounded-br-[6px] bg-ink px-4 py-2.5 text-[13px] leading-snug text-white">
            Find a place to stay in Los Angeles for the long weekend
          </div>
          <p className="mt-1.5 pr-1 text-[11px] text-ink-tertiary">just now</p>
        </div>
      </Region>
      </motion.div>

      {/* Assistant turn. */}
      <div className="mt-2.5 flex flex-col gap-3.5">
        <motion.div {...arrive} transition={{ ...arrive.transition, delay: 0.12 }}>
        <Region id="prose" {...regionProps}>
          <p data-own="os" data-own-label="OS voice · your facts" className="text-[14px] leading-relaxed text-ink">
            <span className="font-semibold">{title}</span> is the best fit &mdash;{' '}
            {lead.specs.toLowerCase()}, rated {lead.rating} by {lead.reviews} guests,{' '}
            {perNight
              ? `$${nightly.toLocaleString()} a night`
              : `$${lead.price.toLocaleString()} for ${lead.nights} nights`}
            . Tap a card for the details,
            or see more places?
          </p>
        </Region>
        </motion.div>

        <motion.div {...arrive} transition={{ ...arrive.transition, delay: 0.22 }}>
        <Region id="chips" {...regionProps}>
          {/* Attribution — your brand, sourced into the OS thread. */}
          <span data-own="os" data-own-label="OS attribution" className="flex h-9 w-fit items-center gap-2 rounded-full border border-black/[0.08] bg-white pl-2 pr-3.5 shadow-[0_1px_4px_rgba(0,0,0,0.05)]">
            <span className="flex size-6 items-center justify-center rounded-full bg-white">
              <img src={provider.icon} alt="" draggable={false} className={provider.iconClass} />
            </span>
            <span className="text-[12.5px] font-medium text-ink">Airbnb</span>
          </span>
        </Region>
        </motion.div>

        <motion.div {...arrive} transition={{ ...arrive.transition, delay: 0.34 }}>
        <Region id="deck" {...regionProps} className="mt-1">
          <div data-own="you" data-own-label="Your card" className={interactive ? '' : 'pointer-events-none'}>
            <StayCardStack live stays={stays} face={face} onSelect={onOpen ? (s) => onOpen(s) : undefined} />
          </div>
        </Region>
        </motion.div>

        <motion.div {...arrive} transition={{ ...arrive.transition, delay: 0.46 }}>
        <Region id="viewmore" {...regionProps}>
          <span data-own="os" data-own-label="OS" className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-black/[0.05] px-4 py-2.5 text-[12px] font-medium text-ink">
            View More
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#9a9a9a" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="m9 5 7 7-7 7" />
            </svg>
          </span>
        </Region>
        </motion.div>
      </div>
    </div>
  )
}
