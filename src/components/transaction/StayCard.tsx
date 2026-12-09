/**
 * Stay card (Figma node 2377:73083) and its conversation stack.
 *
 * The card is the list-result object for rentals and hotels: the listing
 * photo as an 80px rounded tile, the marketplace-grammar headline ("Home
 * in Los Angeles"), the spec line (bedrooms • beds • bathrooms), and a
 * footer split between the trip total ("$3,400 for 4 nights") and the
 * star rating with its review count. A save-heart floats top right.
 *
 * StayCardStack reuses FlightTicketStack's deck grammar (rear cards settle
 * downward, soft-focused; flick to page, tap to select) so stays read as
 * the same suggested-object class — only the card body changes.
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useRef, useState, type ReactNode } from 'react'
import { stayFields, type Stay } from './staysData'

/** Fixed card height — the deck positions rear cards absolutely, so the
    card's anatomy is set (not content-grown): 80px photo + 13px padding. */
export const STAY_H = 106

/** Five 11px stars — the design fills to the floor of the rating and dims
    the rest (the dim glyph is the fill at 27% opacity, per Figma). */
function Stars({ rating }: { rating: number }) {
  const filled = Math.floor(rating)
  return (
    <span className="flex items-center gap-px">
      {Array.from({ length: 5 }, (_, i) => (
        <img
          key={i}
          src={i < filled ? '/stays/star-fill.svg' : '/stays/star-dim.svg'}
          alt=""
          draggable={false}
          className="size-[11px]"
        />
      ))}
    </span>
  )
}

/** The provider's card composition — not slots, an ordered stack. Every
    element (title, price, rating, any payload field) is a line placed
    anywhere in the card at either emphasis. No face keeps the shipped
    card unchanged. */
export type CardPhoto = 'none' | 'tile' | 'hero'
export type CardLineSize = 'lead' | 'detail'

/** One placed element. `key` is 'title', 'price', 'rating', or a payload
    field key. `label` rewrites a payload reading only where it still
    reads `of`, so other listings keep their own facts. */
export interface FaceLine {
  key: string
  size: CardLineSize
  label?: string
  of?: string
}

export interface StayCardFace {
  /** No photo · 80px tile · full-width hero. */
  photoStyle?: CardPhoto
  heart?: boolean
  /** Replaces the listing headline. Empty keeps the listing title. */
  title?: string
  /** The card, top to bottom. Undefined keeps the shipped anatomy. */
  lines?: FaceLine[]
  /** Stay total, or the nightly rate derived from it. */
  priceMode?: 'total' | 'nightly'
  /** Stars beside the number, or the number alone. */
  ratingStyle?: 'stars' | 'number'
}

/** Visual rows: each lead line stands alone; consecutive detail lines
    share a row — payload text joins with middots, price/rating pair up
    into the footer treatment. */
type FaceRow =
  | { kind: 'lead'; line: FaceLine }
  | { kind: 'details'; lines: FaceLine[] }
  | { kind: 'meta'; lines: FaceLine[] }

function groupLines(lines: FaceLine[]): FaceRow[] {
  const rows: FaceRow[] = []
  for (const line of lines) {
    if (line.size === 'lead') {
      rows.push({ kind: 'lead', line })
      continue
    }
    const kind = line.key === 'price' || line.key === 'rating' ? 'meta' : 'details'
    const last = rows[rows.length - 1]
    if (last && last.kind === kind) last.lines.push(line)
    else rows.push({ kind, lines: [line] } as FaceRow)
  }
  return rows
}

/** The card's height follows its content — there is no fixed anatomy.
    The default face lands exactly on the shipped 106px card. */
export function stayCardHeight(face?: StayCardFace): number {
  const photo = face?.photoStyle ?? 'tile'
  let textH: number
  if (face?.lines) {
    const rows = groupLines(face.lines)
    textH =
      rows.reduce(
        (h, r) =>
          h +
          (r.kind === 'lead' ? (r.line.key === 'price' ? 22 : 19) : r.kind === 'meta' ? 20 : 18),
        0,
      ) +
      Math.max(0, rows.length - 1) * 3
    textH = Math.max(textH, 18)
  } else {
    textH = 18 + 20 + 22
  }
  if (photo === 'hero') return 128 + Math.max(textH, 40) + 26
  if (photo === 'tile') return Math.max(80, textH) + 26
  return Math.max(textH + 34, 70)
}

const CARD_EASE = [0.32, 0.72, 0, 1] as const

/** Mounts and dismisses a card element. Without `live`, it renders plainly
    so the product card stays exactly as designed. */
