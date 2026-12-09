/**
 * Dumbwaiter — the Airbnb switching-splash (60fps shot
 * airbnb-switching-splash) as a restaurant story with ACTING beats.
 *
 * The pattern from the shot's frames: the object rests on the PLAIN
 * background (no circle, no stage); an elliptical aperture exists only
 * for the transit; the swap is fast, tumbling, physical; the end state
 * is the story object alone. What makes it feel alive isn't the
 * geometry — it's that the objects behave like toys with weight.
 *
 * So this plays as a little three-act skit:
 *   1. The empty plate rests. The floor CRACKS open under it — the
 *      plate startles (a hop, a squash), tips forward to peer into
 *      the hole, and DIVES — tipping steeper as it falls.
 *   2. The hole sits empty for a beat. Suspense.
 *   3. Dinner BURSTS up — overshooting high past the seat, swelling
 *      toward the camera, unwinding its tumble — hangs at the apex,
 *      then drops and lands with a dropped-lid WOBBLE, the food
 *      jiggling half a beat behind the porcelain. The aperture snaps
 *      shut and the plated evening is all that's left.
 *
 * The empty plate is radially symmetric, so a flat spin is invisible:
 * its fall is a TIP-dive (rotation reads as tilt against the crop).
 * The dinner's tumble reads through the food. No ring, no check, no
 * persistent circle — the confirmation is dinner.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { BADGE, HeroStage, useBlackKeyCutout } from './restaurantBits'

export const DW_T = {
  surfaceDelay: 0.65,
  /** The empty plate develops on the plain surface. */
  plateIn: 1.0,
  /** The floor cracks open — aperture in, plate startles. */
  crack: 2.0,
  /** The startle-hop → peer → dive, one continuous track. */
  startle: 2.05,
  diveDur: 0.68,
  /** The hole sits empty. Suspense. */
  // (gap: ~2.73 → 2.95)
  /** Dinner bursts up, hangs, lands with the wobble. */
  burst: 2.95,
  burstDur: 1.05,
  /** The food's secondary jiggle on touchdown. */
  jiggle: 3.6,
  /** The aperture snaps shut once dinner has landed. */
  shut: 3.65,
  /** The copy develops under the settling wobble. */
  textIn: 3.8,
} as const

const BC = BADGE / 2

/** The ephemeral aperture (badge-local): a circle in perspective,
    alive only between crack and shut. */
const RX = 106
const RY = 33
const PAD_Y = 168

/** The dish owns the stage: nearly the badge's full width, seated a
    touch low so the gap to the copy below stays tight. */
const PLATE = 188
const FOOD = 140
const SEAT_Y = 104

/** Fully below the aperture's lower arc — parked in the kitchen. */
const DOWN = 215

/** Headroom above the badge box so the burst's overshoot never hits
    the clip's top edge (the apex must swing free). */
const OVER = 64

/** The clip: a column from above the stage down to the aperture's
    centerline, closed by the ellipse's lower arc — the transit's crop. */
const CLIP_W = RX * 2
const CLIP_H = OVER + PAD_Y + RY
const CLIP = `path('M 0 0 H ${CLIP_W} V ${OVER + PAD_Y} A ${RX} ${RY} 0 0 1 0 ${OVER + PAD_Y} Z')`

