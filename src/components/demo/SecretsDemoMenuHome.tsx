/**
 * xy. Secrets Demo (5E Menu) — a duplicate of xx. Secrets Demo with the
 * header swapped for 5E's grammar: no segmented pill, just bare glyphs at
 * the frame's corners. The drawer handle sits top-left, and top-right the
 * four dots open the Board — becoming the X back out. One button, both
 * directions (shares the demo's forked innards in src/components/demo/).
 *
 * The drawer is gone with it: the hamburger opens DemoMenu — a full-page
 * morph in the Gemini grammar (the panel grows out of the handle as a
 * circle until it owns the frame). See DemoMenu.tsx for its anatomy.
 *
 * The face swap keeps xx's choreography — each face leaves in its own
 * material:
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
import {
  BoardOptionsChip,
  DotGridGlyph,
  MenuGlyph,
  ProjectGrid,
  type BoardFilter,
  type BoardSort,
  type BoardView,
  type Tab,
} from '../home/ProjectGridHome'
import { SearchDock } from '../home/SearchDock'
import { tripFileBus, useTripFileOpen } from '../shared/tripFileBus'
import { MatchStyleProvider } from '../transaction/MatchRing'
import { ReservationProvider } from '../transaction/reservationFlow'
import { TransactionView } from '../transaction/TransactionView'
import { TripFile, WALLET_RECEIPTS } from '../transaction/TripFile'
import { GooTransition } from '../voice/GooTransition'
import { HomeStates } from '../voice/HomeStates'
import { DemoMenu, type MenuAction } from './DemoMenu'
import { VoiceControl } from './VoiceControl'
import type { UtteranceSuggestion } from './UtteranceDial'

const EASE = [0.32, 0.72, 0, 1] as const

type View = 'assistant' | 'board'

/** Files rows that are doorways — tap to drop into the conversation
    (the 1C altitude move). Rows not listed here stay inert sketch. */
const THREAD_TITLES: Record<string, string> = {
  sisters: 'Sisters Birthday Weekend',
  kyoto: 'Kyoto in the fall',
}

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
    text: 'Archive the Tahoe trip',
    reply:
      'Done \u2014 Tahoe ski trip is on the Archived shelf with its receipts filed.',
  },
]

/** How long each face needs to clear before the swap commits. The board
    (5E's project grid) leaves on one quick fade; the assistant's lift is
    one motion. */
const BOARD_OUT_MS = 240
const ASSISTANT_OUT_MS = 320

/** The entrance 5E's chrome rides — settle up into place, just after the
    screen's own develop-in starts. */
const DEVELOP = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { delay: 0.1, duration: 0.38, ease: EASE },
  },
} as const

/** 5E's header — bare glyphs at the frame's corners, no pill, no frosted
    discs: the drawer handle on the left, and on the right the four dots
    into the Board, which become the X back out — one button, both
    directions. (The segmented Home/Board switch this replaces lives on
    in xx. Secrets Demo.) */
