/**
 * Place Setting (Time Skip 2) — the time-skip dinner with the fake
 * ending's exit.
 *
 * Act one is the con: the table assembles (whoa lean, crooked knife
 * tidying itself), the receipt copy develops below, stillness. Then
 * the copy snaps away and time JUMPS: the meal pops onto the plate
 * and vanishes in fast bites, the plate dipping under each chomp.
 *
 * The finale is the tablecloth pull: the instant the plate is clean,
 * the utensils are whipped off-stage — anticipation lean, then GONE —
 * and the plate winds up and snaps through a coin-flip whose
 * "underside" is the check badge, already stamped. Dinner's over;
 * the table clears itself.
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

export const SET5_T = {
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
  /** The clear: plate winds up; utensils yanked off like a pulled
      tablecloth; the plate coin-flips to its badge underside. */
  flipWind: 5.55,
  yank: 5.71,
  flipDone: 5.87,
  /** The payoff — snappier than the setup. */
  ring: 5.85,
  ringDur: 0.38,
  glowAt: 5.92,
  checkIn: 6.09,
  textIn: 6.5,
} as const

export const SET5_GLOW = ['#f3efe7', '#cfc9bd', '#f6f1e3']

const PLATE = 172
const FORK_H = 148
const KNIFE_H = 156
const UTENSIL_W = 56
const FLANK = 114
/** The dish's display size on the 172px plate. */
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
  const T = SET5_T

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
  const bites = SET5_T.bites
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
  const T = SET5_T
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
      {/* THE YANK: a quick lean INTO the pull (cartoon anticipation),
          then BLASTED off-stage — tumbling end over end as it
          accelerates, stretching along the pull. No fade; it LEAVES. */}
      <motion.div
        className="size-full"
        animate={{
          x: [0, side * -10, side * 330],
          y: [0, 2, -34],
          rotate: [0, side * 7, side * -165],
          scaleX: [1, 0.97, 1.26],
          transition: {
            delay: T.yank - 0.08,
            duration: 0.38,
            times: [0, 0.24, 1],
            ease: ['easeOut', [0.6, 0, 0.9, 0.55]],
          },
        }}
      >
        {/* The reactions from act one: landing squash, the "whoa" lean
            as the plate storms past, the knife's tidy beat. The pair
            then sits STILL through the dinner — the diner is busy. */}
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
          {side === 1 ? (
            // Counter-rotates the crooked landing to net 0° — with a
            // hop and a hair of overshoot, like it cleared its throat.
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
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export function PlaceSettingFeastFlip() {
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
  const T = SET5_T
  const flipSpan = T.flipDone - T.flipWind

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={SET5_GLOW}
      ring={{ mode: 'draw', at: T.ring, dur: T.ringDur }}
      glowAt={T.glowAt}
      // The hero owns the disc — it's the plate's UNDERSIDE, arriving
      // as the second half of the coin-flip.
      disc={reduced}
      discAt={T.flipDone}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage badge={badge}>
      {/* The plate's underside: the badge disc, but it ENTERS by
          finishing the flip — rotateY -88 → 0 at the plate's angular
          velocity, the moment the face vanishes at 90°. One continuous
          physical event instead of a cross-fade. */}
      <motion.div
        className="absolute rounded-full"
        style={{
          left: CX - 88,
          top: CY - 88,
          width: 176,
          height: 176,
          background: 'radial-gradient(circle at 50% 38%, #232323 0%, #121212 78%)',
          transformPerspective: 700,
        }}
        initial={{ rotateY: -88, opacity: 0 }}
        animate={{
          rotateY: 0,
          opacity: 1,
          transition: {
            rotateY: { delay: T.flipDone, duration: 0.2, ease: 'easeOut' },
            opacity: { delay: T.flipDone, duration: 0.03 },
          },
        }}
      />
      {/* THE RECOIL: the blast's reverb — the whole table jolts as the
          utensils rip away, the shock ringing down over half a second.
          Every track leads with its resting value (delayed keyframes
          render their first frame during the delay). */}
      <motion.div
        className="absolute inset-0"
        animate={{
          x: [0, -6, 5, -3, 1.5, 0],
          y: [0, 3, -4, 2, -1, 0],
          rotate: [0, -1, 0.8, -0.4, 0.15, 0],
          transition: {
            delay: T.yank + 0.14,
            duration: 0.5,
            times: [0, 0.18, 0.38, 0.6, 0.8, 1],
            ease: 'easeOut',
          },
        }}
      >
      {/* THE PUSH-IN: slow zoom through the fake ending, released by
          the time skip. */}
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
            the meal through the time skip — then the twist: wind-up
            wiggle and a coin-flip to edge-on, where its "underside"
            (the badge disc) takes over. */}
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
            {/* landing squash — soft clay seats itself */}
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
                {/* THE FLIP: breathe in with a mischievous little
                    wiggle (the plate winding up), then snap to edge-on.
                    It vanishes exactly at 90° — the badge disc
                    developing at that instant reads as the other face. */}
                <motion.div
                  className="size-full"
                  style={{ transformPerspective: 700 }}
                  animate={{
                    scale: [1, 0.95, 1.04],
                    rotate: [0, -3, 2, 0],
                    rotateY: [0, 0, 92],
                    opacity: [1, 1, 0],
                    transition: {
                      delay: T.flipWind,
                      duration: flipSpan,
                      times: [0, 0.45, 1],
                      ease: ['easeInOut', [0.55, 0, 0.9, 0.6]],
                      rotate: {
                        delay: T.flipWind,
                        duration: flipSpan * 0.5,
                        times: [0, 0.35, 0.72, 1],
                        ease: 'easeInOut',
                      },
                      opacity: {
                        delay: T.flipWind,
                        duration: flipSpan,
                        times: [0, 0.985, 1],
                      },
                    },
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
      </motion.div>
    </HeroStage>
  )
}
