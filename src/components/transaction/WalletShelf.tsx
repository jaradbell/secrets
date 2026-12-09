/**
 * 4F — the wallet at scale. One fan can't hold every receipt across every
 * project and conversation, so the wallet gets a resting state above it:
 *
 *   Shelf — one bundle per file (a project or a loose thread): a small hand
 *   of its real 4E tickets with the file's name, count and dates. Tapping a
 *   bundle opens that file's trip-file fan, unchanged.
 *
 *   Lenses — a chip row over the shelf. With no lens you see bundles; pick
 *   Upcoming or a domain and the bundles flatten into one peek stack of
 *   matching tickets, each with a label beside its strip (the tickets
 *   weren't drawn to be read from their top edge). Tapping a strip lifts
 *   that ticket straight into the zoom, with the rest of the matches
 *   behind it in the pager.
 *
 * The ticket is the object at every level — bundle, strip, fan, zoom. The
 * trip file hosted here runs `bare` on the shelf's ground with a back pill.
 */
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DiningTicket, FlightTicket, HotelTicket } from './ReceiptGalleryTicket'
import { FileBackdrop, TripFile, WALLET_RECEIPTS, type TripReceipt } from './TripFile'

const EASE = [0.32, 0.72, 0, 1] as const

/* ── The wallet's contents ────────────────────────────────────────────── */

type Domain = 'flight' | 'stay' | 'dining' | 'ride' | 'event'

type WalletReceipt = TripReceipt & {
  domain: Domain
  /** The strip label — what it is, and when. */
  title: string
  when: string
  /** ISO day, for ordering and the upcoming/earlier split. */
  date: string
}

type WalletFile = {
  id: string
  title: string
  /** The file's own date line ("Jul 25 – 27"). */
  range: string
  receipts: WalletReceipt[]
}

/** The demo's "today" — the Sisters weekend is underway (the ride is en
    route), so anything dated before it is history. */
const TODAY = '2026-07-25'

/** The trip file's five, lifted as-is so the fan, the zoom and the sheet
    all still recognise them. */
const kept = (id: string, extra: Pick<WalletReceipt, 'domain' | 'title' | 'when' | 'date'>) => ({
  ...WALLET_RECEIPTS.find((r) => r.id === id)!,
  ...extra,
})

/** A receipt authored for the wallet only — no level-three sheet yet. */
const added = (r: Omit<WalletReceipt, 'sheetId'>): WalletReceipt => ({ ...r, sheetId: null })

