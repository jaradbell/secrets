/**
 * xx. Secrets Demo — a 1:1 fork of 5A's Moodboard (components copied to
 * src/components/demo/) as a sandbox to build the demo on without touching
 * the 5A prototype.
 *
 * 5A's root — the Assistant home and the moodboard as two faces of one
 * place, named by a segmented control riding the island slot. "Board" is
 * the second face's name: the moodboard is a pinboard, so the label keeps
 * the metaphor ("Projects" reads like a database; Pins/Board read like the
 * thing on screen — Board won for naming the *place*, not the items).
 *
 * The swap is never a slide. Each face leaves in its own material:
 *   Board out — every artifact unpins and drops off in reading order
 *   (the entrance stagger run backwards through gravity).
 *   Assistant out — the sheet lifts off the board toward the viewer,
 *   blurring as it goes, like a page picked up to see what's under it.
 * The incoming face then plays its natural entrance (the board's pop-on
 * stagger, the home's develop-in) — arrival is always a fresh pin-up.
 */
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { MenuGlyph, SideMenu } from '../home/ProjectGridHome'
import { SearchDock } from '../home/SearchDock'
import { frameCardBus, useFrameCard } from '../shared/frameCardBus'
import { tripFileBus, useTripFileOpen } from '../shared/tripFileBus'
import { MatchStyleProvider } from '../transaction/MatchRing'
import { ReservationProvider } from '../transaction/reservationFlow'
import { TransactionView } from '../transaction/TransactionView'
import { TripFile, WALLET_RECEIPTS } from '../transaction/TripFile'
import { WalletShelf } from '../transaction/WalletShelf'
import { GooTransition } from '../voice/GooTransition'
import { HomeStates } from '../voice/HomeStates'
import { VoiceControl } from './VoiceControl'
import type { UtteranceSuggestion } from './UtteranceDial'
import { ProjectsMoodboard, type NewPin, type SpokenLine } from './ProjectsMoodboard'

const EASE = [0.32, 0.72, 0, 1] as const

type View = 'assistant' | 'board'

/** Files rows that are doorways — tap to drop into the conversation
    (the 1C altitude move). Rows not listed here stay inert sketch. */
const THREAD_TITLES: Record<string, string> = {
  sisters: 'Sisters Birthday Weekend',
  kyoto: 'Kyoto in the fall',
}

const SEGMENTS: { id: View; label: string }[] = [
  // "Home", not "Assistant" — the label names the place you're standing
  // in (the resting screen), not the product feature behind it.
  { id: 'assistant', label: 'Home' },
  { id: 'board', label: 'Board' },
]

/** The dock's speakable prompts, per face — phrased as utterances (things
    you'd actually say aloud), not action labels, so the line teaches the
    voice vocabulary while it suggests. Each carries its scripted reply
    for the card. */
const HOME_UTTERANCES: UtteranceSuggestion[] = [
  {
    text: 'What\u2019s on this weekend?',
    reply:
      'Three things \u2014 dinner at Valette tonight at 7:30, the Healdsburg stay checks in Friday at 3, and your Sunday flight home is on time so far.',
  },
  {
    text: 'Move Valette to 8 tonight',
    reply:
      'Done \u2014 Valette\u2019s moved to 8:00 tonight, still a table for two. OpenTable sent the updated confirmation.',
  },
  {
    text: 'Find a brunch spot for Sunday',
    reply:
      'Three good Sunday options within a walk \u2014 Chalkboard at 11:15, Spoonbar at 11:45, and Baci has a patio table at noon. Want me to hold one?',
  },
  {
    text: 'Anything need my attention?',
    reply:
      'One thing \u2014 Kyoto still has two open tasks: the flight hold expires Thursday, and the ryokan wants its deposit by Friday.',
  },
]

