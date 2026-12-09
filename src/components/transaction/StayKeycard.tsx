/**
 * 2I — the stay-booking payment moment as a physical scene, after Airbnb's
 * 3D card payment animation (60fps shot airbnb-3d-card-payment-animation),
 * translated to the hotel domain: the payment terminal becomes a hotel
 * door lock, and paying becomes entry.
 *
 * The polish strategy is the shot's own: the scene is a PRE-RENDERED 3D
 * illustration (soft clay render of a door fragment, keycard lock, lever
 * handle, and a potted flower for charm — /stay-keycard/scene.jpg), and
 * the motion rides on top in DOM:
 *
 *   The rendered keycard (/stay-keycard/card.png, keyed to transparency)
 *   floats in over the lock, slides down into the slot on its top edge
 *   (a clip window whose bottom edge sits exactly on the rendered slot
 *   mouth), and stays in — the shot's card-into-terminal. A red ring
 *   draws itself on the lock's screen while the charge is reviewed and
 *   the scene wiggles once, impatient. On approval the ring turns green
 *   and a check draws: paid, and in. The scene slides up and fades as the
 *   confirmation ticket springs up from the bottom with a Done button.
 *
 * Why it works (the shot's logic): the charge is the moment of highest
 * anxiety, and giving it a physical token — a card entering a machine, a
 * light deciding — makes the digital wait tangible. The rendered artwork
 * carries the premium feel; the motion stays modest and springy.
 *
 * The card is deliberately generic — no hotel name, just a white card
 * with a stripe and insert arrows — since a real build can't render
 * per-property art onto the key.
 *
 * Params from the shot: timing medium · easing spring · springiness subtle
 * · stagger subtle · direction up, fade.
 */
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { HotelTicket } from './ReceiptGalleryTicket'

const EASE = [0.32, 0.72, 0, 1] as const

/** The sequence's phases, advanced on a fixed clock (system event — the
    shot's trigger — so the scene plays itself like the splash does). */
type Phase = 'enter' | 'insert' | 'verify' | 'success' | 'confirm'

/** The clock. Medium timing per the shot: the card gets a beat to hover,
    the red ring gets long enough to feel like a decision, the green beat
    lands and holds before the handoff. */
const T: Record<Exclude<Phase, 'enter'>, number> = {
  insert: 1000,
  verify: 1600,
  success: 3500,
  confirm: 4400,
}

/** Reduced motion: the story in stills — each state shown briefly, no
    loops, no wiggle, same destinations. */
const T_REDUCED: Record<Exclude<Phase, 'enter'>, number> = {
  insert: 250,
  verify: 550,
  success: 1150,
  confirm: 1750,
}

/* ── Scene map — where things live inside the rendered illustration.
   The scene ships at 1024² and displays at SCENE px; every coordinate
   below is in display space (source px × SCENE / 1024). ────────────── */

const SCENE = 380
/** The slot mouth on the lock's top edge — the card's destination. */
const SLOT = { x: 167, y: 104, angle: -10 }
/** The card's own baked lean in the render — countered so the window's
    rotation alone decides the insert axis. */
const CARD_TILT_FIX = 8
/** The lock's dark glossy screen — the ring/check overlay's seat. */
const SCREEN = { x: 182, y: 161 }
/** The rendered card's display size (source 520×810, keyed PNG) — sized
    to the rendered slot, a touch wider than its mouth. */
const CARD_W = 58
const CARD_H = 90
/** How far the card drops past the slot's mouth — a stub stays out. */
const INSERT_Y = 64

/* ── The stage ────────────────────────────────────────────────────────── */