const FILES: WalletFile[] = [
  {
    id: 'sisters',
    title: 'Sisters Birthday Weekend',
    range: 'Jul 25 – 27',
    receipts: [
      kept('flight', {
        domain: 'flight',
        title: 'SFO → EWR',
        when: 'Sat, Jul 25 · 6:10 AM',
        date: '2026-07-25',
      }),
      kept('hotel', {
        domain: 'stay',
        title: 'Hotel Healdsburg',
        when: 'Jul 25 – 27',
        date: '2026-07-25',
      }),
      kept('dining', {
        domain: 'dining',
        title: 'Valette',
        when: 'Sat, Jul 25 · 7:30 PM',
        date: '2026-07-25',
      }),
      kept('ride', {
        domain: 'ride',
        title: 'Ride to Valette',
        when: 'Sat, Jul 25 · 7:12 PM',
        date: '2026-07-25',
      }),
    ],
  },
  {
    id: 'warriors',
    title: 'Warriors vs Lakers',
    range: 'Jul 25',
    receipts: [
      kept('game', {
        domain: 'event',
        title: 'Warriors vs Lakers',
        when: 'Sat, Jul 25 · 7:30 PM',
        date: '2026-07-25',
      }),
    ],
  },
  {
    id: 'austin',
    title: 'Austin Offsite',
    range: 'Aug 12 – 14',
    receipts: [
      added({
        id: 'flight-aus',
        domain: 'flight',
        title: 'SFO → AUS',
        when: 'Wed, Aug 12 · 8:45 AM',
        date: '2026-08-12',
        label: 'Flight · Delta',
        meta: 'Delta · DL 2291 · Confirmed',
        actions: ['Check in', 'Add to Wallet'],
        render: () => (
          <FlightTicket
            index={-1}
            carrier={{ icon: '/providers/delta.svg', name: 'Delta' }}
            flight="DL 2291"
            to={{ code: 'AUS', name: 'Austin–Bergstrom International' }}
            date="Aug 12"
            gate="B8"
            seat="14C"
            departs="8:45 AM"
            field="linear-gradient(160deg, #2B0710 0%, #6E1020 55%, #C8102E 130%)"
          />
        ),
      }),
      added({
        id: 'hotel-aus',
        domain: 'stay',
        title: 'South Congress Hotel',
        when: 'Aug 12 – 14',
        date: '2026-08-12',
        label: 'Hotel · Expedia',
        meta: 'Expedia · EXP-41807 · Confirmed',
        actions: ['Directions', 'Modify'],
        render: () => (
          <HotelTicket
            index={-1}
            name="South Congress Hotel"
            photo="/receipts/photos/hotel-deck.jpg"
            dates="Aug 12 – 14"
            sub="Two nights · Queen room · Courtyard"
            checkIn="Aug 12"
            checkOut="Aug 14"
            room="Queen"
            guests="1"
            conf="EXP-41807"
            barcode="EXP-41807-SOUTH-CONGRESS-QUEEN"
          />
        ),
      }),
    ],
  },
  {
    id: 'moms-60th',
    title: 'Mom’s 60th',
    range: 'Sep 12',
    receipts: [
      added({
        id: 'dining-barndiva',
        domain: 'dining',
        title: 'Barndiva',
        when: 'Sat, Sep 12 · 6:00 PM',
        date: '2026-09-12',
        label: 'Dinner · OpenTable',
        meta: 'OpenTable · BRN-5540 · Confirmed',
        actions: ['Change time', 'Cancel'],
        render: () => (
          <DiningTicket
            index={-1}
            place="Barndiva"
            photo="/places/barndiva.jpg"
            date="Sat, 12 Sep 2026"
            time="6:00 PM"
            party={6}
            table="Garden"
            conf="BRN-5540"
          />
        ),
      }),
    ],
  },
  {
    id: 'seattle',
    title: 'Seattle with Dad',
    range: 'May 1 – 3',
    receipts: [
      added({
        id: 'flight-sea',
        domain: 'flight',
        title: 'OAK → SEA',
        when: 'Fri, May 1 · 7:20 AM',
        date: '2026-05-01',
        label: 'Flight · Southwest',
        meta: 'Southwest · WN 1847 · Completed',
        actions: ['Book again'],
        render: () => (
          <FlightTicket
            index={-1}
            carrier={{ icon: '/providers/southwest.svg', name: 'Southwest' }}
            flight="WN 1847"
            from={{ code: 'OAK', name: 'Oakland International' }}
            to={{ code: 'SEA', name: 'Seattle–Tacoma International' }}
            date="May 1"
            gate="22"
            seat="9A"
            departs="7:20 AM"
            field="linear-gradient(160deg, #3A2A05 0%, #8A6508 55%, #F2B211 130%)"
          />
        ),
      }),
      added({
        id: 'hotel-sea',
        domain: 'stay',
        title: 'Hotel Ballard',
        when: 'May 1 – 3',
        date: '2026-05-01',
        label: 'Hotel · Expedia',
        meta: 'Expedia · EXP-27365 · Completed',
        actions: ['Book again'],
        render: () => (
          <HotelTicket
            index={-1}
            name="Hotel Ballard"
            photo="/receipts/photos/hotel-room.jpg"
            dates="May 1 – 3"
            sub="Two nights · Two queens · City view"
            checkIn="May 1"
            checkOut="May 3"
            room="2 Queens"
            guests="2"
            conf="EXP-27365"
            barcode="EXP-27365-BALLARD-QUEENS"
          />
        ),
      }),
    ],
  },
  {
    id: 'date-night',
    title: 'Date Night',
    range: 'Jun 13',
    receipts: [
      added({
        id: 'dining-bravas',
        domain: 'dining',
        title: 'Bravas',
        when: 'Sat, Jun 13 · 8:15 PM',
        date: '2026-06-13',
        label: 'Dinner · OpenTable',
        meta: 'OpenTable · BRV-3021 · Completed',
        actions: ['Book again'],
        render: () => (
          <DiningTicket
            index={-1}
            place="Bravas"
            photo="/places/bravas.jpg"
            date="Sat, 13 Jun 2026"
            time="8:15 PM"
            party={2}
            table="Patio"
            conf="BRV-3021"
          />
        ),
      }),
    ],
  },
]