function CardSlot({
  live,
  on,
  className,
  children,
}: {
  live?: boolean
  on: boolean
  className?: string
  children: ReactNode
}) {
  if (!live) return on ? <div className={className}>{children}</div> : null
  return (
    <AnimatePresence initial={false}>
      {on && (
        <motion.div
          className={className}
          initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -6, filter: 'blur(8px)' }}
          transition={{ duration: 0.42, ease: CARD_EASE }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function StayCard({
  stay,
  muted = false,
  flat = false,
  face,
  live = false,
}: {
  stay: Stay
  /** Rear-of-deck treatment: the shell stays, the printing fades. */
  muted?: boolean
  /** List-row treatment: the card shell drops — same anatomy printed
      straight on the canvas, rows split by hairlines. */
  flat?: boolean
  /** Provider control over the card's content and elements. */
  face?: StayCardFace
  /** Elements arrive and leave when the builder changes the card. */
  live?: boolean
}) {
  const photoStyle: 'none' | 'tile' | 'hero' = flat ? 'tile' : (face?.photoStyle ?? 'tile')
  const showHeart = face?.heart !== false
  const title = face?.title?.trim() || stay.title
  const fields = stayFields(stay)
  // Each card resolves the face's keys against its own payload; a rewrite
  // (`label`) applies only where the reading it rewrote (`of`) holds.
  const lineValue = (l: FaceLine): string | undefined => {
    if (l.key === 'title') return title
    const d = fields.find((x) => x.key === l.key)
    if (!d) return undefined
    return l.label && (!l.of || l.of === d.value) ? l.label : d.value
  }
  const specs = stay.details.map((d) => d.value).join(' • ')
  const perNight = face?.priceMode === 'nightly'
  const nightly = Math.max(1, Math.round(stay.price / Math.max(1, stay.nights)))

  const priceLine = (size: 'sm' | 'lg') => (
    <p
      className={`${
        size === 'lg' ? 'text-[16px] leading-5 font-semibold' : 'text-[11px] leading-4 font-medium tracking-[0.055px]'
      } whitespace-nowrap text-[#0a0a0a]`}
    >
      {perNight ? (
        <>
          ${nightly.toLocaleString()}{' '}
          <span className="font-normal text-[rgba(10,10,10,0.4)]">/ night</span>
        </>
      ) : (
        <>
          ${stay.price.toLocaleString()}{' '}
          <span className="font-normal text-[rgba(10,10,10,0.4)]">for {stay.nights} nights</span>
        </>
      )}
    </p>
  )

  const ratingBits = (
    <span className="flex items-center gap-[5px]">
      {face?.ratingStyle !== 'number' && <Stars rating={stay.rating} />}
      <p className="text-[11px] leading-4 font-medium tracking-[0.055px] whitespace-nowrap text-[#0a0a0a]">
        {stay.rating}{' '}
        <span className="font-normal text-[rgba(10,10,10,0.4)]">({stay.reviews})</span>
      </p>
    </span>
  )

  const heart = (
    <CardSlot live={live} on={showHeart} className="shrink-0">
      <img src="/stays/heart.svg" alt="Save" draggable={false} className="mt-px w-[17px]" />
    </CardSlot>
  )

  const titleEl = (cls: string) =>
    live ? (
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={title}
          initial={{ opacity: 0, y: 6, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -4, filter: 'blur(6px)' }}
          transition={{ duration: 0.35, ease: CARD_EASE }}
          className={cls}
        >
          {title}
        </motion.p>
      </AnimatePresence>
    ) : (
      <p className={cls}>{title}</p>
    )

  const shell = (children: ReactNode, rounded: string, padded: boolean) => (
    <div
      className={
        flat
          ? 'flex w-full items-center gap-4 py-4'
          : `w-full overflow-hidden ${rounded} bg-white ${padded ? 'px-4' : ''}`
      }
      style={{
        height: flat ? undefined : stayCardHeight(face),
        boxShadow: flat
          ? undefined
          : muted
            ? '0px 6px 20px rgba(0,0,0,0.06), inset 0 0 0 1px rgba(0,0,0,0.05)'
            : '0px 11px 20px rgba(0,0,0,0.1)',
      }}
    >
      <div
        className="flex h-full w-full transition-opacity duration-300"
        style={{ opacity: muted ? 0 : 1 }}
      >
        {children}
      </div>
    </div>
  )

  const leadTitleCls =
    photoStyle === 'hero'
      ? 'truncate text-[15px] leading-[20px] font-semibold text-[#0a0a0a]'
      : 'truncate text-[14px] leading-[18px] font-medium text-[#0a0a0a]'

  /** One visual row of the composed card. */
  const rowEl = (row: FaceRow): ReactNode => {
    if (row.kind === 'lead') {
      const l = row.line
      if (l.key === 'price') return priceLine('lg')
      if (l.key === 'rating') return ratingBits
      if (l.key === 'title') return titleEl(leadTitleCls)
      const v = lineValue(l)
      return v ? <p className={leadTitleCls}>{v}</p> : null
    }
    if (row.kind === 'meta') {
      return (
        <div
          className={`flex items-center gap-2 ${
            row.lines.length === 2 ? 'justify-between' : ''
          }`}
        >
          {row.lines.map((l) => (
            <span key={l.key}>{l.key === 'price' ? priceLine('sm') : ratingBits}</span>
          ))}
        </div>
      )
    }
    const text = row.lines
      .map(lineValue)
      .filter(Boolean)
      .join(' · ')
    return text ? <p className="truncate text-[12px] leading-[18px] text-[#717375]">{text}</p> : null
  }

  const rowKey = (row: FaceRow) =>
    row.kind === 'lead' ? `lead-${row.line.key}` : `${row.kind}-${row.lines.map((l) => l.key).join('.')}`

  /* The text column — composed from the face's lines, top to bottom.
     The save heart rides the first row; no face keeps the shipped body. */
  const body = face?.lines ? (
    <div className="flex min-w-0 flex-1 flex-col justify-center gap-[3px]">
      {(() => {
        const rows = groupLines(face.lines)
        if (rows.length === 0) return <div className="flex justify-end">{heart}</div>
        return rows.map((row, i) => {
          const el = rowEl(row)
          if (!el) return null
          return (
            <CardSlot key={rowKey(row)} live={live} on>
              {i === 0 ? (
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">{el}</div>
                  {heart}
                </div>
              ) : (
                el
              )}
            </CardSlot>
          )
        })
      })()}
    </div>
  ) : (
    <div className="flex min-w-0 flex-1 flex-col justify-center">
      <div className="flex items-start justify-between gap-2">
        {titleEl(leadTitleCls)}
        {heart}
      </div>
      <p className="mt-0.5 truncate text-[12px] leading-[18px] text-[#717375]">{specs}</p>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        {priceLine('sm')}
        {ratingBits}
      </div>
    </div>
  )

  /* Hero — the listing photo carries the card. */
  if (photoStyle === 'hero' && !flat) {
    return shell(
      <div className="flex w-full flex-col">
        <img src={stay.photo} alt="" draggable={false} className="h-[128px] w-full shrink-0 object-cover" />
        <div className="flex min-h-0 flex-1 px-4">{body}</div>
      </div>,
      'rounded-[32px]',
      false,
    )
  }

  /* No photo — the dense text row. */
  if (photoStyle === 'none' && !flat) {
    return shell(<div className="flex w-full items-center">{body}</div>, 'rounded-[28px]', true)
  }

  /* Tile — the shipped 8D row. */
  return shell(
    <div className="flex w-full items-center gap-4">
      <CardSlot live={live} on className="shrink-0">
        <img src={stay.photo} alt="" draggable={false} className="size-20 rounded-[24px] object-cover" />
      </CardSlot>
      {body}
    </div>,
    'rounded-[32px]',
    true,
  )
}

/** Downward recession per depth — same grammar as FlightTicketStack. */
const PEEK = [0, 20, 36]
const DEPTH = PEEK.length - 1

export function StayCardStack({
  stays,
  onSelect,
  face,
  live = false,
}: {
  stays: Stay[]
  /** Tap on the front card (flick still pages). */
  onSelect?: (stay: Stay) => void
  face?: StayCardFace
  /** Front card responds when the builder edits it. */
  live?: boolean
}) {
  const reduced = useReducedMotion()
  const [current, setCurrent] = useState(0)
  const n = stays.length

  // Guards tap-to-advance: a flick released over the card also fires onTap.
  const draggingRef = useRef(false)

  const advance = () => setCurrent((c) => (c + 1) % n)
  const retreat = () => setCurrent((c) => (c - 1 + n) % n)

  return (
    <motion.div
      className="relative w-full"
      animate={{ height: stayCardHeight(face) + PEEK[Math.min(DEPTH, n - 1)] }}
      transition={{ duration: 0.45, ease: CARD_EASE }}
      role="group"
      aria-roledescription="carousel"
      aria-label="Stay options"
    >
      {stays.map((s, i) => {
        const depth = (i - current + n) % n
        if (depth > DEPTH) return null
        const isFront = depth === 0
        return (
          <motion.div
            key={s.id}
            className="absolute inset-x-0 top-0"
            style={{ zIndex: n - depth }}
            initial={reduced ? { opacity: 0 } : { y: -40, opacity: 0 }}
            animate={{
              y: reduced ? 0 : PEEK[depth],
              x: 0,
              scale: reduced || isFront ? 1 : 1 - depth * 0.045,
              opacity: 1 - depth * 0.06,
            }}
            transition={
              reduced ? { duration: 0.25 } : { type: 'spring', stiffness: 300, damping: 28 }
            }
            drag={isFront && !reduced ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.5}
            onDragStart={() => {
              draggingRef.current = true
            }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -40 || info.velocity.x < -380) advance()
              else if (info.offset.x > 40 || info.velocity.x > 380) retreat()
              requestAnimationFrame(() => {
                draggingRef.current = false
              })
            }}
            onTap={() => {
              if (!isFront || draggingRef.current) return
              if (onSelect) onSelect(s)
              else advance()
            }}
          >
            <div
              data-stay-card={s.id}
              className={isFront ? 'cursor-grab active:cursor-grabbing' : undefined}
              style={{
                filter:
                  reduced || isFront ? 'none' : `blur(${Math.min(depth * 1.2, 3)}px)`,
                transition: 'filter 0.35s ease',
                touchAction: 'none',
              }}
            >
              <StayCard stay={s} muted={!isFront} face={face} live={live && isFront} />
            </div>
          </motion.div>
        )
      })}
    </motion.div>
  )
}
