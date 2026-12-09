/**
 * ChatFeedbackStage — the agent's working-feedback moment, isolated: the
 * status chip that rides above the dock while the agent works ("Understanding
 * your request…" → "Creating a plan…" → "Working on it…") and the reply
 * surface it resolves into. Four presentations of the same arc, switched by
 * `variant`:
 *
 *   frost — the baseline: a white frosted chip with shimmering status copy;
 *           the dark reply card fades in on its own (the material jump).
 *   bloom — the chip wears the card's own ink, and the card blooms out of it
 *           (scale 0.3 → 1 from a bottom-biased origin) so the pair reads as
 *           one object growing.
 *   morph — a true shared element: the chip IS the card. The ink pill
 *           stretches into the reply surface via layoutId, radius and all.
 *   dock  — the status never leaves the dock: the orb capsule stretches into
 *           a stadium carrying the copy, then the capsule itself becomes the
 *           card — and folds back into the orb when the reply lands.
 *
 * Every run is scripted: tap the orb to ask, the status lines cycle, the
 * reply streams word by word, holds for a beat, then melts and lands in the
 * thread as a settled turn. Runs cycle through the script list, so repeated
 * taps walk different exchanges.
 */
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { VoiceGlyph } from '../voice/VoiceGlyph'
import type { VoiceStatus } from '../voice/useVoiceInput'

export type ChatFeedbackVariant = 'frost' | 'bloom' | 'morph' | 'dock'

const EASE = [0.32, 0.72, 0, 1] as const

/** The dock's dark material — the voice orb's ink. */
const ORB_INK = '#17141b'
const ORB_SIZE = 72
const AUX_SIZE = 43
const AUX_GAP = 16
/** The in-dock stadium (variant 'dock') — height stays ORB_SIZE. */
const STADIUM_W = 300

/** Status beats while the agent works, in order. */
const STATUS_LINES = [
  { text: 'Understanding your request\u2026', holdMs: 1150 },
  { text: 'Creating a plan\u2026', holdMs: 1050 },
  { text: 'Working on it\u2026', holdMs: 1500 },
]

/** Per-word reveal pace for the streamed reply. */
const STREAM_WORD_MS = 72
/** Lead-in before the first word. */
const STREAM_START_MS = 350
/** Reading hold after the last word, before the card melts. */
const READ_HOLD_MS = 2600

/** Scripted exchanges — runs cycle through these. */
const SCRIPTS: { ask: string; reply: string }[] = [
  {
    ask: 'What are kid-friendly spots nearby?',
    reply:
      "I found 12 kid-friendly restaurants near you in Berkeley! Saul's Delicatessen is a great pick \u2014 high chairs, a kids menu, and fast service. Want me to book a table?",
  },
  {
    ask: 'Find me a good sandwich place',
    reply:
      'I found 20 sandwich restaurants near you in Berkeley! Sandwich Zone is a great option with a 4.2-star rating, located about half a mile away.',
  },
  {
    ask: 'Book dinner for 4 on Friday',
    reply:
      "Done \u2014 I'm holding 7:30 PM for 4 at Farmhouse Kitchen Thai Cuisine this Friday. Say the word and I'll confirm it.",
  },
]

type Turn = { id: number; role: 'user' | 'assistant'; text: string }

type Phase = 'idle' | 'working' | 'reply'

/** Shimmering status copy — a gradient sweep clipped to the text, italic
    like the source interaction. `onInk` flips the ramp light-on-dark. */
