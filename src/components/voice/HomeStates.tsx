/**
 * The returning-user home — what the resting screen holds once the user has
 * history. Three states stack on a vertical axis, cycled by swiping or by
 * the notch rail cut into the frame's right edge (the same control the trip
 * file's decks use):
 *
 *   Upcoming — the next 2–3 receipt objects in a loose snapshot stack,
 *   there for quick access without asking. Tap the stack to shuffle.
 *   Files — every project and loose thread, organized. Projects are files
 *   in the trip-file sense (receipts + tasks + threads under one name,
 *   fingerprinted by their provider marks); loose threads are
 *   conversations that never grew into one — history lives here, not in
 *   a separate tab. Rows are doorways when the host wires them (1C).
 *   Connect — the first-run connect-apps state, still reachable since
 *   there's always another app to wire in.
 *
 * Two more states exist for hosts without receipts yet (xy — the
 * vertical-slot behavior ahead of the receipt objects):
 *
 *   Landing — the agent speaks first ("Hi, Jarad — what would you like
 *   to do today?") with the Files list right under the greeting: the
 *   projects and loose conversations, one screen.
 *   Create — the new-project empty state: the decisions the agent can
 *   run end-to-end (trips, nights out, tickets, purchases, gifts), each
 *   lane a row you can start from.
 */
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion'
import { useState, type ReactNode } from 'react'
import {
  DiningTicket,
  FlightTicket,
  HotelTicket,
} from '../transaction/ReceiptGalleryTicket'
import { EmptyState } from './EmptyState'

const EASE = [0.32, 0.72, 0, 1] as const

/** Swipe distance / fling velocity that flips states. */
const FLIP_OFFSET = 60
const FLIP_VELOCITY = 500

/** Pull distance / fling velocity that commits the notch pull (5F). */
const PULL_COMMIT = 48
const PULL_FLING = 520

const PAGES = ['upcoming', 'files', 'connect'] as const
/** Every state a host can mount — PAGES above is just the default set. */
type Page = (typeof PAGES)[number] | 'landing' | 'create'

const PAGE_LABELS: Record<Page, string> = {
  landing: 'Home',
  upcoming: 'Upcoming',
  files: 'Files',
  create: 'New project',
  connect: 'Connect apps',
}

/* ── Upcoming — the receipt snapshot stack ────────────────────────────── */

/** The next few bookings, front to back. Same 4E artifacts the trip file
    fans out — here they sit as a casual pile, like photos on a table. */
const UPCOMING = [
  {
    id: 'dining',
    title: 'Dinner at Valette',
    meta: 'Tonight · 7:30 PM · OpenTable',
    render: () => <DiningTicket index={-1} />,
  },
  {
    id: 'hotel',
    title: 'Hotel Healdsburg',
    meta: 'Jul 25 – 27 · Expedia',
    render: () => <HotelTicket index={-1} />,
  },
  {
    id: 'flight',
    title: 'SFO → EWR',
    meta: 'Sat · 6:10 AM · United',
    render: () => <FlightTicket index={-1} />,
  },
]

/** Depth poses for the pile — front sits square-ish, the rest peek out at
    lazy angles behind it (the snapshot-stack reference, not a neat fan). */
const PILE_POSES = [
  { x: 0, y: 0, rotate: -2, scale: 1, opacity: 1 },
  { x: 30, y: -26, rotate: 7, scale: 0.97, opacity: 0.95 },
  { x: -26, y: -44, rotate: -10, scale: 0.94, opacity: 0.9 },
]

/** Swipe distance / fling velocity that tosses the front ticket. */
const TOSS_OFFSET = 70
const TOSS_VELOCITY = 500

