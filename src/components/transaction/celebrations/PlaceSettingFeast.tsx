/**
 * Place Setting (Time Skip) — the fake ending whose twist is the
 * dinner itself.
 *
 * Act one is the con: the table assembles (whoa lean, crooked knife
 * tidying itself), the receipt copy develops below — "Reservation
 * confirmed", the works — and everything goes still. Done.
 *
 * Then the copy snaps away and time JUMPS: the meal develops onto the
 * plate. It vanishes in fast bites (Clean Plate's crisp chomps,
 * the plate dipping under each one), the utensils hop from their
 * flanks onto the cleared plate and land CROSSED — the diner's signal
 * for "finished" — and the crossed pair is one nudge from a checkmark:
 * they settle into the check's arms as the plate blurs into the drawn
 * ring. The app showed you the evening you just booked.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import {
  Badge,
  CX,
  CY,
  HeroStage,
  sceneNow,
  useBlackKeyCutout,
} from './restaurantBits'

export const SET4_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The launches — staggered beats. */
  fork: 1.05,
  knife: 1.22,
  plate: 1.42,
  /** The plate storming up BETWEEN the utensils bounces them. */
  wake: 1.78,
  /** The knife landed crooked — it straightens itself with a hop. */
  tidy: 2.5,
  /** THE CON: copy develops below the still setting; tension push-in. */
  pushIn: 2.8,
  feintText: 2.9,
  /** The betrayal: the copy snaps away, and the meal POPS onto the
      plate — time skipped forward to the dinner itself. */
  feintOut: 3.78,
  foodIn: 3.9,
  /** Time jumped — food is on the plate. A beat to SEE the dish,
      then devoured at a clip. */
  bites: [4.5, 4.67, 4.84, 5.01, 5.18] as number[],
  /** The utensils hop onto the cleared plate, landing crossed. */
  hop: 5.38,
  /** A beat of rest on the crossed pose — the "finished" signal must
      be READ before it becomes the check. */
  morph: 6.15,
  morphDur: 0.5,
  ring: 6.25,
  ringDur: 0.45,
  checkIn: 6.55,
  textIn: 7.0,
} as const

export const SET4_GLOW = ['#f3efe7', '#cfc9bd', '#f6f1e3']

const PLATE = 172
const FORK_H = 148
const KNIFE_H = 156
const UTENSIL_W = 56
const FLANK = 114
/** The pasta swirl's display size on the 172px plate. */
const FOOD = 128

/** Each bite: angle around the mound, distance from its center, chomp
    radius (fractions of FOOD). The last two clear the middle. */
const BITE_SPEC = [
  { ang: -60, dist: 0.28, r: 0.22 },
  { ang: 45, dist: 0.28, r: 0.23 },
  { ang: 150, dist: 0.27, r: 0.24 },
  { ang: -150, dist: 0.18, r: 0.26 },
  { ang: 0, dist: 0, r: 0.46 },
]

/** The food on a canvas — bites erase it on the shared clock with
    Clean Plate's crisp scalloped chomps (no soft cutouts). */
function FoodCanvas({ t0, src }: { t0: number; src: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const T = SET4_T

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    el.width = FOOD * dpr
    el.height = FOOD * dpr
    const g = el.getContext('2d')!
    g.scale(dpr, dpr)

    const img = new Image()
    img.src = src
    let raf = 0
    let eaten = 0

    // A CHOMP: crisp, scalloped — a core circle ringed by irregular
    // lobes, like tines dragged through. Hard edges, no feather.
    const bite = (x: number, y: number, r: number, seed: number) => {
      g.fillStyle = '#000'
      g.beginPath()
      g.arc(x, y, r * 0.8, 0, Math.PI * 2)
      for (let i = 0; i < 7; i++) {
        const a = seed * 1.7 + (i * Math.PI * 2) / 7
        const rr = r * (0.26 + 0.2 * Math.abs(Math.sin(seed * 7.13 + i * 2.9)))
        const bx = x + Math.cos(a) * r * 0.74
        const by = y + Math.sin(a) * r * 0.74
        g.moveTo(bx + rr, by)
        g.arc(bx, by, rr, 0, Math.PI * 2)
      }
      g.fill()
    }

    img.onload = () => {
      g.clearRect(0, 0, FOOD, FOOD)
      g.drawImage(img, 0, 0, FOOD, FOOD)

      const tick = () => {
        const t = sceneNow(t0)
        while (eaten < T.bites.length && t >= T.bites[eaten]) {
          const b = BITE_SPEC[eaten]
          const a = (b.ang * Math.PI) / 180
          g.globalCompositeOperation = 'destination-out'
          bite(
            (0.5 + Math.cos(a) * b.dist) * FOOD,
            (0.5 + Math.sin(a) * b.dist) * FOOD,
            b.r * FOOD,
            eaten + 1,
          )
          g.globalCompositeOperation = 'source-over'
          eaten++
        }
        if (eaten < T.bites.length) raf = requestAnimationFrame(tick)
      }
      tick()
    }
    return () => cancelAnimationFrame(raf)
  }, [t0, src])

  return (
    <canvas
      ref={canvas}
      className="absolute"
      style={{
        left: (PLATE - FOOD) / 2,
        top: (PLATE - FOOD) / 2,
        width: FOOD,
        height: FOOD,
        // The one real-color object in a clay-white world. The cast
        // shadow grounds it on the porcelain (the utensils' own
        // language); the photo's color needs no help.
        filter: 'drop-shadow(0 5px 9px rgba(20,16,28,0.5))',
      }}
      aria-hidden
    />
  )
}