/* ── Ordering ─────────────────────────────────────────────────────────── */

const isUpcoming = (date: string) => date >= TODAY

/** Soonest first for what's ahead, most recent first for what's behind. */
function byTime<T>(items: T[], dateOf: (item: T) => string) {
  const ahead = items.filter((i) => isUpcoming(dateOf(i)))
  const behind = items.filter((i) => !isUpcoming(dateOf(i)))
  ahead.sort((a, b) => dateOf(a).localeCompare(dateOf(b)))
  behind.sort((a, b) => dateOf(b).localeCompare(dateOf(a)))
  return { ahead, behind }
}

/** A file is dated by its last receipt — it stays "upcoming" until the
    whole thing is behind you. */
const fileDate = (f: WalletFile) => f.receipts.reduce((d, r) => (r.date > d ? r.date : d), '')

const ALL_RECEIPTS = FILES.flatMap((f) => f.receipts.map((r) => ({ receipt: r, file: f })))

type Lens = 'upcoming' | Domain
const LENSES: { id: Lens; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'flight', label: 'Flights' },
  { id: 'stay', label: 'Stays' },
  { id: 'dining', label: 'Dining' },
  { id: 'ride', label: 'Rides' },
  { id: 'event', label: 'Events' },
]

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/* ── Bundle — a file's receipts as a small hand ───────────────────────── */

/** Bundle tickets render at this zoom (340 → ~112px wide). */
const MINI = 0.33
const MINI_W = 340 * MINI

/** Where each card of a bundle's hand sits — front card first. */
const HAND_SLOTS: { x: number; rotate: number; scale: number }[][] = [
  [],
  [{ x: 0, rotate: 0, scale: 1 }],
  [
    { x: -9, rotate: -3, scale: 1 },
    { x: 18, rotate: 7, scale: 0.93 },
  ],
  [
    { x: 0, rotate: 0, scale: 1 },
    { x: -20, rotate: -7, scale: 0.92 },
    { x: 20, rotate: 7, scale: 0.92 },
  ],
]

function Bundle({
  file,
  index,
  quiet,
  onOpen,
}: {
  file: WalletFile
  index: number
  /** Skip the deal-up — the shelf is returning, not arriving. */
  quiet: boolean
  onOpen: () => void
}) {
  const shown = file.receipts.slice(0, 3)
  const slots = HAND_SLOTS[shown.length]
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      className="flex flex-col items-center outline-none"
      initial={quiet ? false : { opacity: 0, y: 70 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { delay: 0.14 + index * 0.06, duration: 0.65, ease: EASE },
      }}
      whileTap={{ scale: 0.96 }}
    >
      <div className="relative h-[164px] w-full">
        {shown.map((r, i) => (
          <div
            key={r.id}
            className="pointer-events-none absolute bottom-0 left-1/2"
            style={{
              width: MINI_W,
              marginLeft: -MINI_W / 2,
              zIndex: shown.length - i,
              transformOrigin: '50% 100%',
              transform: `translateX(${slots[i].x}px) rotate(${slots[i].rotate}deg) scale(${slots[i].scale})`,
            }}
          >
            <div style={{ zoom: MINI, width: 340 }}>{r.render()}</div>
          </div>
        ))}
      </div>
      <p className="mt-3.5 max-w-full truncate text-[13px] font-semibold tracking-[-0.01em] text-ink">
        {file.title}
      </p>
      <p className="mt-0.5 text-[11.5px] text-ink-secondary">
        {plural(file.receipts.length, 'receipt')} · {file.range}
      </p>
    </motion.button>
  )
}

/* ── Peek stack — a lens's matches, overlapped like passes ────────────── */