function UpcomingPage({ hideCaptions = false }: { hideCaptions?: boolean }) {
  // Which booking leads the pile. Swipe (or tap) to send it to the back —
  // `toss` holds the fling direction for the beat the card is airborne.
  const [front, setFront] = useState(0)
  const [toss, setToss] = useState(0)

  const tossTo = (d: number) => {
    setToss(d)
    // Let the card clear the pile before it re-enters at the back.
    window.setTimeout(() => {
      setFront((f) => (f + 1) % UPCOMING.length)
      setToss(0)
    }, 160)
  }

  return (
    <div className="flex h-full flex-col items-center">
      {/* The pile — tickets share one origin and drift into depth poses. */}
      <div className="relative min-h-0 w-full flex-1">
        <div className="absolute top-1/2 left-1/2 h-0 w-[340px] -translate-x-1/2 scale-[0.52]">
          {UPCOMING.map((r, i) => {
            const depth = (i - front + UPCOMING.length) % UPCOMING.length
            const isFront = depth === 0
            return (
              <div
                key={r.id}
                className="absolute inset-x-0 top-0"
                style={{ zIndex: 10 - depth }}
              >
                <div className="-translate-y-1/2">
                  {/* Gesture layer — only the lead ticket is draggable. It
                      rides the finger, snaps home on a soft release, and
                      hands vertical pans up to the page swipe. */}
                  <motion.div
                    drag={isFront ? 'x' : false}
                    dragDirectionLock
                    dragPropagation
                    dragSnapToOrigin
                    dragElastic={0.7}
                    dragMomentum={false}
                    onDragEnd={(_, info) => {
                      if (!isFront || toss !== 0) return
                      if (
                        Math.abs(info.offset.x) > TOSS_OFFSET ||
                        Math.abs(info.velocity.x) > TOSS_VELOCITY
                      ) {
                        tossTo(Math.sign(info.offset.x || info.velocity.x))
                      }
                    }}
                  >
                    {/* Pose layer — depth poses, plus the airborne beat:
                        flung out in the swipe direction, then springing
                        around to the back slot. */}
                    <motion.div
                      onTap={() => {
                        if (isFront && toss === 0) tossTo(1)
                      }}
                      initial={false}
                      animate={
                        isFront && toss !== 0
                          ? { x: toss * 430, y: -24, rotate: toss * 18, scale: 1, opacity: 1 }
                          : PILE_POSES[depth]
                      }
                      transition={{ type: 'spring', stiffness: 230, damping: 22 }}
                      className="cursor-pointer"
                    >
                      {r.render()}
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            )
          })}
        </div>

        {/* The state's name hugs the pile — anchored just past the cards'
            lower edge (half a scaled ticket below their shared center).
            Steps aside (hideCaptions) while a host surface needs the
            airspace — e.g. the demo's utterance dial. */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-1/2 mt-[148px] text-center"
          initial={false}
          animate={
            hideCaptions
              ? { opacity: 0, y: -6, filter: 'blur(4px)' }
              : { opacity: 1, y: 0, filter: 'blur(0px)' }
          }
          transition={{ duration: 0.25, ease: EASE }}
        >
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Upcoming</p>
          <p className="mt-1 text-[12px] text-ink-secondary">
            {UPCOMING.length} reservations · this weekend
          </p>
        </motion.div>
      </div>
    </div>
  )
}

/* ── Files — projects and loose threads ───────────────────────────────── */

const PROJECTS: {
  id: string
  title: string
  meta: string
  /** Provider marks collected so far — the file's fingerprint. */
  icons: string[]
}[] = [
  {
    id: 'sisters',
    title: 'Sisters Birthday Weekend',
    meta: '4 receipts · Jul 25 – 27',
    icons: ['/providers/united.png', '/providers/expedia.png', '/providers/opentable.svg'],
  },
  {
    id: 'investors',
    title: 'Dinner with investors',
    meta: '1 reservation · Thursday',
    icons: ['/providers/opentable.svg'],
  },
  {
    id: 'kyoto',
    title: 'Kyoto in the fall',
    meta: 'Planning · 2 tasks open',
    icons: [],
  },
]

/** Conversations that never grew into projects — history, not a tab. */
const THREADS = [
  { id: 'gift', title: 'Gift ideas for Mom', time: 'Tuesday' },
  { id: 'espresso', title: 'Best espresso near the office', time: 'Jul 30' },
]

function SectionLabel({ children }: { children: string }) {
  // Full ink — tertiary gray dissolved into the purple end of the mesh.
  return (
    <p className="px-3 pb-1.5 text-[12px] font-semibold tracking-[-0.01em] text-ink">
      {children}
    </p>
  )
}

function ThreadGlyph() {
  return (
    <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink/25">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M21 12a8.5 8.5 0 0 1-8.5 8.5 8.9 8.9 0 0 1-3.6-.75L3.5 21l1.35-4.6A8.2 8.2 0 0 1 3.5 12 8.5 8.5 0 0 1 12 3.5 8.5 8.5 0 0 1 21 12Z"
          stroke="rgba(23,23,23,0.6)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

/** The Projects + Loose threads rows — the Files state's body, shared
    with the Landing state (same list, under the greeting instead of
    centered on its own). `delayBase` slots the stagger behind whatever
    the host renders above it. */
function FileRows({
  onOpenProject,
  onOpenThread,
  delayBase = 0.12,
}: {
  onOpenProject?: (id: string) => void
  onOpenThread?: (id: string) => void
  delayBase?: number
}) {
  return (
    <>
      <SectionLabel>Projects</SectionLabel>
      <div className="flex flex-col gap-0.5">
        {PROJECTS.map((p, i) => (
          <motion.button
            key={p.id}
            type="button"
            onTap={() => onOpenProject?.(p.id)}
            initial={{ opacity: 0, y: 14 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { delay: delayBase + i * 0.05, duration: 0.35, ease: EASE },
            }}
            className="flex w-full items-center gap-3.5 rounded-[18px] px-3 py-3.5 text-left outline-none transition-colors duration-150 active:bg-white/50"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[14.5px] tracking-[-0.01em] text-ink">
                {p.title}
              </span>
              <span className="text-[11.5px] text-ink-secondary">{p.meta}</span>
            </span>
            {p.icons.length > 0 ? (
              <span className="flex shrink-0 -space-x-1.5">
                {p.icons.map((icon) => (
                  <span
                    key={icon}
                    className="flex size-6 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.12)] ring-1 ring-white"
                  >
                    <img src={icon} alt="" draggable={false} className="size-6 object-contain" />
                  </span>
                ))}
              </span>
            ) : (
              <span className="size-6 shrink-0 rounded-full border-[1.5px] border-dashed border-ink/25" />
            )}
          </motion.button>
        ))}
      </div>

      <div className="pt-5">
        <SectionLabel>Recent convos</SectionLabel>
      </div>
      <div className="flex flex-col gap-0.5">
        {THREADS.map((t, i) => (
          <motion.button
            key={t.id}
            type="button"
            onTap={() => onOpenThread?.(t.id)}
            initial={{ opacity: 0, y: 14 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { delay: delayBase + 0.18 + i * 0.05, duration: 0.35, ease: EASE },
            }}
            className="flex w-full items-center gap-3.5 rounded-[18px] px-3 py-3 text-left outline-none transition-colors duration-150 active:bg-white/50"
          >
            <ThreadGlyph />
            <span className="min-w-0 flex-1 truncate text-[14px] tracking-[-0.01em] text-ink">
              {t.title}
            </span>
            <span className="shrink-0 text-[11px] text-ink-secondary">{t.time}</span>
          </motion.button>
        ))}
      </div>
    </>
  )
}

function FilesPage({
  onOpenProject,
  onOpenThread,
}: {
  onOpenProject?: (id: string) => void
  onOpenThread?: (id: string) => void
}) {
  return (
    <div className="flex h-full flex-col items-center">
      <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center">
        {/* Bare rows on the ambient, same language as the trip file's task
            deck — each row is a doorway into its file. */}
        <div className="flex w-full max-w-[330px] flex-col px-4">
          <FileRows onOpenProject={onOpenProject} onOpenThread={onOpenThread} />
        </div>
      </div>
    </div>
  )
}

/* ── Landing — the agent speaks first, the files sit right under ──────── */

/** One rise per element, top to bottom — the screen composes itself the
    way it would be spoken (BriefingHome's grammar). */
function spoken(order: number) {
  return {
    initial: { opacity: 0, y: 14 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { delay: 0.08 + order * 0.08, duration: 0.38, ease: EASE },
    },
  }
}

/** The generic landing — no receipts yet, so no Upcoming pile: just the
    greeting in the assistant's voice and the projects + conversations
    list under it. The first of xy's three vertical slots. */
function LandingPage({
  onOpenProject,
  onOpenThread,
}: {
  onOpenProject?: (id: string) => void
  onOpenThread?: (id: string) => void
}) {
  return (
    <div className="flex h-full flex-col px-6 pt-[126px]">
      {/* The greeting — centered on the frame's axis, two stacked lines
          (the Google-app landing grammar): the name, then the question. */}
      <motion.h1
        {...spoken(0)}
        className="text-center text-[26px] leading-[1.3] font-medium tracking-[-0.01em] text-ink"
      >
        Hi Jarad,
        <br />
        what would you like to do?
      </motion.h1>

      {/* The files below, back on the left edge — rows pulled left so
          their text lines up with the corner chrome, held off the right
          edge so the provider marks keep clear air from the notch. */}
      <div className="mt-10 -ml-3 mr-2 flex flex-col">
        <FileRows
          onOpenProject={onOpenProject}
          onOpenThread={onOpenThread}
          delayBase={0.28}
        />
      </div>
    </div>
  )
}

/* ── Create — the new-project empty state ─────────────────────────────── */

/** The decisions the agent runs end-to-end — each lane a row: what it is,
    and how far it carries (first look to booked, paid, tracked). The
    Muse goals/ideas combo, re-aimed at transactions. */
const CREATE_LANES: {
  id: string
  title: string
  detail: string
  glyph: ReactNode
}[] = [
  {
    id: 'trip',
    title: 'Plan a trip',
    detail: 'Flights, stay, dinners — all booked',
    glyph: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"
          stroke="rgba(23,23,23,0.65)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'night-out',
    title: 'Book a night out',
    detail: 'Tables compared, held, and confirmed',
    glyph: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="rgba(23,23,23,0.65)" strokeWidth="2" />
        <circle cx="12" cy="12" r="4" stroke="rgba(23,23,23,0.45)" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 'tickets',
    title: 'Get tickets',
    detail: 'Games and shows at all-in prices',
    glyph: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"
          stroke="rgba(23,23,23,0.65)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M13 5v2M13 11v2M13 17v2"
          stroke="rgba(23,23,23,0.45)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'purchase',
    title: 'Make a purchase',
    detail: 'Options side by side, then checkout',
    glyph: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"
          stroke="rgba(23,23,23,0.65)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M3 6h18" stroke="rgba(23,23,23,0.65)" strokeWidth="2" />
        <path
          d="M16 10a4 4 0 0 1-8 0"
          stroke="rgba(23,23,23,0.45)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'gift',
    title: 'Find a gift',
    detail: 'Ideas to doorstep, deadline watched',
    glyph: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="3"
          y="8"
          width="18"
          height="4"
          rx="1"
          stroke="rgba(23,23,23,0.65)"
          strokeWidth="2"
        />
        <path
          d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"
          stroke="rgba(23,23,23,0.65)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"
          stroke="rgba(23,23,23,0.45)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'else',
    title: 'Something else',
    detail: 'Name the decision — I\u2019ll see it through',
    glyph: (
      <span className="block size-[13px] rounded-full border-[2px] border-dashed border-ink/35" />
    ),
  },
]

/** The lane's trailing + — the start affordance, Muse's goals grammar. */
function PlusGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 5v14M5 12h14"
        stroke="rgba(23,23,23,0.35)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** The second slot — no projects needed to land here: what the agent can
    take end-to-end, each lane a place to start one. Hosts wire `onLane`
    when starting a project is real; without it the rows are sketch. */
function CreatePage({ onLane }: { onLane?: (id: string) => void }) {
  return (
    // pt nudges the centered block down off the corner chrome — the list
    // should sit in the frame's belly, not hang from its header.
    <div className="flex h-full flex-col justify-center px-6 pt-16">
      {/* The header — the ask, in the assistant's voice. Same left edge
          as the landing's greeting (24px in). */}
      <motion.div {...spoken(0)}>
        <h2 className="text-[20px] leading-[1.25] font-semibold tracking-[-0.02em] text-ink">
          Start a project
        </h2>
        <p className="mt-1.5 text-[12.5px] leading-[1.45] text-ink-secondary">
          Tell me what you're deciding and I'll run it end-to-end — from
          first look to booked, paid, and tracked.
        </p>
      </motion.div>

      {/* The lanes — one row per decision the agent can carry. Pulled
          left so the glyph column hangs into the margin, held off the
          right edge for the notch (the landing's geometry). */}
      <div className="mt-5 -ml-3 mr-2 flex flex-col gap-0.5">
            {CREATE_LANES.map((lane, i) => (
              <motion.button
                key={lane.id}
                type="button"
                onTap={() => onLane?.(lane.id)}
                initial={{ opacity: 0, y: 14 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { delay: 0.18 + i * 0.05, duration: 0.35, ease: EASE },
                }}
                className="flex w-full items-center gap-3.5 rounded-[18px] px-3 py-3 text-left outline-none transition-colors duration-150 active:bg-white/50"
              >
                <span className="flex size-[22px] shrink-0 items-center justify-center">
                  {lane.glyph}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="truncate text-[14.5px] tracking-[-0.01em] text-ink">
                    {lane.title}
                  </span>
                  <span className="truncate text-[11.5px] text-ink-secondary">
                    {lane.detail}
                  </span>
                </span>
                <span className="shrink-0">
                  <PlusGlyph />
                </span>
              </motion.button>
            ))}
      </div>
    </div>
  )
}

/* ── The home ─────────────────────────────────────────────────────────── */

export function HomeStates({
  onOpenProject,
  onOpenThread,
  pages = PAGES,
  onNotchPull,
  hideCaptions,
}: {
  /** Makes the Files rows doorways — 1C opens a project's trip file or
      drops into a thread. Without them the rows are inert sketch (1B). */
  onOpenProject?: (id: string) => void
  onOpenThread?: (id: string) => void
  /** Which states the home cycles. Hosts that surface projects elsewhere
      drop Files rather than duplicate it. */
  pages?: readonly Page[]
  /** 5F: makes the notch a handle — pulling it left drags the edge of the
      receipts space into the frame; past the threshold, release commits
      (the host opens the trip file). Without it the notch only pages. */
  onNotchPull?: () => void
  /** The pile's captions fade out — for a host surface that needs their
      airspace (the demo's utterance dial rises right where they sit). */
  hideCaptions?: boolean
} = {}) {
  const [page, setPage] = useState(0)
  // Travel direction feeds the slide variants: forward pages enter from
  // below, backward from above — the axis the swipe implies.
  const [dir, setDir] = useState(1)

  const goTo = (next: number) => {
    if (next === page || next < 0 || next >= pages.length) return
    setDir(next > page ? 1 : -1)
    setPage(next)
  }

  // 5F's pull — the notch's horizontal offset, and the receipt stubs
  // developing in the band it opens (fully told by ~56px out).
  const notchX = useMotionValue(0)
  const stubOpacity = useTransform(notchX, [-56, -14], [1, 0])

  // A single-page home has nowhere to page: the notch and the vertical
  // swipe both stand down (5E — the menu carries the lateral moves).
  // With onNotchPull the notch stays regardless: it's a handle there.
  const pager = pages.length > 1
  const rail = pager || !!onNotchPull

  return (
    <motion.div
      className="relative h-full w-full"
      drag={pager ? 'y' : false}
      dragDirectionLock
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.12}
      dragMomentum={false}
      onDragEnd={(_, info) => {
        if (info.offset.y < -FLIP_OFFSET || info.velocity.y < -FLIP_VELOCITY) {
          goTo(page + 1)
        } else if (info.offset.y > FLIP_OFFSET || info.velocity.y > FLIP_VELOCITY) {
          goTo(page - 1)
        }
      }}
    >
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={pages[page]}
          className="absolute inset-0"
          custom={dir}
          variants={{
            enter: (d: number) => ({ opacity: 0, y: d * 180 }),
            center: { opacity: 1, y: 0 },
            exit: (d: number) => ({ opacity: 0, y: d * -170 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.45, ease: EASE }}
        >
          {pages[page] === 'upcoming' ? (
            <UpcomingPage hideCaptions={hideCaptions} />
          ) : pages[page] === 'landing' ? (
            <LandingPage onOpenProject={onOpenProject} onOpenThread={onOpenThread} />
          ) : pages[page] === 'files' ? (
            <FilesPage onOpenProject={onOpenProject} onOpenThread={onOpenThread} />
          ) : pages[page] === 'create' ? (
            <CreatePage />
          ) : (
            <div className="flex h-full items-center justify-center">
              <EmptyState />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* State rail — the notch from the trip file, one dash per state,
          bled past the column's padding to sit in the frame's edge. With
          onNotchPull it's also a handle: the notch is the molded end of
          the receipts space, and pulling it left drags that space's dark
          edge into the frame (5F). */}
      {rail && (
      <div className="absolute -right-4 top-1/2 z-10 h-[120px] w-[34px] -translate-y-1/2">
        <motion.div
          className="absolute inset-0"
          aria-label={onNotchPull ? 'Pull out receipts' : undefined}
          style={{ x: notchX, touchAction: 'none' }}
          drag={onNotchPull ? 'x' : false}
          dragConstraints={{ left: -84, right: 0 }}
          dragElastic={{ left: 0.16, right: 0 }}
          dragMomentum={false}
          dragSnapToOrigin
          onDragEnd={(_, info) => {
            if (info.offset.x < -PULL_COMMIT || info.velocity.x < -PULL_FLING) onNotchPull?.()
          }}
        >
          <svg
          className="absolute inset-0"
          width="34"
          height="120"
          viewBox="0 0 34 120"
          fill="none"
          aria-hidden="true"
        >
          <path d="M34 0C34 13 4 15 4 30L4 90C4 105 34 107 34 120Z" fill="#131117" />
        </svg>
          {/* The tail — the sheet the notch is molded onto. Parked fully
              off-frame at rest (the viewport clips it); the pull slides it
              into view as the dark band bridging notch and edge. */}
          {onNotchPull && (
            <div className="absolute top-0 left-[33px] h-[120px] w-[240px] bg-[#131117]">
              {/* Receipt stubs, edge-on — a hint of what's inside,
                  developing as the pull opens the band. */}
              <motion.div
                className="absolute inset-y-0 left-2.5 flex flex-col items-start justify-center gap-[5px]"
                style={{ opacity: stubOpacity }}
              >
                <span className="h-[3px] w-4 rounded-full bg-white/40" />
                <span className="h-[3px] w-3 rounded-full bg-white/25" />
                <span className="h-[3px] w-3.5 rounded-full bg-white/30" />
              </motion.div>
            </div>
          )}
        <div className="absolute inset-y-0 right-0 left-1 flex flex-col items-center justify-center gap-1">
          {pages.map((p, i) => {
            const isActive = i === page
            return (
              <button
                key={p}
                type="button"
                aria-label={PAGE_LABELS[p]}
                onClick={() => goTo(i)}
                className="relative flex h-3.5 w-4 items-center justify-center outline-none"
              >
                <span
                  className={`h-[2px] rounded-full transition-all duration-300 ${
                    isActive ? 'w-4 bg-white' : 'w-2.5 bg-white/35'
                  }`}
                />
              </button>
            )
          })}
        </div>
        </motion.div>
      </div>
      )}
    </motion.div>
  )
}