const BOARD_UTTERANCES: UtteranceSuggestion[] = [
  {
    text: 'What changed since yesterday?',
    reply:
      'Two updates \u2014 Healdsburg confirmed your early check-in, and the Kyoto flight hold dropped $40.',
  },
  {
    text: 'What\u2019s still unbooked?',
    reply:
      'Just Kyoto \u2014 flights and the ryokan are both still holding. Everything for this weekend is locked in.',
  },
  {
    text: 'Pin this weekend\u2019s plan',
    reply:
      'Pinned \u2014 the weekend\u2019s three reservations now sit at the top of the board.',
  },
]

/** How long each face needs to clear before the swap commits. The board's
    unpin staggers in reading order (~0.18s of delays + 0.34s fall); the
    assistant's lift is one motion. */
const BOARD_OUT_MS = 500
const ASSISTANT_OUT_MS = 320

/** The view switch — a white bubble in the board's own vocabulary (same
    paper as the title bubbles), with an ink thumb that springs between
    the two names, overshooting just enough to feel hand-flicked.
    Committed asymmetry: the switch holds the left edge as structure, the
    drawer handle holds the right — nothing centered, no orphans. (The
    wallet lost its corner; its door is the drawer's Wallet / Receipts
    row now.) */
function ViewSwitch({
  view,
  onSwitch,
  onMenu,
}: {
  view: View
  onSwitch: (v: View) => void
  /** The drawer handle — drawn in this same band so it centers on the
      switch exactly (the 44px button matches the pill's 44px height). */
  onMenu?: () => void
}) {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 z-20 flex justify-start pl-[10px]"
      style={{ top: 'calc(var(--safe-top) + 6px)' }}
    >
      {onMenu && (
        <motion.button
          type="button"
          aria-label="Open menu"
          onClick={onMenu}
          // The handle in the switch's own material — a frosted disc the
          // pill's exact height, so the row reads as one family.
          className="pointer-events-auto absolute right-[10px] flex size-11 items-center justify-center rounded-full border border-white bg-[rgba(252,252,252,0.85)] text-ink shadow-[0px_2px_40px_0px_rgba(0,0,0,0.1)] outline-none backdrop-blur-[12px] transition-transform duration-200 ease-out active:scale-90"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 24 }}
        >
          <MenuGlyph />
        </motion.button>
      )}
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 24 }}
        className="pointer-events-auto flex items-center rounded-full border border-white bg-[rgba(252,252,252,0.85)] p-1 shadow-[0px_2px_40px_0px_rgba(0,0,0,0.1)] backdrop-blur-[12px]"
      >
        {SEGMENTS.map((seg) => {
          const isActive = seg.id === view
          return (
            <button
              key={seg.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSwitch(seg.id)}
              // Fixed height + flex centering: inline text would sit on its
              // baseline with descender room below, reading a hair low.
              className="relative flex h-[34px] items-center justify-center rounded-full px-4 outline-none transition-transform duration-200 ease-out active:scale-95"
            >
              {isActive && (
                <motion.span
                  layoutId="moodboard-view-thumb"
                  className="absolute inset-0 rounded-full bg-ink"
                  // Under-damped on purpose — the thumb lands with a
                  // little wobble, the board's playfulness in miniature.
                  transition={{ type: 'spring', stiffness: 520, damping: 26 }}
                />
              )}
              <span
                className={`relative text-[13px] leading-none font-medium tracking-[-0.01em] transition-colors duration-200 ${
                  isActive ? 'text-white' : 'text-ink-secondary'
                }`}
              >
                {seg.label}
              </span>
            </button>
          )
        })}
      </motion.div>
    </div>
  )
}

/** The board's tool notch — the same molded shape the Assistant's rail
    cuts into the frame's right edge, but on the pinboard its cargo is
    verbs that act on the board: find (search + lenses) and tidy. Nouns
    like the wallet live in the top chrome instead. The handle stays put
    across the view swap; only the furniture inside it changes. Capped
    at two tools so it stays a notch, not a drawer. */