/** Stack tickets render at this zoom (340 → 204px wide), leaving a gutter
    for the labels. */
const STRIP = 0.6
const STRIP_W = 340 * STRIP
/** How much of each ticket shows above the next one, on screen. */
const PEEK = 66

function PeekStack({
  items,
  onOpen,
}: {
  items: { receipt: WalletReceipt; file: WalletFile }[]
  onOpen: (id: string) => void
}) {
  return (
    <div className="flex flex-col">
      {items.map(({ receipt, file }, i) => {
        const last = i === items.length - 1
        return (
          <motion.button
            key={receipt.id}
            type="button"
            onClick={() => onOpen(receipt.id)}
            className="relative flex w-full items-start text-left outline-none"
            // Each row is only as tall as its strip; the ticket hangs below
            // it and the next row's ticket lands on top.
            style={{ height: last ? undefined : PEEK, zIndex: i }}
            initial={{ opacity: 0, y: 24 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { delay: 0.04 + i * 0.045, duration: 0.45, ease: EASE },
            }}
            whileTap={{ scale: 0.985 }}
          >
            <div className="pointer-events-none shrink-0" style={{ width: STRIP_W }}>
              <div style={{ zoom: STRIP, width: 340 }}>{receipt.render()}</div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-px pt-2.5 pl-3.5">
              <span className="truncate text-[13px] leading-tight font-semibold tracking-[-0.01em] text-ink">
                {receipt.title}
              </span>
              <span className="truncate text-[11.5px] leading-snug text-ink-secondary">
                {receipt.when}
              </span>
              <span className="truncate text-[11px] leading-snug text-ink-tertiary">
                {file.title}
              </span>
            </div>
          </motion.button>
        )
      })}
    </div>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-[11px] font-medium tracking-[0.06em] text-ink-tertiary uppercase">
      {children}
    </h2>
  )
}

/* ── The shelf ────────────────────────────────────────────────────────── */

/** A trip file opened from the shelf — a bundle's hand, or a lens's
    matches entered at one ticket. */
type OpenFile = {
  key: string
  title: string
  caption: string
  receipts: TripReceipt[]
  initialReceiptId?: string
}