/** The chomp nudges: for each bite the plate dips and recovers. */
function nudgeKeyframes() {
  const bites = SET4_T.bites
  const start = bites[0] - 0.06
  const end = bites[bites.length - 1] + 0.26
  const dur = end - start
  const scale: number[] = [1]
  const rotate: number[] = [0]
  const times: number[] = [0]
  bites.forEach((at, i) => {
    const t = (at - start) / dur
    const side = i % 2 === 0 ? 1 : -1
    times.push(t, t + 0.07 / dur, t + 0.16 / dur)
    scale.push(0.965, 1.012, 1)
    rotate.push(side * -1.8, side * 1.1, 0)
  })
  return { scale, rotate, times, start, dur }
}
const NUDGE = nudgeKeyframes()

function Utensil({
  src,
  x,
  h,
  at,
  side,
}: {
  src: string
  x: number
  h: number
  at: number
  /** -1 = fork (left), +1 = knife (right). */
  side: -1 | 1
}) {
  const T = SET4_T
  // The hop onto the plate: in from the flank, landing CROSSED — the
  // pair overlapping near the plate's center, tops converging.
  const hopX = side * -98
  const crossRot = side * -22
  const hopAt = T.hop + (side === 1 ? 0.12 : 0)
  // The knife lands ACROSS the fork — the fork feels it (the oof).
  const oofAt = T.hop + 0.12 + 0.32

  return (
    <motion.div
      className="absolute"
      style={{ left: x - UTENSIL_W / 2, top: CY - h / 2, width: UTENSIL_W, height: h }}
      initial={{ y: 320, rotate: side * -10, opacity: 0 }}
      animate={{
        y: 0,
        // The knife lands a little CROOKED (it fixes itself later).
        rotate: side === 1 ? 6 : 0,
        opacity: 1,
        transition: {
          y: {
            delay: at,
            type: 'spring',
            stiffness: side === 1 ? 230 : 210,
            damping: side === 1 ? 9.5 : 10.5,
          },
          rotate: { delay: at, type: 'spring', stiffness: 160, damping: 7.5 },
          opacity: { delay: at, duration: 0.2 },
        },
      }}
    >
      {/* THE HOP: an excited leap from the flank onto the cleared
          plate — up HIGH, leaning back mid-air like a jump for joy,
          swelling slightly toward the camera, landing crossed. The
          knife leaves a beat after the fork (always a beat behind). */}
      <motion.div
        className="size-full"
        animate={{
          x: [0, hopX * 0.55, hopX],
          y: [0, -60, 0],
          rotate: [0, crossRot * 0.45 - side * 10, crossRot],
          scale: [1, 1.07, 1],
          transition: {
            delay: hopAt,
            duration: 0.32,
            times: [0, 0.52, 1],
            ease: ['easeOut', 'easeIn'],
          },
        }}
      >
        {/* Landing squash — JUICY this time, with a rebound: these two
            are hopping into bed, not reporting for duty. */}
        <motion.div
          className="size-full"
          animate={{
            scaleX: [1, 1.12, 0.95, 1.03, 1],
            scaleY: [1, 0.86, 1.07, 0.97, 1],
            transition: {
              delay: hopAt + 0.32,
              duration: 0.32,
              times: [0, 0.28, 0.58, 0.82, 1],
            },
          }}
        >
          {/* The reactions from act one: landing squash, the "whoa"
              lean as the plate storms past, the knife's tidy beat. */}
          <motion.div
            className="size-full"
            animate={{
              scaleX: [1, 1.07, 0.96, 1],
              scaleY: [1, 0.92, 1.05, 1],
              rotate: [0, side * 6, side * -2, 0],
              y: [0, -7, 2, 0],
              transition: {
                scaleX: { delay: at + 0.3, duration: 0.3, times: [0, 0.35, 0.7, 1] },
                scaleY: { delay: at + 0.3, duration: 0.3, times: [0, 0.35, 0.7, 1] },
                rotate: {
                  delay: T.wake + (side === 1 ? 0.05 : 0),
                  duration: 0.5,
                  times: [0, 0.3, 0.68, 1],
                  ease: 'easeOut',
                },
                y: {
                  delay: T.wake + (side === 1 ? 0.05 : 0),
                  duration: 0.5,
                  times: [0, 0.35, 0.7, 1],
                  ease: 'easeOut',
                },
              },
            }}
          >
            {/* THE MORPH: from crossed into this utensil's check arm,
                dissolving as the real check draws there. */}
            <motion.div
              className="size-full"
              animate={{
                // fork: +22 → -44 (short arm); knife: -22 → +44 (long).
                rotate: [0, side * 66],
                x: [0, side * -14],
                y: [0, 10],
                scale: [1, 0.36],
                opacity: [1, 0],
                filter: ['blur(0px)', 'blur(8px)'],
                transition: {
                  delay: T.morph + (side === 1 ? 0.09 : 0),
                  duration: T.morphDur,
                  ease: [0.3, 0.85, 0.4, 1],
                  times: [0, 1],
                  opacity: {
                    delay: T.morph + (side === 1 ? 0.09 : 0) + 0.26,
                    duration: T.morphDur - 0.2,
                  },
                  filter: {
                    delay: T.morph + (side === 1 ? 0.09 : 0) + 0.18,
                    duration: T.morphDur - 0.18,
                  },
                },
              }}
            >
              {side === 1 ? (
                // Counter-rotates the crooked landing to net 0°.
                <motion.div
                  className="size-full"
                  animate={{
                    rotate: [0, -6.9, -5.5, -6],
                    y: [0, -5, 0.5, 0],
                    transition: {
                      delay: T.tidy,
                      duration: 0.26,
                      times: [0, 0.4, 0.75, 1],
                      ease: 'easeOut',
                    },
                  }}
                >
                  <img
                    src={src}
                    alt=""
                    draggable={false}
                    className="absolute left-0 top-0 select-none"
                    style={{
                      width: UTENSIL_W,
                      height: h,
                      objectFit: 'cover',
                      filter: 'drop-shadow(0 14px 18px rgba(20,16,28,0.4))',
                    }}
                  />
                </motion.div>
              ) : (
                // The OOF: the knife lands across the fork and the fork
                // feels the weight — a dip, a small kick of the handle,
                // then both nestle into the crossed pose.
                <motion.div
                  className="size-full"
                  animate={{
                    rotate: [0, -4, 2, 0],
                    y: [0, 3, -1.5, 0],
                    scaleY: [1, 0.95, 1.02, 1],
                    transition: {
                      delay: oofAt,
                      duration: 0.32,
                      times: [0, 0.3, 0.65, 1],
                      ease: 'easeOut',
                    },
                  }}
                >
                  <img
                    src={src}
                    alt=""
                    draggable={false}
                    className="absolute left-0 top-0 select-none"
                    style={{
                      width: UTENSIL_W,
                      height: h,
                      objectFit: 'cover',
                      filter: 'drop-shadow(0 14px 18px rgba(20,16,28,0.4))',
                    }}
                  />
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export function PlaceSettingFeast() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const fork = useBlackKeyCutout('/white-set/fork.jpg', { brightEdges: true, maxSize: 256 })
  const knife = useBlackKeyCutout('/white-set/knife.jpg', { brightEdges: true, maxSize: 256 })
  const plate = useBlackKeyCutout('/white-set/plate.jpg', { brightEdges: true, maxSize: 512 })
  const food = useBlackKeyCutout('/white-set/food.jpg', {
    // brightEdges would paint the rim ONE averaged color — right for
    // monochrome porcelain, wrong for a multicolor photo. Natural
    // premultiplied-dark edges read as contact shadow on the plate.
    brightEdges: false,
    maxSize: 512,
    // The sauce's crevices run dark — a lower full-alpha stop keeps
    // shadowed strands (and the meatballs they connect) in the matte.
    hi: 40,
  })
  const T = SET4_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={SET4_GLOW}
      ring={{ mode: 'draw', at: T.ring, dur: T.ringDur }}
      glowAt={T.morph + 0.25}
      discAt={T.morph + 0.3}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage badge={badge}>
      {/* THE PUSH-IN: slow zoom through the fake ending, released by
          the blackout. */}
      <motion.div
        className="absolute inset-0"
        animate={{
          scale: [1, 1.035, 1],
          transition: {
            delay: T.pushIn,
            duration: T.foodIn + 0.4 - T.pushIn,
            times: [0, (T.feintOut - T.pushIn) / (T.foodIn + 0.4 - T.pushIn), 1],
            ease: ['easeInOut', 'easeOut'],
          },
        }}
      >
        {/* The plate: storms up spinning between the utensils, carries
            the meal through the time skip, and blurs into the ring at
            the morph. */}
        {plate && (
          <motion.div
            className="absolute"
            style={{ left: CX - PLATE / 2, top: CY - PLATE / 2, width: PLATE, height: PLATE }}
            initial={{ y: 360, scale: 0.88, rotate: -500, opacity: 0 }}
            animate={{
              y: [360, -74, 24, -10, 0],
              rotate: [-500, -60, 32, -9, 0],
              scale: [0.88, 1.07, 0.97, 1.01, 1],
              opacity: 1,
              transition: {
                delay: T.plate,
                duration: 0.85,
                times: [0, 0.38, 0.6, 0.79, 1],
                ease: ['easeOut', 'easeInOut', 'easeInOut', 'easeInOut'],
                rotate: {
                  delay: T.plate,
                  duration: 0.85,
                  times: [0, 0.38, 0.64, 0.84, 1],
                  ease: ['easeOut', 'easeOut', 'easeInOut', 'easeInOut'],
                },
                opacity: { delay: T.plate, duration: 0.18 },
              },
            }}
          >
            {/* landing squash */}
            <motion.div
              className="size-full"
              animate={{
                scaleX: [1, 1.05, 0.98, 1],
                scaleY: [1, 0.94, 1.03, 1],
                transition: {
                  delay: T.plate + 0.85,
                  duration: 0.3,
                  times: [0, 0.35, 0.7, 1],
                },
              }}
            >
              {/* the bite nudges — the plate dips under each chomp */}
              <motion.div
                className="size-full"
                animate={{
                  scale: NUDGE.scale,
                  rotate: NUDGE.rotate,
                  transition: {
                    delay: NUDGE.start,
                    duration: NUDGE.dur,
                    times: NUDGE.times,
                    ease: 'easeOut',
                  },
                }}
              >
                {/* dissolve into the ring at the morph */}
                <motion.div
                  className="size-full"
                  animate={{
                    opacity: [1, 0],
                    scale: [1, 1.07],
                    filter: ['blur(0px)', 'blur(12px)'],
                    transition: { delay: T.morph, duration: T.morphDur + 0.1, ease: 'easeIn' },
                  }}
                >
                  <img
                    src={plate}
                    alt=""
                    draggable={false}
                    className="absolute left-0 top-0 select-none"
                    style={{ width: PLATE, height: PLATE }}
                  />
                  {/* the meal POPS onto the plate — snap in with a
                      little overshoot, served with authority */}
                  {food && (
                    <motion.div
                      className="absolute inset-0"
                      initial={{ opacity: 0, scale: 0.85, filter: 'blur(6px)' }}
                      animate={{
                        opacity: [0, 1, 1],
                        scale: [0.85, 1.05, 1],
                        filter: ['blur(6px)', 'blur(0px)', 'blur(0px)'],
                        transition: {
                          delay: T.foodIn,
                          duration: 0.3,
                          times: [0, 0.55, 1],
                          ease: ['easeOut', 'easeInOut'],
                        },
                      }}
                    >
                      <FoodCanvas t0={t0} src={food} />
                    </motion.div>
                  )}
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}

        {fork && <Utensil src={fork} x={CX - FLANK} h={FORK_H} at={T.fork} side={-1} />}
        {knife && <Utensil src={knife} x={CX + FLANK} h={KNIFE_H} at={T.knife} side={1} />}
      </motion.div>

    </HeroStage>
  )
}
