/**
 * Place Setting (Fake Ending) — the white-monochrome set, built around
 * MISDIRECTION: the sequence completes a correct, finished place
 * setting — fork left of the plate, knife right, everything still —
 * and holds it long enough that the viewer relaxes. Done.
 *
 * Then the twist, all at once: the utensils are whipped off-stage like
 * a pulled tablecloth and the plate snaps through a coin-flip — and
 * its "underside" is the check badge, already stamped. The payoff
 * lands FASTER than the setup (snap ring, quick check) because the
 * hold already spent the viewer's patience.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import {
  Badge,
  CX,
  CY,
  HeroStage,
  useBlackKeyCutout,
} from './restaurantBits'

export const SET3_T = {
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
  /** THE CON: the receipt copy starts developing below the still
      setting — the app itself appears to be wrapping up. */
  feintText: 2.9,
  /** A slow, almost imperceptible push-in builds tension through the
      hold; it releases on the flip. */
  pushIn: 2.8,
  /** The twist: wind-up wiggle → coin-flip; utensils yanked away; the
      fake copy snaps off with them. */
  flipWind: 3.68,
  feintOut: 3.8,
  yank: 3.84,
  flipDone: 4.0,
  /** The payoff — deliberately snappier than the setup. */
  ring: 3.98,
  ringDur: 0.38,
  glowAt: 4.05,
  checkIn: 4.22,
  textIn: 4.6,
} as const

export const SET3_GLOW = ['#f3efe7', '#cfc9bd', '#f6f1e3']

const PLATE = 172
const FORK_H = 148
const KNIFE_H = 156
const UTENSIL_W = 56
/** Flanking a 172px plate (radius 86) with a little table-setting air. */
const FLANK = 114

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
  const T = SET3_T
  return (
    <motion.div
      className="absolute"
      style={{ left: x - UTENSIL_W / 2, top: CY - h / 2, width: UTENSIL_W, height: h }}
      initial={{ y: 320, rotate: side * -10, opacity: 0 }}
      animate={{
        y: 0,
        // Wobbles upright — a set table is vertical, but it should
        // ARRIVE vertical, not be placed vertical. The knife lands a
        // little CROOKED (it fixes itself later — the tidy beat).
        rotate: side === 1 ? 6 : 0,
        opacity: 1,
        transition: {
          // The knife is the eager one — springier launch, more wobble.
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
      {/* The YANK: a quick lean INTO the pull (cartoon anticipation),
          then whipped off-stage like a pulled tablecloth — stretching
          along the motion as it accelerates. No fade; it LEAVES. */}
      <motion.div
        className="size-full"
        animate={{
          x: [0, side * -10, side * 320],
          y: [0, 2, -16],
          rotate: [0, side * 7, side * -30],
          scaleX: [1, 0.97, 1.22],
          transition: {
            delay: T.yank - 0.08,
            duration: 0.38,
            times: [0, 0.24, 1],
            ease: ['easeOut', [0.6, 0, 0.9, 0.55]],
          },
        }}
      >
        {/* The reactions: landing squash (soft clay), a "whoa" lean
            away from the plate storming past, and — knife only — the
            tidy beat: it notices it's crooked and straightens with a
            prim little hop. Per-value clocks; each fires on its cause.
            NO idle float afterward: stillness sells the fake ending. */}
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

export function PlaceSettingFlip() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const fork = useBlackKeyCutout('/white-set/fork.jpg', { brightEdges: true, maxSize: 256 })
  const knife = useBlackKeyCutout('/white-set/knife.jpg', { brightEdges: true, maxSize: 256 })
  const plate = useBlackKeyCutout('/white-set/plate.jpg', { brightEdges: true, maxSize: 512 })
  const T = SET3_T
  const flipSpan = T.flipDone - T.flipWind

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={SET3_GLOW}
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
      {/* THE PUSH-IN: a slow, unnameable zoom through the hold —
          tension the viewer can't place — released on the flip. */}
      <motion.div
        className="absolute inset-0"
        animate={{
          scale: [1, 1.035, 1],
          transition: {
            delay: T.pushIn,
            duration: T.flipDone - T.pushIn,
            times: [0, (T.flipWind - T.pushIn) / (T.flipDone - T.pushIn), 1],
            ease: ['easeInOut', 'easeOut'],
          },
        }}
      >
      {/* The plate: storms up spinning between the utensils, lands with
          a squash — then the twist: a quick anticipation dip and a
          coin-flip to edge-on, where its "underside" (the badge disc)
          takes over. */}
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
            {/* THE FLIP: breathe in with a mischievous little wiggle
                (the plate winding up), then snap to edge-on. It vanishes
                exactly at 90° — the badge disc developing at that
                instant reads as the other face. */}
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