function ToolNotch({
  out,
  tools,
}: {
  /** Leaves with the board — fades while the artifacts unpin. */
  out: boolean
  tools: { id: string; label: string; glyph: ReactNode; onTap: () => void }[]
}) {
  return (
    <motion.div
      className="absolute top-1/2 -right-4 z-10 h-[120px] w-[34px] -translate-y-1/2"
      initial={{ opacity: 0, x: 10 }}
      animate={out ? { opacity: 0, x: 10 } : { opacity: 1, x: 0 }}
      transition={
        out
          ? { duration: 0.2, ease: 'easeIn' }
          : { delay: 0.45, duration: 0.35, ease: EASE }
      }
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
      <div className="absolute inset-y-0 right-0 left-1 flex flex-col items-center justify-center gap-1.5">
        {tools.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-label={t.label}
            onClick={t.onTap}
            className="flex size-6 items-center justify-center text-white outline-none transition-transform duration-200 ease-out active:scale-90"
          >
            {t.glyph}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

export function SecretsDemoHome({
  wallet = 'fan',
}: {
  /** Which wallet the drawer's Wallet / Receipts row opens. `fan` is the
      single cross-conversation hand; `shelf` is 4F's bundles-and-lenses
      wallet, which also opens on arrival so the prototype lands on it. */
  wallet?: 'fan' | 'shelf'
} = {}) {
  const [view, setView] = useState<View>('assistant')
  // The control answers the tap instantly; the faces take their time. So
  // the thumb rides `target` while the screen rides `view` — during the
  // exit choreography the two disagree, on purpose.
  const [target, setTarget] = useState<View>('assistant')
  // While leaving, the outgoing face stays mounted playing its exit; the
  // swap commits once it has cleared.
  const [leaving, setLeaving] = useState(false)

  // The notch's find verb. The sheet rides the dock's hint slot the
  // moment the notch is tapped, and only exists while it's up or
  // something is applied — a typed query or a one-tap lens. Put the
  // find away and the chip goes with it.
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [boardFilter, setBoardFilter] = useState<string | null>(null)
  const closeSearch = () => {
    setSearchOpen(false)
    setQuery('')
    setBoardFilter(null)
  }

  // The notch's tidy verb — the collage squares up (tilts to zero, drift
  // stilled) and relaxes back on the second tap.
  const [tidy, setTidy] = useState(false)

  // The plus raises the note itself: the composer comes up in the focus
  // pose, takes a title and the first tasks, and pins on commit. A note
  // with nothing written on it doesn't pin — no husk cluster.
  const [composing, setComposing] = useState(false)
  const [added, setAdded] = useState<NewPin[]>([])
  // The orb stays live under the composer — utterances flow down to the
  // note (first one names it, the rest land as tasks).
  const [spoken, setSpoken] = useState<SpokenLine | null>(null)

  // The dock's utterance dial is up — the pile's captions step out of its
  // airspace (the rows and the captions are the same grey in the same
  // column; hiding beats blurring).
  const [dialUp, setDialUp] = useState(false)

  // The drawer — the shell owns the reveal (the app cards right over the
  // dark floor), so its open state lives on the frameCardBus, same as 5E.
  const menuOpen = useFrameCard()
  const setMenuOpen = (v: boolean) => frameCardBus.set(v)
  useEffect(() => () => frameCardBus.set(false), [])

  // The wallet — the board notch's pull. The receipts deck rides the
  // trip-file channel (the dock orb morphs to the X), portaled onto the
  // screen layer so the dock stays live above it.
  const receiptsOpen = useTripFileOpen()
  useEffect(() => {
    if (wallet === 'shelf') tripFileBus.open()
    return () => tripFileBus.close()
  }, [wallet])
  const [viewport, setViewport] = useState<HTMLElement | null>(null)
  const [screenEl, setScreenEl] = useState<HTMLElement | null>(null)
  useEffect(() => {
    setViewport(document.getElementById('app-viewport'))
    setScreenEl(document.getElementById('app-screen'))
  }, [])

  // Altitude — the home (both faces) and the conversation it drops into.
  // Tapping a doorway row in the Files state passes through the goo: the
  // veil rises, the thread mounts underneath, the veil melts (1C's move).
  const [level, setLevel] = useState<'home' | 'thread'>('home')
  const [threadTitle, setThreadTitle] = useState('')
  const [pending, setPending] = useState<{ level: 'home' | 'thread'; title?: string } | null>(
    null,
  )

  const enterThread = (title: string) => {
    if (pending) return
    tripFileBus.close()
    frameCardBus.set(false)
    setPending({ level: 'thread', title })
  }
  const collapseHome = () => {
    if (pending) return
    tripFileBus.close()
    setPending({ level: 'home' })
  }

  const switchView = (next: View) => {
    if (next === view || leaving) return
    tripFileBus.close()
    // The filter belongs to the board — flipping to the Assistant puts
    // the search away with it.
    if (next !== 'board') closeSearch()
    setTarget(next)
    setLeaving(true)
    window.setTimeout(
      () => {
        setView(next)
        setLeaving(false)
      },
      view === 'board' ? BOARD_OUT_MS : ASSISTANT_OUT_MS,
    )
  }

  // The dock's + — the compose verb, from either face: on the board it
  // raises the note directly; from the Assistant it flips to the board
  // first and the note is waiting when the pins land.
  const composeFromDock = () => {
    closeSearch()
    if (view !== 'board') switchView('board')
    setComposing(true)
  }

  // The liquid pause between altitudes — rendered on both sides of the
  // swap so the veil covers the mount and the melt alike.
  const gooPortal =
    viewport &&
    createPortal(
      pending && (
        <GooTransition
          onSwap={() => {
            if (pending.title) setThreadTitle(pending.title)
            setLevel(pending.level)
          }}
          onDone={() => setPending(null)}
        />
      ),
      viewport,
    )

  if (level === 'thread') {
    return (
      <>
        {/* 7J's match language on the decide surfaces — the combo capsule
            (rank dot + "% match") tucked below each row's content, white
            pill POIs on the map. */}
        <MatchStyleProvider style="chip-below">
          <ReservationProvider key="thread">
            <VoiceControl
              followUp="none"
              receipt={null}
              idleContent={
                <TransactionView variant="2d" title={threadTitle} onCollapse={collapseHome} />
              }
            />
          </ReservationProvider>
        </MatchStyleProvider>
        {gooPortal}
      </>
    )
  }

  return (
    <VoiceControl
      key="root"
      dockAux
      utterances={view === 'board' ? BOARD_UTTERANCES : HOME_UTTERANCES}
      onDialChange={setDialUp}
      onPlus={composeFromDock}
      onUtterance={(t) => {
        if (composing) setSpoken((s) => ({ text: t, seq: (s?.seq ?? 0) + 1 }))
      }}
      dockHint={
        view === 'board' && (searchOpen || query.trim() || boardFilter) ? (
          <SearchDock
            query={query}
            onQuery={setQuery}
            placeholder="Search the board"
            open={searchOpen}
            onOpenChange={setSearchOpen}
            filters={[
              { id: 'needs-me', label: 'Needs me' },
              { id: 'booked', label: 'Booked' },
              { id: 'planning', label: 'Planning' },
            ]}
            activeFilter={boardFilter}
            onFilter={setBoardFilter}
          />
        ) : undefined
      }
      idleContent={
        <div className="relative h-full w-full">
          {view === 'assistant' ? (
            <motion.div
              key="assistant"
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 0.97, filter: 'blur(5px)' }}
              animate={
                leaving
                  ? // The lift — up off the board toward the viewer, going
                    // soft, like a sheet picked up to see what's under it.
                    { opacity: 0, scale: 1.06, filter: 'blur(10px)' }
                  : { opacity: 1, scale: 1, filter: 'blur(0px)' }
              }
              transition={
                leaving ? { duration: 0.3, ease: 'easeIn' } : { duration: 0.45, ease: EASE }
              }
            >
              {/* All three states — Upcoming, Files (the priority projects and
                  loose threads), Connect — cycled by the notch rail. Rows in
                  THREAD_TITLES are doorways into their conversation. */}
              <HomeStates
                pages={['upcoming', 'files', 'connect']}
                hideCaptions={dialUp}
                onOpenProject={(id) => {
                  const title = THREAD_TITLES[id]
                  if (title) enterThread(title)
                }}
              />
            </motion.div>
          ) : (
            // No wrapper animation — the board mounts fresh and its artifacts
            // pop on staggered (the entrance it already owns), and leave by
            // unpinning when `out` flips.
            <div key="board" className="absolute inset-0">
              <ProjectsMoodboard
                out={leaving}
                added={added}
                query={query}
                filter={boardFilter}
                tidy={tidy}
                composing={composing}
                spoken={spoken}
                onCompose={(pin) => {
                  if (pin) setAdded((a) => [...a, pin])
                  setComposing(false)
                }}
              />
            </div>
          )}

          {/* Assistant face: HomeStates' own rail is the table of contents.
              Board face: the same notch shape carries the board's verbs. */}
          {view === 'board' && (
            <ToolNotch
              out={leaving}
              tools={[
                {
                  // Find — search and the one-tap lenses in one sheet.
                  id: 'find',
                  label: 'Find on the board',
                  glyph: (
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                  ),
                  onTap: () => (searchOpen ? closeSearch() : setSearchOpen(true)),
                },
                {
                  // Tidy — the collage squares up; tap again to relax.
                  id: 'tidy',
                  label: tidy ? 'Loosen the board' : 'Tidy the board',
                  glyph: (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="4" y="4" width="7" height="7" rx="1.8" />
                      <rect x="13.5" y="4" width="7" height="7" rx="1.8" />
                      <rect x="4" y="13.5" width="7" height="7" rx="1.8" />
                      <rect x="13.5" y="13.5" width="7" height="7" rx="1.8" />
                    </svg>
                  ),
                  onTap: () => setTidy((t) => !t),
                },
              ]}
            />
          )}

          <ViewSwitch view={target} onSwitch={switchView} onMenu={() => setMenuOpen(true)} />

          {/* The menu floor — portaled to the frame *beneath* the shell's
              screen-card layer: opening the drawer pulls the whole app
              right into a card and this is what's under it. 5A has no
              thread screens yet, so a conversation row just puts the
              drawer away. */}
          {viewport &&
            createPortal(
              <SideMenu
                open={menuOpen}
                onOpenThread={() => setMenuOpen(false)}
                onWallet={() => {
                  setMenuOpen(false)
                  closeSearch()
                  tripFileBus.open()
                }}
              />,
              viewport,
            )}

          {/* The wallet's deck — its door is the drawer's Wallet /
              Receipts row now (the corner glyph is gone). Unlike a
              conversation's trip file this hand is global: every receipt
              across every thread. On the screen layer so the dock's X
              stays live. */}
          {screenEl &&
            createPortal(
              <AnimatePresence>
                {receiptsOpen &&
                  (wallet === 'shelf' ? (
                    <WalletShelf key="wallet-shelf" />
                  ) : (
                    <TripFile
                      key="board-receipts"
                      title="Wallet"
                      caption="all conversations"
                      receipts={WALLET_RECEIPTS}
                      onClose={() => tripFileBus.close()}
                    />
                  ))}
              </AnimatePresence>,
              screenEl,
            )}

          {/* The goo veil covering the drop into a conversation. */}
          {gooPortal}
        </div>
      }
    />
  )
}
