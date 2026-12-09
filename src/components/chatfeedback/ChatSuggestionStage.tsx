/**
 * ChatSuggestionStage — suggested utterances as a chat interaction, two
 * presentations switched by `variant`:
 *
 *   dial — the demo's UtteranceDial seated in the 10-series stage: the
 *          dock's resting hint cycles speakable prompts; tap commits the
 *          showing one as if spoken, press-and-hold expands the full hand
 *          as a vertical dial (thumb stretches toward the drag, snaps row
 *          to row, release commits). The committed words run the full
 *          working-chip → reply-card arc and land in the thread.
 *   edge — the same utterances pattern mapped onto the trip file's notch
 *          control: a molded tab cut into the frame's right edge carrying
 *          a suggestion glyph and one dash per prompt. Press and hold —
 *          the prompts fan out of the notch as ink pills, a vertical drag
 *          scrubs them (the active dash lights as the thumb rides), and
 *          release commits. A bare tap opens the hand sticky for taps;
 *          tap away and it folds. Committing runs the same arc.
 *
 * Both variants share one scripted exchange machine (the 10-series arc:
 * status beats shimmer, the reply streams, holds for a read, melts, and
 * lands in the thread as a settled turn).
 */
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { UtteranceDial, type UtteranceSuggestion } from '../demo/UtteranceDial'
import { VoiceGlyph } from '../voice/VoiceGlyph'
import type { VoiceStatus } from '../voice/useVoiceInput'
import {
  CloseGlyph,
  KeyboardGlyph,
  PlusGlyph,
  ShimmerText,
  StreamedText,
} from './ChatFeedbackStage'

export type ChatSuggestionVariant = 'dial' | 'edge'

const EASE = [0.32, 0.72, 0, 1] as const

/** The dock's dark material — the voice orb's ink. */
const ORB_INK = '#17141b'
const ORB_SIZE = 72
const AUX_SIZE = 43
const AUX_GAP = 16

/** Status beats while the agent works, in order (the 10-series trio). */
const STATUS_LINES = [
  { text: 'Understanding your request\u2026', holdMs: 1150 },
  { text: 'Creating a plan\u2026', holdMs: 1050 },
  { text: 'Working on it\u2026', holdMs: 1500 },
]

/** Reply stream pacing (matches the 10-series card). */
const STREAM_WORD_MS = 72
const STREAM_START_MS = 350
const READ_HOLD_MS = 2600

/** The contextual hand — speakable prompts with the demo's scripted
    replies, phrased as things you'd say (not actions). */
const SUGGESTIONS: UtteranceSuggestion[] = [
  {
    text: 'What\u2019s on this weekend?',
    reply:
      'Three things on your calendar \u2014 dinner at Valette Saturday at 7:30, the Headlands hike Sunday morning, and your Chase Center tickets Sunday night. Want the full rundown?',
  },
  {
    text: 'Find a dinner spot for Friday',
    reply:
      'Friday\u2019s open \u2014 Chalkboard has a 7:00 table for two, half a mile\u2019s walk. Bravas works if you\u2019d rather share tapas. Want me to hold one?',
  },
  {
    text: 'What\u2019s my next reservation?',
    reply:
      'Valette, this Saturday at 7:30 PM \u2014 table for two under VLT-8127. You\u2019re free to cancel until 5:00 PM day-of.',
  },
  {
    text: 'Plan a Saturday in the city',
    reply:
      'Here\u2019s a shape: coffee at Verve at 9, the de Young\u2019s new wing before noon, lunch in Hayes Valley, and golden hour at Lands End. Want me to book the moving parts?',
  },
]

type Turn = { id: number; role: 'user' | 'assistant'; text: string }

type Phase = 'idle' | 'working' | 'reply'

/* ── The edge notch — the suggestion hand molded into the frame edge ── */

/** Hold threshold that opens the notch's hand (UtteranceDial's beat). */
const HOLD_OPEN_MS = 300
/** Row pitch in the fanned column. */
const ROW_STEP = 36
/** Drag past this (px) and release commits; under it the hand stays open. */
const DRAG_COMMIT_PX = 8

