/**
 * UtteranceDial — the dock's resting hint turned into a contextual
 * suggestion surface. Voice-first discovery without new chrome: the one
 * text line the dock already owns cycles through speakable prompts
 * (phrased as things you'd say, not actions), and the line itself is the
 * control.
 *
 *   Tap — commit the showing utterance, as if you'd spoken it.
 *   Press and hold — the full hand expands upward as a vertical dial
 *   (after ChatGPT's intelligence picker, 60fps shot
 *   chatgpt-intelligence-picker-long-press-slider-interaction): a soft
 *   highlight thumb sits on the current row, stretches elastically toward
 *   a vertical drag, and snaps row to row with a subtle spring. Release
 *   on a row commits it; release without dragging leaves the dial open
 *   for a tap. Tap away and it folds.
 *
 *   Backing out — slide off the hand and the thumb lets go: past the top
 *   row, back down past the bottom row, or out either side. Every row
 *   sits back, and a release there folds the dial with nothing sent.
 *   Slide back on before letting go and the thumb picks the nearest row
 *   up again. A press outside the open dial only folds it — it never
 *   also lands on whatever sat underneath.
 *
 * The dial lives in the hint slot's airspace — it rises from the line and
 * folds back into it, so the dock's silhouette never changes.
 */
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

/** A speakable prompt and the demo's scripted reply to it. */
export type UtteranceSuggestion = { text: string; reply: string }

/** Rest cycle beat — slow enough to read, quick enough to feel alive. */
const CYCLE_MS = 4500
/** Hold threshold that opens the dial (shorter than the orb's 450ms
    walkie-talkie hold — the line is a lighter commitment). */
const HOLD_OPEN_MS = 300
/** Row pitch in the dial column. */
const ROW_STEP = 36
/** Drag past this (px) and release commits; under it the dial stays open. */
const DRAG_COMMIT_PX = 8
/** Travel (in rows) past either end row that lets the thumb go — the same
    half-way point that snaps it between rows, aimed at a row that isn't
    there. 18px beyond the first or last row. */
const CANCEL_OVERTRAVEL = 0.5
/** How far (px) past the column's left or right edge the finger slides
    before the thumb lets go. Wide enough that a thumb's natural arc on a
    vertical scrub stays on the hand. */
const CANCEL_SIDE_PX = 24

const EASE = [0.32, 0.72, 0, 1] as const

/** Eat the rest of a press the dial has already used up — its release and
    the click that would follow — so folding the hand is all it does. */
function swallowRestOfPress() {
  const types = ['pointerup', 'mousedown', 'mouseup', 'touchend', 'click'] as const
  let timer = 0
  const stop = () => {
    window.clearTimeout(timer)
    types.forEach((t) => document.removeEventListener(t, eat, true))
    document.removeEventListener('pointercancel', stop, true)
  }
  const eat = (e: Event) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'click') stop()
    // A press that turned into a drag never clicks — stand down shortly
    // after the release either way.
    else if (e.type === 'pointerup') timer = window.setTimeout(stop, 400)
  }
  types.forEach((t) => document.addEventListener(t, eat, true))
  document.addEventListener('pointercancel', stop, true)
}