function CornerChrome({
  view,
  onSwitch,
  onMenu,
}: {
  view: View
  onSwitch: (v: View) => void
  onMenu: () => void
}) {
  const onBoard = view === 'board'
  return (
    <div
      className="pointer-events-none absolute inset-x-[10px] z-20 flex items-center justify-between"
      style={{ top: 'calc(var(--safe-top) + 6px)' }}
    >
      <motion.button
        {...DEVELOP}
        type="button"
        aria-label="Open menu"
        onClick={onMenu}
        className="pointer-events-auto flex size-11 items-center justify-center text-ink outline-none transition-transform duration-200 ease-out active:scale-90"
      >
        <MenuGlyph />
      </motion.button>
      <motion.button
        {...DEVELOP}
        type="button"
        aria-label={onBoard ? 'Back to Home' : 'Board'}
        onClick={() => onSwitch(onBoard ? 'assistant' : 'board')}
        className="pointer-events-auto flex size-11 items-center justify-center text-ink outline-none transition-transform duration-200 ease-out active:scale-90"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={onBoard ? 'close' : 'dots'}
            className="flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.6, rotate: onBoard ? -45 : 45 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.6, rotate: onBoard ? 45 : -45 }}
            transition={{ duration: 0.18, ease: EASE }}
          >
            {onBoard ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            ) : (
              <DotGridGlyph />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  )
}

/** The board's tool notch — the same molded shape the Assistant's rail
    cuts into the frame's right edge, but on the pinboard its cargo is
    verbs that act on the board — find (search + the facet lenses). Nouns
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

export function SecretsDemoMenuHome() {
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
  const [boardFilter, setBoardFilter] = useState<BoardFilter>('all')
  const closeSearch = () => {
    setSearchOpen(false)
    setQuery('')
    setBoardFilter('all')
  }

  // The board is 5E's project grid — the shelf toggle rides the island
  // slot (BoardOptionsChip), and its lenses order, narrow, and re-shape
  // the shelf. One truth here so the chip, the dock's search filters,
  // and the grid all agree.
  const [shelf, setShelf] = useState<Tab>('active')
  const [boardSort, setBoardSort] = useState<BoardSort>('recent')
  const [boardView, setBoardView] = useState<BoardView>('grid')

  // The dock's utterance dial is up — the pile's captions step out of its
  // airspace (the rows and the captions are the same grey in the same
  // column; hiding beats blurring).
  const [dialUp, setDialUp] = useState(false)

  // The menu — a full page of its own (DemoMenu's circle morph covers the
  // frame), so plain local state: no frameCardBus, no card pull.
  const [menuOpen, setMenuOpen] = useState(false)

  // The wallet — the board notch's pull. The receipts deck rides the
  // trip-file channel (the dock orb morphs to the X), portaled onto the
  // screen layer so the dock stays live above it.
  const receiptsOpen = useTripFileOpen()
  useEffect(() => () => tripFileBus.close(), [])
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
    setMenuOpen(false)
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

  // The dock's + — the project verb: land on the board, where the New
  // project tile is the door. (The draft flow itself stays 5E's; here
  // it's sketch.)
  const composeFromDock = () => {
    closeSearch()
    if (view !== 'board') switchView('board')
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
      dockHint={
        view === 'board' && (searchOpen || query.trim() || boardFilter !== 'all') ? (
          <SearchDock
            query={query}
            onQuery={setQuery}
            placeholder="Search the board"
            open={searchOpen}
            onOpenChange={setSearchOpen}
            // The one-tap lenses are the grid's facets — the same narrowing
            // the board chip's Filter section applies.
            filters={[
              { id: 'tasks', label: 'Has tasks' },
              { id: 'reservations', label: 'Reservations' },
            ]}
            activeFilter={boardFilter === 'all' ? null : boardFilter}
            onFilter={(f) => setBoardFilter((f as BoardFilter) ?? 'all')}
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
              {/* The three vertical slots — no receipts in the product yet,
                  so the stack is: Landing (the greeting with the projects and
                  conversations under it), Create (start a project — the
                  decisions the agent runs end-to-end), Connect. Cycled by
                  the notch rail. Rows in THREAD_TITLES are doorways into
                  their conversation. */}
              <HomeStates
                pages={['landing', 'create', 'connect']}
                hideCaptions={dialUp}
                onOpenProject={(id) => {
                  const title = THREAD_TITLES[id]
                  if (title) enterThread(title)
                }}
              />
            </motion.div>
          ) : (
            // The board — 5E's project grid, mounted exactly as 5E mounts
            // it: no sort chips (the chip carries the lenses), no ⋯ (the
            // corner dots own that slot), the shelf toggle in the island.
            // Cards develop in on the grid's own stagger; the face leaves
            // on one quick fade.
            <motion.div
              key="board"
              className="absolute inset-0"
              initial={{ opacity: 1 }}
              animate={leaving ? { opacity: 0 } : { opacity: 1 }}
              transition={{ duration: 0.2, ease: 'easeIn' }}
            >
              <ProjectGrid
                island
                chips={false}
                menuDots={false}
                tab={shelf}
                sort={boardSort}
                filter={boardFilter}
                view={boardView}
                islandContent={
                  <BoardOptionsChip
                    shelf={shelf}
                    // A shelf switch is a fresh context — carrying a facet
                    // filter across would land on a bare "nothing here"
                    // for no visible reason.
                    onShelf={(s) => {
                      setShelf(s)
                      setBoardFilter('all')
                    }}
                    sort={boardSort}
                    onSort={setBoardSort}
                    filter={boardFilter}
                    onFilter={setBoardFilter}
                    view={boardView}
                    onView={setBoardView}
                  />
                }
                drafts={[]}
                query={query}
                onOpenThread={(title) => enterThread(title)}
              />
            </motion.div>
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
              ]}
            />
          )}

          {/* The icon rides `target`, not `view` — the corner answers the
              tap instantly while the outgoing face plays its exit. */}
          <CornerChrome view={target} onSwitch={switchView} onMenu={() => setMenuOpen(true)} />

          {/* The menu — a full page morphing out of the hamburger (no
              card pull), portaled to the frame *over* everything, dock
              included. Rows that are real doorways route here; the rest
              just put the menu away. */}
          {viewport &&
            createPortal(
              <DemoMenu
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                onAction={(a: MenuAction) => {
                  setMenuOpen(false)
                  if (a === 'new-chat' && view === 'board') switchView('assistant')
                  if (a === 'projects' && view !== 'board') switchView('board')
                  if (a === 'search') {
                    if (view !== 'board') switchView('board')
                    setSearchOpen(true)
                  }
                  if (a === 'wallet') {
                    closeSearch()
                    tripFileBus.open()
                  }
                  // 'artifacts' and 'apps' are sketch — the menu just closes.
                }}
                onOpenThread={enterThread}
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
                {receiptsOpen && (
                  <TripFile
                    key="board-receipts"
                    title="Wallet"
                    caption="all conversations"
                    receipts={WALLET_RECEIPTS}
                    onClose={() => tripFileBus.close()}
                  />
                )}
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