/** Four-point suggestion spark — the notch's "there are prompts here". */
function SparkGlyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M6 0.8c.5 2.6 2 4.1 4.6 4.6-2.6.5-4.1 2-4.6 4.6-.5-2.6-2-4.1-4.6-4.6C4 4.9 5.5 3.4 6 0.8Z"
        fill="rgba(255,255,255,0.75)"
      />
    </svg>
  )
}

/** Padding between the hand's ink panel and its thumb/rows. */
const PANEL_PAD = 5

/** The notch rail's molded shape (HomeStates' trip-file control), its
    cargo swapped for suggestions: a spark on top, one dash per prompt.
    Press-and-hold fans the prompts out of the notch as one ink panel —
    the ChatGPT intelligence picker's grammar (60fps shot
    chatgpt-intelligence-picker-long-press-slider-interaction): a solid
    white thumb rides the active row, stretches elastically toward the
    drag, and snaps row to row with a subtle spring, settling back to a
    clean stadium. Release commits; a bare tap opens sticky. */
function SuggestionNotch({
  suggestions,
  cursor,
  disabled,
  onCommit,
  onOpenChange,
}: {
  suggestions: UtteranceSuggestion[]
  /** The armed prompt — the dash that reads lit at rest. */
  cursor: number
  /** A run is in flight — presses are inert. */
  disabled: boolean
  onCommit: (index: number) => void
  /** The hand fanned / folded — the host raises its focus veil. */
  onOpenChange?: (open: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  /** Released without dragging — the hand stays up for a tap. */
  const [sticky, setSticky] = useState(false)
  /** Continuous row position while the hold-drag is live. */
  const [frac, setFrac] = useState(0)

  const n = suggestions.length
  const active = Math.max(0, Math.min(n - 1, Math.round(frac)))

  const press = useRef<{ timer: number; startY: number; moved: boolean } | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  const onOpenChangeRef = useRef(onOpenChange)
  onOpenChangeRef.current = onOpenChange
  useEffect(() => {
    onOpenChangeRef.current?.(open)
    return () => onOpenChangeRef.current?.(false)
  }, [open])

  // Sticky hand: any press outside folds it (passive — the press still
  // lands where it was aimed).
  useEffect(() => {
    if (!(open && sticky)) return
    const onPress = (e: PointerEvent) => {
      if (rootRef.current?.contains(e.target as Node)) return
      setOpen(false)
      setSticky(false)
    }
    document.addEventListener('pointerdown', onPress)
    return () => document.removeEventListener('pointerdown', onPress)
  }, [open, sticky])

  const commit = (i: number) => {
    setOpen(false)
    setSticky(false)
    onCommit(i)
  }

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || sticky) return // the pills carry their own taps now
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = { timer: 0, startY: e.clientY, moved: false }
    p.timer = window.setTimeout(() => {
      setFrac(cursor)
      setOpen(true)
    }, HOLD_OPEN_MS)
    press.current = p
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const p = press.current
    if (!p || !open) return
    const dy = e.clientY - p.startY // rows run top → bottom
    if (Math.abs(dy) > DRAG_COMMIT_PX) p.moved = true
    setFrac(Math.max(0, Math.min(n - 1, cursor + dy / ROW_STEP)))
  }

  const onPointerUp = () => {
    const p = press.current
    press.current = null
    if (!p) return
    window.clearTimeout(p.timer)
    if (!open) {
      // A bare tap — reveal the hand and leave it up for a pick.
      setFrac(cursor)
      setOpen(true)
      setSticky(true)
    } else if (p.moved) {
      commit(active) // slid to a row — release is the pick
    } else {
      setSticky(true) // held in place — stay open for a tap
    }
  }

  const onPointerCancel = () => {
    const p = press.current
    press.current = null
    if (p) window.clearTimeout(p.timer)
    setOpen(false)
    setSticky(false)
  }

  const lit = open ? active : cursor

  /** Thumb geometry — the white stadium rides the active row and leans
      elastically toward the drag before snapping (the spring does the
      snap). Rows run top → bottom, so a downward lean stretches the
      bottom edge and an upward lean pulls the top edge up. */
  const lean = frac - active // -0.5..0.5 toward the next row
  const stretch = Math.min(Math.abs(lean) * 26, 13)
  const thumbTop = active * ROW_STEP - (lean < 0 ? stretch : 0)

  return (
    <div
      ref={rootRef}
      className="absolute right-0 top-1/2 z-[45] h-[120px] w-[34px] -translate-y-1/2"
    >
      {/* The ink shell — one material, two shapes. At rest it hides as
          the notch's straight body, parked behind the molded silhouette;
          on hold it IS the hand: the shared layoutId stretches the shell
          out into the picker panel (bounds and radius both morph), and
          folds it back into the notch when the hand closes. The two
          shapes swap instantly (no exit crossfade) so the ink stays
          solid through the whole morph. */}
      {open ? (
          <motion.div
            key="panel"
            layoutId="notch-hand-shell"
            role="listbox"
            aria-label="Suggested things to say"
            className="absolute shadow-[0_18px_44px_-18px_rgba(10,8,14,0.65)]"
            style={{
              right: 40,
              top: (120 - (n * ROW_STEP + PANEL_PAD * 2)) / 2,
              background: ORB_INK,
              borderRadius: ROW_STEP / 2 + PANEL_PAD,
              padding: PANEL_PAD,
            }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            {/* Cargo develops just after the shell leads the morph. */}
            <motion.div
              className="relative flex flex-col items-stretch"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.07, duration: 0.18 } }}
            >
              {/* The thumb — solid white, stretching toward the drag and
                  snapping to the next row, a perfect stadium at rest. */}
              <motion.div
                aria-hidden="true"
                className="absolute inset-x-0 rounded-full bg-white"
                initial={false}
                animate={{ top: thumbTop, height: ROW_STEP + stretch }}
                transition={{ type: 'spring', stiffness: 460, damping: 27 }}
              />
              {suggestions.map((u, i) => (
                <motion.button
                  key={u.text}
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  onClick={() => sticky && commit(i)}
                  className="relative flex items-center justify-center whitespace-nowrap rounded-full px-4 text-[13px] font-medium tracking-[-0.01em] outline-none select-none"
                  style={{ height: ROW_STEP, cursor: sticky ? 'pointer' : 'default' }}
                  initial={false}
                  animate={{
                    color: i === active ? '#17141b' : 'rgba(245,242,250,0.55)',
                    scale: i === active ? 1 : 0.96,
                  }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                >
                  &ldquo;{u.text}&rdquo;
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
      ) : (
          <motion.div
            key="stub"
            layoutId="notch-hand-shell"
            aria-hidden="true"
            className="absolute"
            style={{
              left: 4,
              right: 0,
              top: 26,
              bottom: 26,
              background: '#131117',
              borderRadius: 10,
            }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          />
      )}

      {/* The notch silhouette + cargo — the gesture host. It fades as the
          shell morphs out (the notch became the hand) and develops back
          when the hand folds; pointer capture keeps the live drag on it
          even while invisible. */}
      <motion.button
        type="button"
        aria-label={'Suggestions \u2014 hold for the hand'}
        aria-expanded={open}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        className="absolute inset-0 outline-none select-none touch-none"
        style={{ cursor: disabled ? 'default' : 'pointer' }}
        initial={false}
        animate={{ opacity: open ? 0 : 1 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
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
        <span className="absolute inset-y-0 right-0 left-1 flex flex-col items-center justify-center gap-[7px]">
          <SparkGlyph />
          <span className="flex flex-col items-center gap-1.5">
            {suggestions.map((u, i) => (
              <span
                key={u.text}
                className={`h-[2px] rounded-full transition-all duration-300 ${
                  i === lit ? 'w-4 bg-white' : 'w-2.5 bg-white/35'
                }`}
              />
            ))}
          </span>
        </span>
      </motion.button>
    </div>
  )
}

/* ── The stage ────────────────────────────────────────────────────────── */

export function ChatSuggestionStage({ variant }: { variant: ChatSuggestionVariant }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [statusIdx, setStatusIdx] = useState(0)
  // Replay counter — keys the card/stream so every entry replays fresh.
  const [runIdx, setRunIdx] = useState(0)
  // The in-flight exchange (set at commit; the card streams its reply).
  const [current, setCurrent] = useState<UtteranceSuggestion>(SUGGESTIONS[0])
  // The edge notch's armed prompt — the lit dash at rest.
  const [cursor, setCursor] = useState(0)
  // The hand is up — a quiet veil focuses the moment.
  const [handUp, setHandUp] = useState(false)
  // Seed one settled exchange so the surface reads as a conversation.
  const [turns, setTurns] = useState<Turn[]>([
    { id: 1, role: 'user', text: 'Any great Thai food around here?' },
    {
      id: 2,
      role: 'assistant',
      text: 'Farmhouse Kitchen Thai Cuisine is the standout \u2014 4.7 stars across 1,288 reviews, half a mile from you.',
    },
  ])

  const timers = useRef<number[]>([])
  const levelRef = useRef(0)
  const threadRef = useRef<HTMLDivElement>(null)

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  // The thread keeps its latest turn in view.
  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [turns, phase])

  /** The reply has had its moment — land it in the thread and settle. */
  const settle = (reply: string) => {
    clearTimers()
    setTurns((t) => [...t, { id: t.length + 1, role: 'assistant', text: reply }])
    setPhase('idle')
    setRunIdx((i) => i + 1)
  }

  /** A suggestion committed — the words travel the same road as speech. */
  const run = (u: UtteranceSuggestion) => {
    if (phase !== 'idle') return
    clearTimers()
    setCurrent(u)
    setTurns((t) => [...t, { id: t.length + 1, role: 'user', text: u.text }])
    setStatusIdx(0)
    setPhase('working')

    // Walk the status beats, then present the reply.
    let at = 0
    STATUS_LINES.forEach((line, i) => {
      at += line.holdMs
      if (i < STATUS_LINES.length - 1) {
        timers.current.push(window.setTimeout(() => setStatusIdx(i + 1), at))
      }
    })
    timers.current.push(
      window.setTimeout(() => {
        setPhase('reply')
        // Stream + reading hold, then melt back into the thread.
        const words = u.reply.split(/\s+/).length
        const streamMs = STREAM_START_MS + words * STREAM_WORD_MS
        timers.current.push(window.setTimeout(() => settle(u.reply), streamMs + READ_HOLD_MS))
      }, at),
    )
  }

  const glyphStatus: VoiceStatus =
    phase === 'working' ? 'thinking' : phase === 'reply' ? 'responding' : 'idle'

  const working = phase === 'working'
  const replying = phase === 'reply'
  const statusLine = STATUS_LINES[statusIdx].text

  return (
    <div className="relative flex min-h-0 flex-1 flex-col px-4 pt-[var(--safe-top)] pb-[calc(var(--safe-bottom)+20px)]">
      {/* The thread — settled turns only; the live exchange plays out in
          the chip/card airspace above the dock. */}
      <div
        ref={threadRef}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pt-6 pb-40"
        style={{ scrollbarWidth: 'none' }}
      >
        {turns.map((turn) =>
          turn.role === 'user' ? (
            <motion.div
              key={turn.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="max-w-[78%] self-end rounded-[20px] rounded-br-[6px] bg-ink px-4 py-2.5 text-[15px] leading-snug text-white"
            >
              {turn.text}
            </motion.div>
          ) : (
            <motion.p
              key={turn.id}
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.4, ease: EASE }}
              className="max-w-[92%] self-start text-[15px] leading-[1.5] text-ink"
            >
              {turn.text}
            </motion.p>
          ),
        )}
      </div>

      {/* The focus veil — the thread recedes while the hand is up. */}
      <AnimatePresence>
        {handUp && (
          <motion.div
            key="veil"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 z-30 bg-white/60 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      {/* The edge notch — the suggestion hand, molded into the frame. */}
      {variant === 'edge' && (
        <SuggestionNotch
          suggestions={SUGGESTIONS}
          cursor={cursor}
          disabled={phase !== 'idle'}
          onCommit={(i) => {
            setCursor(i)
            run(SUGGESTIONS[i])
          }}
          onOpenChange={setHandUp}
        />
      )}

      {/* Dock + chip airspace. z-40 keeps it over the ambient wash. */}
      <div className="relative z-40 flex flex-col items-center">
        {/* ── The hint slot — the dial variant's resting line, or the
              working status chip once a run is in flight ─────────────── */}
        <div className="flex min-h-[46px] items-end justify-center pb-2">
          <AnimatePresence mode="popLayout">
            {working && (
              <motion.div
                key="chip"
                layout
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                style={{ borderRadius: 9999, background: ORB_INK }}
                className="flex items-center px-5 py-2.5 shadow-[0_12px_32px_-12px_rgba(20,16,28,0.55)]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <ShimmerText key={statusLine} text={statusLine} onInk />
                </AnimatePresence>
              </motion.div>
            )}
            {variant === 'dial' && phase === 'idle' && (
              <motion.div
                key="dial"
                initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
                transition={{ duration: 0.32, ease: EASE }}
                className="flex justify-center"
              >
                <UtteranceDial
                  utterances={SUGGESTIONS}
                  onCommit={run}
                  onOpenChange={setHandUp}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── The dock row — aux discs hung off center, orb between ── */}
        <div className="relative flex items-center justify-center" style={{ height: ORB_SIZE }}>
          <AnimatePresence>
            {!replying && (
              <motion.button
                key="aux-plus"
                type="button"
                aria-label="New"
                className="absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full shadow-[0_10px_26px_-10px_rgba(20,16,28,0.55)] outline-none"
                style={{
                  width: AUX_SIZE,
                  height: AUX_SIZE,
                  background: ORB_INK,
                  right: `calc(50% + ${ORB_SIZE / 2 + AUX_GAP}px)`,
                }}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              >
                <PlusGlyph />
              </motion.button>
            )}
            {!replying && (
              <motion.button
                key="aux-keys"
                type="button"
                aria-label="Type instead"
                className="absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full shadow-[0_10px_26px_-10px_rgba(20,16,28,0.55)] outline-none"
                style={{
                  width: AUX_SIZE,
                  height: AUX_SIZE,
                  background: ORB_INK,
                  left: `calc(50% + ${ORB_SIZE / 2 + AUX_GAP}px)`,
                }}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              >
                <KeyboardGlyph />
              </motion.button>
            )}
          </AnimatePresence>

          {/* The orb — tapping it speaks the armed suggestion, so the
              stage stays alive wherever you press. */}
          <motion.button
            type="button"
            aria-label={
              working ? statusLine : `Say \u201C${SUGGESTIONS[cursor].text}\u201D`
            }
            onClick={() => run(SUGGESTIONS[cursor])}
            className="relative flex items-center justify-center overflow-hidden shadow-[0_14px_36px_-14px_rgba(20,16,28,0.6)] outline-none select-none"
            style={{
              borderRadius: 9999,
              background: ORB_INK,
              width: ORB_SIZE,
              height: ORB_SIZE,
            }}
            whileTap={phase === 'idle' ? { scale: 0.95 } : undefined}
          >
            <VoiceGlyph status={glyphStatus} levelRef={levelRef} size={30} />
          </motion.button>
        </div>
      </div>

      {/* ── The reply card — blooms from the dock (10B's grammar), melts
            after the read, and the turn lands in the thread ──────────── */}
      <AnimatePresence>
        {replying && (
          <motion.div
            key={`card-${runIdx}`}
            initial={{ opacity: 1, scale: 0.3, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: 0.92,
              y: 14,
              transition: { duration: 0.26, ease: 'easeOut' },
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="absolute inset-x-4 bottom-[calc(var(--safe-bottom)+16px)] z-50 overflow-hidden shadow-[0_28px_70px_-24px_rgba(10,8,14,0.7)]"
            style={{
              borderRadius: 32,
              background: ORB_INK,
              maxHeight: '38%',
              transformOrigin: '50% 82%',
            }}
          >
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => settle(current.reply)}
              className="absolute top-3.5 right-3.5 z-10 flex size-9 items-center justify-center rounded-full outline-none transition-opacity active:opacity-60"
            >
              <CloseGlyph />
            </button>
            <motion.div
              className="px-6 pt-5 pb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.12, duration: 0.25 } }}
            >
              <div className="flex justify-center pb-3">
                <VoiceGlyph status="responding" levelRef={levelRef} size={34} />
              </div>
              <StreamedText key={`reply-${runIdx}`} text={current.reply} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