export function Dumbwaiter() {
  const reduced = useReducedMotion() ?? false
  const plate = useBlackKeyCutout('/white-set/plate.jpg', { brightEdges: true, maxSize: 512 })
  const food = useBlackKeyCutout('/white-set/food.jpg', {
    brightEdges: false,
    maxSize: 512,
    hi: 40,
  })
  const T = DW_T

  const badge = (
    <div className="absolute inset-0">
      {/* The aperture: CRACKS open (fast, slight overshoot), holds for
          the transit, SNAPS shut after the landing. */}
      {!reduced && (
        <motion.div
          className="absolute rounded-[50%]"
          style={{
            left: BC - RX,
            top: PAD_Y - RY,
            width: RX * 2,
            height: RY * 2,
            background:
              'radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0) 72%)',
          }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{
            opacity: [0, 1, 1, 0],
            scale: [0.5, 1.05, 1, 0.82],
            transition: {
              delay: T.crack,
              duration: T.shut + 0.3 - T.crack,
              times: [
                0,
                0.18 / (T.shut + 0.3 - T.crack),
                (T.shut - T.crack) / (T.shut + 0.3 - T.crack),
                1,
              ],
              ease: ['easeOut', 'linear', 'easeIn'],
            },
          }}
        />
      )}

      {/* The transit shaft: everything here is cropped by the
          aperture's lower arc as it passes through. */}
      <div
        className="absolute"
        style={{ left: BC - RX, top: -OVER, width: CLIP_W, height: CLIP_H, clipPath: CLIP }}
      >
        {/* The empty plate: develops, startles when the floor opens,
            peers in, dives — tipping steeper as it falls. */}
        {!reduced && plate && (
          <motion.div
            className="absolute"
            style={{
              left: RX - PLATE / 2,
              top: OVER + SEAT_Y - PLATE / 2,
              width: PLATE,
              height: PLATE,
            }}
            initial={{ opacity: 0, scale: 0.92, y: 6 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: { delay: T.plateIn, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
            }}
          >
            {/* The skit: hop (squash), peer (tips forward — scaleY
                foreshortening, since a flat spin on a radially
                symmetric plate is invisible), DIVE edge-on. */}
            <motion.div
              className="size-full"
              animate={{
                y: [0, -13, -6, DOWN],
                scaleY: [1, 1.06, 0.88, 0.45],
                scaleX: [1, 1.04, 1, 0.96],
                rotate: [0, 1.5, -6, -20],
                filter: ['brightness(1)', 'brightness(1)', 'brightness(1)', 'brightness(0.3)'],
                transition: {
                  delay: T.startle,
                  duration: T.diveDur,
                  times: [0, 0.18, 0.36, 1],
                  ease: ['easeOut', 'easeInOut', [0.6, 0, 0.85, 0.5]],
                },
              }}
            >
              <img
                src={plate}
                alt=""
                draggable={false}
                className="absolute left-0 top-0 select-none"
                style={{
                  width: PLATE,
                  height: PLATE,
                  filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.5))',
                }}
              />
            </motion.div>
          </motion.div>
        )}

        {/* Dinner: bursts past the seat, swells toward the camera,
            hangs, drops — and WOBBLES like a dropped lid. */}
        {plate && (
          <motion.div
            className="absolute"
            style={{
              left: RX - PLATE / 2,
              top: OVER + SEAT_Y - PLATE / 2,
              width: PLATE,
              height: PLATE,
            }}
            initial={
              reduced
                ? { y: 0, rotate: 0, scale: 1, filter: 'brightness(1)' }
                : { y: DOWN, rotate: 300, scale: 0.9, filter: 'brightness(0.35)' }
            }
            animate={
              reduced
                ? { y: 0, rotate: 0, scale: 1, filter: 'brightness(1)' }
                : {
                    // Rise (fast, decelerating) → apex hang → fall →
                    // wobble: over-rotate past zero and rock back.
                    y: [DOWN, -38, -36, 0, -10, 0, -3, 0],
                    rotate: [300, -10, -8, 5, -3.5, 2, -1, 0],
                    scale: [0.9, 1.1, 1.09, 1, 1.03, 1, 1.01, 1],
                    filter: [
                      'brightness(0.35)',
                      'brightness(1)',
                      'brightness(1)',
                      'brightness(1)',
                      'brightness(1)',
                      'brightness(1)',
                      'brightness(1)',
                      'brightness(1)',
                    ],
                    transition: {
                      delay: T.burst,
                      duration: T.burstDur,
                      times: [0, 0.34, 0.46, 0.6, 0.72, 0.83, 0.92, 1],
                      ease: [
                        [0.16, 1, 0.3, 1],
                        'linear',
                        'easeIn',
                        'easeOut',
                        'easeIn',
                        'easeOut',
                        'easeInOut',
                      ],
                    },
                  }
            }
          >
            <img
              src={plate}
              alt=""
              draggable={false}
              className="absolute left-0 top-0 select-none"
              style={{
                width: PLATE,
                height: PLATE,
                filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.55))',
              }}
            />
            {/* The food: jiggles half a beat behind the porcelain. */}
            {food && (
              <motion.div
                className="absolute"
                style={{
                  left: (PLATE - FOOD) / 2,
                  top: (PLATE - FOOD) / 2,
                  width: FOOD,
                  height: FOOD,
                }}
                animate={
                  reduced
                    ? {}
                    : {
                        scale: [1, 0.95, 1.06, 0.98, 1],
                        y: [0, 2.5, -3, 1, 0],
                        transition: {
                          delay: T.jiggle,
                          duration: 0.45,
                          times: [0, 0.25, 0.55, 0.8, 1],
                          ease: 'easeOut',
                        },
                      }
                }
              >
                <img
                  src={food}
                  alt=""
                  draggable={false}
                  className="absolute left-0 top-0 select-none"
                  style={{
                    width: FOOD,
                    height: FOOD,
                    filter: 'drop-shadow(0 5px 9px rgba(20,16,28,0.5))',
                  }}
                />
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )

  return <HeroStage badge={badge} />
}