export function WalletShelf({ onViewInThread }: { onViewInThread?: (receiptId: string) => void }) {
  const [lens, setLens] = useState<Lens | null>(null)
  const [file, setFile] = useState<OpenFile | null>(null)

  // The bundles deal up from the dock on the wallet's first reveal only;
  // coming back from a file or a lens, the shelf just resolves.
  const dealtRef = useRef(false)
  useEffect(() => {
    dealtRef.current = true
  }, [])

  // A new lens starts at the top of its own list.
  const scrollRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [lens])

  const files = byTime(FILES, fileDate)
  const matches = byTime(
    ALL_RECEIPTS.filter(({ receipt }) =>
      lens === 'upcoming' ? isUpcoming(receipt.date) : receipt.domain === lens,
    ),
    ({ receipt }) => receipt.date,
  )
  const matched = [...matches.ahead, ...matches.behind]
  const lensLabel = LENSES.find((l) => l.id === lens)?.label

  const openBundle = (f: WalletFile) =>
    setFile({
      key: `file-${f.id}`,
      title: f.title,
      caption: f.range,
      receipts: f.receipts,
      // A file with one receipt has no hand to fan — go straight to it.
      initialReceiptId: f.receipts.length === 1 ? f.receipts[0].id : undefined,
    })

  const openMatch = (id: string) =>
    setFile({
      key: `lens-${lens}-${id}`,
      title: lensLabel ?? 'Wallet',
      caption: 'all files',
      receipts: matched.map((m) => m.receipt),
      initialReceiptId: id,
    })

  return (
    <div className="absolute inset-0 z-30">
      <FileBackdrop />

      <AnimatePresence>
        {!file && (
          <motion.div
            key="shelf"
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.97, filter: 'blur(6px)' }}
            animate={{
              opacity: 1,
              scale: 1,
              filter: 'blur(0px)',
              transition: { delay: dealtRef.current ? 0.12 : 0, duration: 0.4, ease: EASE },
            }}
            exit={{
              opacity: 0,
              scale: 0.97,
              filter: 'blur(6px)',
              transition: { duration: 0.22, ease: 'easeIn' },
            }}
          >
            {/* Title block — same seat as the trip file's, caption tracking
                the lens. */}
            <div
              className="pointer-events-none absolute inset-x-0 text-center"
              style={{ top: 'calc(var(--safe-top) + 22px)' }}
            >
              <p className="text-[14px] font-semibold tracking-[-0.01em] text-ink">Wallet</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={lens ?? 'files'}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="mt-0.5 text-[11.5px] text-ink-secondary"
                >
                  {lens
                    ? `${plural(matched.length, 'receipt')} · ${lensLabel}`
                    : `${plural(ALL_RECEIPTS.length, 'receipt')} · ${plural(FILES.length, 'file')}`}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Lenses — one at a time; tapping the active one clears it and
                the bundles come back. */}
            <div
              className="absolute inset-x-0 flex gap-2 overflow-x-auto px-5"
              style={{
                top: 'calc(var(--safe-top) + 76px)',
                scrollbarWidth: 'none',
                maskImage:
                  'linear-gradient(to right, transparent 0, black 20px, black calc(100% - 28px), transparent 100%)',
              }}
            >
              {LENSES.map((l) => {
                const active = l.id === lens
                return (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLens(active ? null : l.id)}
                    className={`flex h-8 shrink-0 items-center rounded-full px-3.5 text-[12px] font-medium whitespace-nowrap outline-none transition-[background-color,color,transform] duration-200 ease-out active:scale-[0.96] ${
                      active ? 'bg-ink text-white' : 'bg-black/[0.05] text-ink'
                    }`}
                  >
                    {l.label}
                  </button>
                )
              })}
            </div>

            {/* The scroller — content runs under the dock and dissolves
                before it reaches the orb. */}
            <div
              ref={scrollRef}
              className="absolute inset-x-0 bottom-0 overflow-y-auto px-5 pt-6 pb-[210px]"
              style={{
                top: 'calc(var(--safe-top) + 118px)',
                scrollbarWidth: 'none',
                maskImage:
                  'linear-gradient(to bottom, transparent 0, black 22px, black calc(100% - 200px), transparent calc(100% - 118px))',
              }}
            >
              <AnimatePresence mode="wait">
                {lens ? (
                  <motion.div
                    key={lens}
                    className="flex flex-col gap-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: 'easeIn' } }}
                    transition={{ duration: 0.2 }}
                  >
                    {matches.ahead.length > 0 && (
                      <PeekStack items={matches.ahead} onOpen={openMatch} />
                    )}
                    {matches.behind.length > 0 && (
                      <>
                        <SectionLabel>Earlier</SectionLabel>
                        <PeekStack items={matches.behind} onOpen={openMatch} />
                      </>
                    )}
                    {matched.length === 0 && (
                      <p className="pt-10 text-center text-[13px] text-ink-tertiary">
                        Nothing here yet.
                      </p>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="files"
                    className="flex flex-col gap-5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: 'easeIn' } }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7">
                      {files.ahead.map((f, i) => (
                        <Bundle
                          key={f.id}
                          file={f}
                          index={i}
                          quiet={dealtRef.current}
                          onOpen={() => openBundle(f)}
                        />
                      ))}
                    </div>
                    {files.behind.length > 0 && (
                      <>
                        <SectionLabel>Earlier</SectionLabel>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-7">
                          {files.behind.map((f, i) => (
                            <Bundle
                              key={f.id}
                              file={f}
                              index={files.ahead.length + i}
                              quiet={dealtRef.current}
                              onOpen={() => openBundle(f)}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* A file off the shelf — the trip file itself, on the shelf's
          ground. Back (or an outside tap) returns to the shelf with the
          lens intact; the dock's X still closes the whole wallet. */}
      <AnimatePresence>
        {file && (
          <TripFile
            key={file.key}
            bare
            title={file.title}
            caption={file.caption}
            receipts={file.receipts}
            initialReceiptId={file.initialReceiptId}
            onBack={() => setFile(null)}
            backLabel="Wallet"
            onViewInThread={onViewInThread}
            onClose={() => setFile(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