function Stage({ onReplay }: { onReplay: () => void }) {
  const [phase, setPhase] = useState<Phase>('enter')
  const reduced = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useEffect(() => {
    const clock = reduced ? T_REDUCED : T
    const ids = (Object.entries(clock) as [Exclude<Phase, 'enter'>, number][]).map(
      ([p, ms]) => window.setTimeout(() => setPhase(p), ms),
    )
    return () => ids.forEach(clearTimeout)
  }, [reduced])

  const inserted = phase !== 'enter'
  const verifying = phase === 'verify'
  const approved = phase === 'success' || phase === 'confirm'
  const confirmed = phase === 'confirm'

  return (
    <div className="relative flex min-h-0 flex-1 flex-col pt-[var(--safe-top)] pb-[calc(var(--safe-bottom)+24px)]">
      {/* ── The processing scene — illustration, card, status line. Lifts
          up and fades as one piece when the confirmation takes the frame
          (the shot's slide-up-and-fade handoff). ── */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-6"
        animate={confirmed ? { opacity: 0, y: -90, filter: 'blur(8px)' } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* The diorama — scene, overlay and card wiggle as one object (in
            the shot the card is inside the terminal when it shakes). */}
        <motion.div
          className="relative"
          style={{ width: SCENE, height: SCENE }}
          animate={verifying && !reduced ? { rotate: [0, 0, -1.4, 1.6, -0.9, 0] } : { rotate: 0 }}
          transition={
            verifying
              ? { duration: 1.7, times: [0, 0.5, 0.62, 0.74, 0.87, 1], ease: 'easeInOut' }
              : { duration: 0.3 }
          }
        >
          {/* The rendered scene — door fragment, lock, handle, flower. */}
          <img
            src="/stay-keycard/scene.jpg"
            alt=""
            draggable={false}
            width={SCENE}
            height={SCENE}
            className="pointer-events-none absolute inset-0 select-none"
            style={{
              display: 'block',
              // The illustration is on pure white; multiply lets the app's
              // soft ambient breathe through it instead of a white slab.
              mixBlendMode: 'multiply',
            }}
          />

          {/* The keycard — above the scene (it floats toward the viewer),
              riding a clip window whose bottom edge lies on the rendered
              slot mouth (rotated to its angle), so dropping past the edge
              reads as entering the lock. */}
          <div
            className="pointer-events-none absolute overflow-hidden"
            style={{
              left: SLOT.x - 45,
              top: SLOT.y - 150,
              width: 90,
              height: 150,
              transform: `rotate(${SLOT.angle}deg)`,
              transformOrigin: '50% 100%',
            }}
          >
            <motion.div
              className="absolute"
              style={{ left: (90 - CARD_W) / 2, bottom: 0 }}
              initial={{ y: -120, opacity: 0 }}
              animate={
                inserted
                  ? // The slide-in — gravity with a soft catch at the end.
                    reduced
                    ? { y: INSERT_Y, opacity: 1 }
                    : { y: [-28, INSERT_Y + 4, INSERT_Y], opacity: 1 }
                  : // The hover — floated in on a spring, bobbing gently.
                    { y: -28, opacity: 1 }
              }
              transition={
                inserted
                  ? { duration: 0.5, times: [0, 0.72, 1], ease: [0.55, 0, 0.7, 0.6] }
                  : { type: 'spring', stiffness: 210, damping: 22 }
              }
            >
              <motion.div
                animate={!inserted && !reduced ? { y: [0, -6, 0] } : { y: 0 }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              >
                <img
                  src="/stay-keycard/card.png"
                  alt=""
                  draggable={false}
                  width={CARD_W}
                  height={CARD_H}
                  style={{
                    display: 'block',
                    transform: `rotate(${CARD_TILT_FIX}deg)`,
                    filter: 'drop-shadow(0 10px 10px rgba(14,12,17,0.25))',
                  }}
                />
              </motion.div>
            </motion.div>
          </div>

          {/* The lock's screen — the red ring draws while the charge is
              reviewed, then turns green and the check lands (the shot's
              exact loading-to-success grammar). */}
          <div
            className="absolute"
            style={{ left: SCREEN.x - 32, top: SCREEN.y - 32, width: 64, height: 64 }}
          >
            <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" style={{ transform: 'rotate(-98deg)' }}>
              {/* The ring's quiet track — sized inside the rendered screen. */}
              <circle cx="32" cy="32" r="12.5" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
              {/* The red draw — reviewing. */}
              <AnimatePresence>
                {verifying && (
                  <motion.circle
                    key="reviewing"
                    cx="32"
                    cy="32"
                    r="12.5"
                    stroke="#E8514D"
                    strokeWidth="3"
                    strokeLinecap="round"
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    initial={{ pathLength: 0 }}
                    animate={reduced ? { pathLength: 0.9 } : { pathLength: [0, 0.92, 0] }}
                    transition={
                      reduced
                        ? { duration: 0.2 }
                        : { repeat: Infinity, duration: 1.5, ease: 'easeInOut' }
                    }
                  />
                )}
              </AnimatePresence>
              {/* The green yes. */}
              <AnimatePresence>
                {approved && (
                  <motion.g key="approved" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <motion.circle
                      cx="32"
                      cy="32"
                      r="12.5"
                      stroke="#3BB273"
                      strokeWidth="3"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.32, ease: 'easeOut' }}
                    />
                  </motion.g>
                )}
              </AnimatePresence>
            </svg>
            {/* The check — drawn unrotated so it reads upright. */}
            <AnimatePresence>
              {approved && (
                <motion.svg
                  key="check"
                  className="absolute inset-0"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20, delay: 0.18 }}
                >
                  <motion.path
                    d="M26.5 32.5 30.5 36.5 38 27.5"
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.22, duration: 0.3, ease: 'easeOut' }}
                  />
                </motion.svg>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* The status line — the shot's "Reviewing payment details", with
            the booking named under it. Swaps to the approval the moment
            the ring goes green. */}
        <div className="flex h-12 flex-col items-center justify-start">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={approved ? 'approved' : 'reviewing'}
              initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
              transition={{ duration: 0.32, ease: EASE }}
              className="text-[15px] font-medium tracking-[-0.01em] text-ink"
            >
              {approved ? 'Payment confirmed' : 'Reviewing payment details\u2026'}
            </motion.p>
          </AnimatePresence>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="mt-1.5 text-[12px] text-ink-secondary"
          >
            Hotel Healdsburg · Jul 25 – 27 · $684 total
          </motion.p>
        </div>
      </motion.div>

      {/* ── The confirmation — springs up from the bottom as the scene
          clears (subtle stagger: headline, ticket, Done). ── */}
      {confirmed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-4">
          <motion.p
            initial={{ opacity: 0, y: 90 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 26, delay: 0.08 }}
            className="text-[21px] font-semibold tracking-[-0.02em] text-ink"
          >
            Your stay is confirmed!
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 130 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 230, damping: 26, delay: 0.16 }}
            // The ticket at reading scale — height reserved at the scaled
            // size so the column spaces true.
            className="w-[340px] origin-top scale-[0.62]"
            style={{ height: 530 * 0.62 }}
          >
            <HotelTicket index={-1} />
          </motion.div>
          <motion.button
            type="button"
            onClick={onReplay}
            initial={{ opacity: 0, y: 110 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 26, delay: 0.24 }}
            whileTap={{ scale: 0.96 }}
            className="rounded-full bg-ink px-10 py-3.5 text-[14px] font-semibold text-white outline-none"
          >
            Done
          </motion.button>
        </div>
      )}
    </div>
  )
}

/** The prototype — plays on mount; Done runs it again (the stage remounts
    fresh, same as the splash's replay). */
export function StayKeycard() {
  const [generation, setGeneration] = useState(0)
  return <Stage key={generation} onReplay={() => setGeneration((g) => g + 1)} />
}