export function UtteranceDial({
  utterances,
  onCommit,
  onOpenChange,
}: {
  utterances: UtteranceSuggestion[]
  onCommit: (u: UtteranceSuggestion) => void
  /** The dial rose / folded — the host raises its focus veil behind it. */
  onOpenChange?: (open: boolean) => void
}) {
  /** Which prompt the resting line shows. */
  const [cursor, setCursor] = useState(0)
  const [open, setOpen] = useState(false)
  /** Continuous row position while the hold-drag is live. Unclamped, so
      travel past either end row reads as sliding off the hand. */
  const [frac, setFrac] = useState(0)
  /** The finger is still on the hand. Slid off it, the thumb lets go and
      a release sends nothing. */
  const [armed, setArmed] = useState(true)
  /** Released without dragging — the dial stays up for a tap. */
  const [sticky, setSticky] = useState(false)

  const n = utterances.length
  const active = Math.max(0, Math.min(n - 1, Math.round(frac)))

  // The hold-drag gesture's live state.
  const press = useRef<{
    timer: number
    startY: number
    moved: boolean
    armed: boolean
  } | null>(null)
  /** The dial column — its edges are the hand's sides. */
  const columnRef = useRef<HTMLDivElement>(null)

  // Mirror the dial's openness to the host (and fold the veil with the
  // dial when this unmounts — commits swap the slot's content away).
  const onOpenChangeRef = useRef(onOpenChange)
  onOpenChangeRef.current = onOpenChange
  useEffect(() => {
    onOpenChangeRef.current?.(open)
    return () => onOpenChangeRef.current?.(false)
  }, [open])

  // Rest cycle — paused while the dial is up.
  useEffect(() => {
    if (open || n < 2) return
    const id = window.setInterval(() => setCursor((c) => (c + 1) % n), CYCLE_MS)
    return () => clearInterval(id)
  }, [open, n])

  const fold = () => {
    setOpen(false)
    setSticky(false)
  }

  // Sticky dial: any press outside folds it — and that is all the press
  // does. It's taken before it reaches whatever sat under it (a row, a
  // doorway, the orb), so backing out can never trigger something else.
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!(open && sticky)) return
    const onPress = (e: PointerEvent) => {
      if (rootRef.current?.contains(e.target as Node)) return
      e.preventDefault()
      e.stopPropagation()
      swallowRestOfPress()
      fold()
    }
    document.addEventListener('pointerdown', onPress, true)
    return () => document.removeEventListener('pointerdown', onPress, true)
  }, [open, sticky])

  const commit = (i: number) => {
    setCursor(i)
    fold()
    onCommit(utterances[i])
  }

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (sticky) return // the rows carry their own taps now
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = { timer: 0, startY: e.clientY, moved: false, armed: true }
    p.timer = window.setTimeout(() => {
      setFrac(cursor)
      setArmed(true)
      setOpen(true)
    }, HOLD_OPEN_MS)
    press.current = p
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const p = press.current
    if (!p || !open) return
    const dy = p.startY - e.clientY // up is positive — rows climb upward
    const next = cursor + dy / ROW_STEP
    // Off the hand: half a row past either end row, or out past the
    // column's sides. The thumb is the finger's proxy, so the ends are
    // measured in travel and the sides against the column itself.
    const box = columnRef.current?.getBoundingClientRect()
    const offEnd = next < -CANCEL_OVERTRAVEL || next > n - 1 + CANCEL_OVERTRAVEL
    const offSide =
      !!box &&
      (e.clientX < box.left - CANCEL_SIDE_PX || e.clientX > box.right + CANCEL_SIDE_PX)
    p.armed = !(offEnd || offSide)
    // Leaving the hand counts as a move — come back on and release picks.
    if (Math.abs(dy) > DRAG_COMMIT_PX || !p.armed) p.moved = true
    setFrac(next)
    setArmed(p.armed)
  }

  const onPointerUp = () => {
    const p = press.current
    press.current = null
    if (!p) return
    window.clearTimeout(p.timer)
    if (!open) {
      commit(cursor) // released before the hold landed — a tap
    } else if (!p.armed) {
      fold() // slid off the hand — put away, nothing sent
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
    fold()
  }

  /** Thumb geometry — the highlight rides the active row and leans
      elastically toward the drag before snapping (spring does the snap).
      Past an end row it leans the same way toward the way out, then lets
      go. In the column, row i sits (n-1-i) steps from the top. */
  const lean = Math.max(-0.5, Math.min(0.5, frac - active)) // toward the next row
  const stretch = Math.min(Math.abs(lean) * 26, 13)
  const thumbTop = (n - 1 - active) * ROW_STEP - (lean > 0 ? stretch : 0)

  return (
    <div ref={rootRef} className="relative flex justify-center">
      {/* The dial — the full hand, risen out of the line's airspace. */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="dial"
            role="listbox"
            aria-label="Suggested things to say"
            initial={{ opacity: 0, y: 16, scale: 0.94, filter: 'blur(6px)' }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              transition: { type: 'spring', stiffness: 360, damping: 28 },
            }}
            exit={{
              opacity: 0,
              y: 12,
              scale: 0.96,
              filter: 'blur(4px)',
              transition: { duration: 0.18, ease: EASE },
            }}
            className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2"
            style={{ transformOrigin: '50% 100%' }}
          >
            <div ref={columnRef} className="relative flex flex-col-reverse items-stretch">
              {/* The thumb — a quiet highlight that stretches toward the
                  drag and snaps to the next row with a subtle spring. Slid
                  off the hand it lets go (fades out, every row sits back);
                  slid back on it picks the nearest row up again. */}
              <motion.div
                aria-hidden="true"
                className="absolute inset-x-0 rounded-full bg-[#17141b]/8"
                initial={false}
                animate={{
                  top: thumbTop,
                  height: ROW_STEP + stretch,
                  opacity: armed ? 1 : 0,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 460,
                  damping: 27,
                  opacity: { duration: 0.14, ease: 'easeOut' },
                }}
              />
              {utterances.map((u, i) => (
                <motion.button
                  key={u.text}
                  type="button"
                  role="option"
                  aria-selected={armed && i === active}
                  onClick={() => sticky && commit(i)}
                  className="relative flex items-center justify-center whitespace-nowrap rounded-full px-4 text-[13px] font-medium tracking-[-0.01em] outline-none select-none"
                  style={{ height: ROW_STEP, cursor: sticky ? 'pointer' : 'default' }}
                  initial={false}
                  animate={{
                    color: armed && i === active ? '#0d0d0d' : '#969696',
                    scale: armed && i === active ? 1 : 0.96,
                  }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                >
                  &ldquo;{u.text}&rdquo;
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The resting line — the hint slot's one text element, now alive.
          It keeps its seat (and holds the slot's height) while the dial is
          up, just faded so the column owns the moment. */}
      <motion.button
        type="button"
        aria-label={`Say \u201C${utterances[cursor]?.text}\u201D \u2014 hold for more`}
        aria-expanded={open}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        className="flex cursor-pointer items-center justify-center gap-1.5 outline-none select-none touch-none"
        initial={false}
        animate={{ opacity: open ? 0 : 1 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={utterances[cursor]?.text}
            initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
            transition={{ duration: 0.32, ease: EASE }}
            className="max-w-[300px] text-center text-[13px] font-medium tracking-[-0.01em] text-ink-secondary"
          >
            &ldquo;{utterances[cursor]?.text}&rdquo;
          </motion.span>
        </AnimatePresence>
        {/* The affordance — a quiet disc holding the chevron (the dial
            thumb's own material), enough body to read as "there's more
            above this line" without becoming new chrome. */}
        <span
          aria-hidden="true"
          className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[#17141b]/8"
        >
          <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
            <path
              d="M2 6.5 5 3.5 8 6.5"
              stroke="#636363"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </motion.button>
    </div>
  )
}
