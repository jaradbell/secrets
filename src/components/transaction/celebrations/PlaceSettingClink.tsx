/**
 * Place Setting (Physics) — the white-monochrome place setting, rebuilt
 * around CAUSALITY: nothing animates on a private schedule, things
 * happen TO each other.
 *
 * The act: the fork shoots up; the knife launches past it and the fork
 * gets KICKED by its wake, recovering on a spring. The plate storms up
 * behind them and its air wake bounces both utensils. Every landing
 * squashes like soft clay. Then the morph — fork and knife lie down
 * into the two arms of the checkmark, dissolving into 2E's drawn check
 * as the plate blurs away behind the drawn ring.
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

export const SET2_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The launches — staggered beats. */
  fork: 1.05,
  knife: 1.22,
  plate: 1.42,
  /** The knife rushing past KICKS the fork. */
  kick: 1.38,
  /** The plate's air wake bounces both utensils. */
  wake: 1.78,
  /** The morph: utensils → check arms, plate → drawn circle. */
  morph: 2.7,
  morphDur: 0.5,
  ring: 2.82,
  ringDur: 0.5,
  checkIn: 3.1,
  textIn: 3.8,
} as const

export const SET2_GLOW = ['#f3efe7', '#cfc9bd', '#f6f1e3']

const PLATE = 172
const FORK_H = 148
const KNIFE_H = 156
const UTENSIL_W = 56

function Utensil({
  src,
  x,
  tilt,
  h,
  at,
  side,
  morphAt,
  morphRotate,
  morphX,
  morphY,
}: {
  src: string
  x: number
  tilt: number
  h: number
  at: number
  /** -1 = fork (left, gets kicked), +1 = knife (right). */
  side: -1 | 1
  morphAt: number
  morphRotate: number
  morphX: number
  morphY: number
}) {
  const T = SET2_T
  return (
    <motion.div
      className="absolute"
      style={{ left: x - UTENSIL_W / 2, top: CY - h / 2, width: UTENSIL_W, height: h }}
      initial={{ y: 320, rotate: 0, opacity: 0 }}
      animate={{
        y: 0,
        rotate: tilt,
        opacity: 1,
        transition: {
          y: { delay: at, type: 'spring', stiffness: 210, damping: 10.5 },
          rotate: { delay: at, type: 'spring', stiffness: 160, damping: 7.5 },
          opacity: { delay: at, duration: 0.2 },
        },
      }}
    >
      {/* The reactions: landing squash (soft clay), the knife's wake
          kicking the fork, the plate's wake bouncing both. Separate
          per-value clocks — each reaction fires when its CAUSE passes. */}
      <motion.div
        className="size-full"
        animate={{
          scaleX: [1, 1.07, 0.96, 1],
          scaleY: [1, 0.92, 1.05, 1],
          // Only the fork gets kicked by the knife rushing past.
          rotate: side === -1 ? [0, -8, 3.5, 0] : [0, 0, 0, 0],
          y: [0, -7, 2, 0],
          transition: {
            scaleX: { delay: at + 0.3, duration: 0.3, times: [0, 0.35, 0.7, 1] },
            scaleY: { delay: at + 0.3, duration: 0.3, times: [0, 0.35, 0.7, 1] },
            rotate: {
              delay: T.kick,
              duration: 0.55,
              times: [0, 0.3, 0.65, 1],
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
        {/* The suspension: a slow breathing float while it hangs. */}
        <motion.div
          className="size-full"
          animate={{
            y: [0, -4, 0],
            transition: { delay: at + 0.8, duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          {/* The morph: lie down into a check arm FIRST (fast-start ease
              so the rotation reads), then dissolve just as the real check
              draws there. */}
          <motion.div
            className="size-full"
            animate={{
              rotate: [0, morphRotate],
              x: [0, morphX],
              y: [0, morphY],
              scale: [1, 0.36],
              opacity: [1, 0],
              filter: ['blur(0px)', 'blur(8px)'],
              transition: {
                delay: morphAt,
                duration: T.morphDur,
                ease: [0.3, 0.85, 0.4, 1],
                times: [0, 1],
                opacity: { delay: morphAt + 0.26, duration: T.morphDur - 0.2 },
                filter: { delay: morphAt + 0.18, duration: T.morphDur - 0.18 },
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
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export function PlaceSettingClink() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const fork = useBlackKeyCutout('/white-set/fork.jpg', { brightEdges: true, maxSize: 256 })
  const knife = useBlackKeyCutout('/white-set/knife.jpg', { brightEdges: true, maxSize: 256 })
  const plate = useBlackKeyCutout('/white-set/plate.jpg', { brightEdges: true, maxSize: 512 })
  const T = SET2_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={SET2_GLOW}
      ring={{ mode: 'draw', at: T.ring, dur: T.ringDur }}
      glowAt={T.morph + 0.25}
      discAt={T.morph + 0.3}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage badge={badge}>
      {/* The plate: storms up spinning, past the utensils, lands behind
          them with a squash — and blurs away as the ring replaces it. */}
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
            </motion.div>
          </motion.div>
        </motion.div>
      )}

      {fork && (
        <Utensil
          src={fork}
          x={CX - 26}
          tilt={13}
          h={FORK_H}
          at={T.fork}
          side={-1}
          morphAt={T.morph}
          morphRotate={-57}
          morphX={16}
          morphY={14}
        />
      )}
      {knife && (
        <Utensil
          src={knife}
          x={CX + 26}
          tilt={-13}
          h={KNIFE_H}
          at={T.knife}
          side={1}
          morphAt={T.morph + 0.09}
          morphRotate={57}
          morphX={-12}
          morphY={6}
        />
      )}
    </HeroStage>
  )
}