export function ShimmerText({ text, onInk }: { text: string; onInk: boolean }) {
  return (
    <motion.span
      key={text}
      initial={{ opacity: 0, y: 6, filter: 'blur(5px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -5, filter: 'blur(5px)' }}
      transition={{ duration: 0.26, ease: EASE }}
      className="text-[13px] font-medium italic whitespace-nowrap"
    >
      <motion.span
        className="bg-clip-text text-transparent"
        style={{
          backgroundImage: onInk
            ? 'linear-gradient(90deg, rgba(245,242,250,0.55) 0%, rgba(245,242,250,1) 50%, rgba(245,242,250,0.55) 100%)'
            : 'linear-gradient(90deg, #8c8c8c 0%, #cfcfcf 50%, #8c8c8c 100%)',
          backgroundSize: '200% 100%',
        }}
        animate={{ backgroundPosition: ['110% 0%', '-110% 0%'] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
      >
        {text}
      </motion.span>
    </motion.span>
  )
}

/** Word-by-word reveal — each word develops in with a soft blur, so the
    reply reads as being spoken rather than pasted. */
export function StreamedText({ text }: { text: string }) {
  const words = text.split(/\s+/)
  return (
    <p className="text-[15px] leading-[1.45] text-[#f5f2fa]">
      {words.map((w, i) => (
        <motion.span
          key={`${i}-${w}`}
          initial={{ opacity: 0, filter: 'blur(3px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{
            delay: (STREAM_START_MS + i * STREAM_WORD_MS) / 1000,
            duration: 0.3,
            ease: 'easeOut',
          }}
        >
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </p>
  )
}

export function PlusGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  )
}

export function KeyboardGlyph() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#ffffff"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.75" y="6" width="18.5" height="12.5" rx="2.6" />
      <path d="M6.4 9.6h.01M10.15 9.6h.01M13.9 9.6h.01M17.65 9.6h.01M6.4 12.4h.01M10.15 12.4h.01M13.9 12.4h.01M17.65 12.4h.01" />
      <path d="M8 15.2h8" />
    </svg>
  )
}

/** Reply-card dismiss X. */
export function CloseGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 3.5 12.5 12.5M12.5 3.5 3.5 12.5"
        stroke="rgba(245,242,250,0.8)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function ChatFeedbackStage({ variant }: { variant: ChatFeedbackVariant }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [statusIdx, setStatusIdx] = useState(0)
  const [runIdx, setRunIdx] = useState(0)
  // Seed one settled exchange so the surface reads as a conversation.
  const [turns, setTurns] = useState<Turn[]>([
    { id: 1, role: 'user', text: 'Any great Thai food around here?' },
    {
      id: 2,
      role: 'assistant',
      text: 'Farmhouse Kitchen Thai Cuisine is the standout \u2014 4.7 stars across 1,288 reviews, half a mile from you.',
    },
  ])

  const script = SCRIPTS[runIdx % SCRIPTS.length]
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
  const settle = () => {
    clearTimers()
    setTurns((t) => [...t, { id: t.length + 1, role: 'assistant', text: script.reply }])
    setPhase('idle')
    setRunIdx((i) => i + 1)
  }

  const run = () => {
    if (phase !== 'idle') return
    clearTimers()
    setTurns((t) => [...t, { id: t.length + 1, role: 'user', text: script.ask }])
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
        const words = SCRIPTS[runIdx % SCRIPTS.length].reply.split(/\s+/).length
        const streamMs = STREAM_START_MS + words * STREAM_WORD_MS
        timers.current.push(window.setTimeout(settle, streamMs + READ_HOLD_MS))
      }, at),
    )
  }

  const glyphStatus: VoiceStatus =
    phase === 'working' ? 'thinking' : phase === 'reply' ? 'responding' : 'idle'

  const working = phase === 'working'
  const replying = phase === 'reply'
  // The dock stands down to a plain orb only in the 'dock' variant's working
  // stretch; elsewhere the chip carries the status and the orb just thinks.
  const stadium = variant === 'dock' && working

  const chipOnInk = variant !== 'frost'
  const statusLine = STATUS_LINES[statusIdx].text

  // The floating chip exists in every variant but 'dock'. In 'morph' it
  // carries the shared layoutId so the card is literally its next shape.
  const showChip = working && variant !== 'dock'

  return (
    <LayoutGroup>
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

        {/* Dock + chip airspace. z-40 keeps it over the ambient wash. */}
        <div className="relative z-40 flex flex-col items-center">
          {/* ── The status chip ─────────────────────────────────────── */}
          <div className="flex min-h-[46px] items-end justify-center pb-2">
            <AnimatePresence mode="popLayout">
              {showChip && (
                <motion.div
                  key="chip"
                  layout
                  layoutId={variant === 'morph' ? 'feedback-shell' : undefined}
                  initial={
                    variant === 'morph'
                      ? { opacity: 0 }
                      : { opacity: 0, y: 10, scale: 0.95 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    // The bloom and morph variants hand the material straight
                    // to the card — the chip steps aside fast so the growth
                    // reads as one object. Frost fades like any overlay.
                    variant === 'frost'
                      ? { opacity: 0, y: -6, transition: { duration: 0.22, ease: 'easeOut' } }
                      : { opacity: 0, transition: { duration: 0.1 } }
                  }
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  style={{
                    borderRadius: 9999,
                    ...(chipOnInk ? { background: ORB_INK } : {}),
                  }}
                  className={
                    chipOnInk
                      ? 'flex items-center px-5 py-2.5 shadow-[0_12px_32px_-12px_rgba(20,16,28,0.55)]'
                      : 'flex items-center border border-black/5 bg-white/75 px-5 py-2.5 shadow-[0_8px_30px_-8px_rgba(0,0,0,0.16)] backdrop-blur-md'
                  }
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <ShimmerText key={statusLine} text={statusLine} onInk={chipOnInk} />
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── The dock row — aux discs hung off center, capsule between ── */}
          <div className="relative flex items-center justify-center" style={{ height: ORB_SIZE }}>
            <AnimatePresence>
              {!stadium && !replying && (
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
              {!stadium && !replying && (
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

            {/* The capsule — orb at rest; the 'dock' variant stretches it
                into the status stadium, and hands its layoutId to the card
                when the reply presents (so the card grows out of the dock
                and folds back into it). */}
            {!(variant === 'dock' && replying) && (
              <motion.button
                type="button"
                aria-label={working ? statusLine : 'Ask the assistant'}
                onClick={run}
                layoutId={variant === 'dock' ? 'feedback-shell' : undefined}
                className="relative flex items-center justify-center overflow-hidden shadow-[0_14px_36px_-14px_rgba(20,16,28,0.6)] outline-none select-none"
                style={{ borderRadius: 9999, background: ORB_INK }}
                animate={{ width: stadium ? STADIUM_W : ORB_SIZE, height: ORB_SIZE }}
                whileTap={phase === 'idle' ? { scale: 0.95 } : undefined}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              >
                <span className="pointer-events-none flex items-center gap-2.5 px-4">
                  <VoiceGlyph status={glyphStatus} levelRef={levelRef} size={30} />
                  {stadium && (
                    <span className="flex w-[196px] items-start">
                      <AnimatePresence mode="wait" initial={false}>
                        <ShimmerText key={statusLine} text={statusLine} onInk />
                      </AnimatePresence>
                    </span>
                  )}
                </span>
              </motion.button>
            )}
          </div>
        </div>

        {/* ── The reply card ──────────────────────────────────────────
            Absolute over the dock zone; each variant enters differently
            but they all melt the same way and land the turn in the thread. */}
        <AnimatePresence>
          {replying && (
            <motion.div
              key={`card-${runIdx}`}
              layoutId={variant === 'morph' || variant === 'dock' ? 'feedback-shell' : undefined}
              initial={
                variant === 'frost'
                  ? { opacity: 0, y: 12, scale: 0.97 }
                  : variant === 'bloom'
                    ? { opacity: 1, scale: 0.3, y: 14 }
                    : { opacity: 1 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 0.92,
                y: 14,
                transition: { duration: 0.26, ease: 'easeOut' },
              }}
              transition={
                variant === 'bloom'
                  ? { type: 'spring', stiffness: 260, damping: 26 }
                  : { type: 'spring', stiffness: 300, damping: 30 }
              }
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
                onClick={settle}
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
                <StreamedText key={`reply-${runIdx}`} text={script.reply} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  )
}
