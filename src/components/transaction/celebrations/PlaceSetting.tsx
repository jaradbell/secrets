/**
 * Place Setting — the celebration as the table being SET, in soft white
 * monochrome: clay-render porcelain against the dark room.
 *
 * The act: the fork SHOOTS up from below and suspends mid-air, the
 * knife right behind it (a small stagger — the beats land da-da-DUM),
 * crossing close like a plated X; then the plate springs up behind
 * them, a soft white moon they hang in front of. Everything floats a
 * beat. Then the morph: fork and knife ROTATE into the two arms of the
 * checkmark — the fork lying down into the short arm, the knife into
 * the long one — dissolving into 2E's drawn check exactly as it
 * arrives, while the plate blurs away behind the drawn ring.
 *
 * Assets are soft 3D renders (public/white-set/*) shot on black and
 * keyed with the shared cutout pipeline.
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

export const SET_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The launches — staggered beats. */
  fork: 1.05,
  knife: 1.22,
  plate: 1.42,
  /** The morph: utensils → check arms, plate → drawn circle. */
  morph: 2.7,
  morphDur: 0.5,
  ring: 2.82,
  ringDur: 0.5,
  checkIn: 3.1,
  textIn: 3.8,
} as const

/** Monochrome whites — the glow stays porcelain, not sunset. */
export const SET_GLOW = ['#f3efe7', '#cfc9bd', '#f6f1e3']

// The regenerated plate fills ~90% of its frame (the old one ~78%), so
// the box shrinks to keep the same visual diameter on stage.
const PLATE = 172
const FORK_H = 148
const KNIFE_H = 156
const UTENSIL_W = 56

/** One utensil: spring launch from below → suspended tilt → morph into
    a check arm. Entrance, float and morph live on separate wrappers so
    the spring can overshoot freely while the morph runs on the clock. */
function Utensil({
  src,
  x,
  tilt,
  h,
  at,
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
  morphAt: number
  morphRotate: number
  morphX: number
  morphY: number
}) {
  const T = SET_T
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
          // Loose springs — the launch should overshoot visibly and
          // bounce once or twice before hanging.
          y: { delay: at, type: 'spring', stiffness: 210, damping: 10.5 },
          rotate: { delay: at, type: 'spring', stiffness: 160, damping: 7.5 },
          opacity: { delay: at, duration: 0.2 },
        },
      }}
    >
      {/* The suspension: a slow breathing float while it hangs. */}
      <motion.div
        className="size-full"
        animate={{
          y: [0, -4, 0],
          transition: { delay: at + 0.6, duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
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
              // Suspended IN FRONT of the plate: a soft, offset cast
              // shadow separates white from white. Pushed DOWN and wide
              // open — a tight shadow hugging the silhouette reads as
              // edge fringe, not depth.
              filter: 'drop-shadow(0 14px 18px rgba(20,16,28,0.4))',
            }}
          />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export function PlaceSetting() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  // brightEdges: white porcelain over white porcelain — premultiplied
  // dark rims would draw a dirty outline around the utensils. maxSize
  // ships the cutouts near display size (~2× for retina) so the GPU
  // never minifies them into aliased edge crumbs.
  const fork = useBlackKeyCutout('/white-set/fork.jpg', { brightEdges: true, maxSize: 256 })
  const knife = useBlackKeyCutout('/white-set/knife.jpg', { brightEdges: true, maxSize: 256 })
  const plate = useBlackKeyCutout('/white-set/plate.jpg', { brightEdges: true, maxSize: 512 })
  const T = SET_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={SET_GLOW}
      ring={{ mode: 'draw', at: T.ring, dur: T.ringDur }}
      glowAt={T.morph + 0.25}
      discAt={T.morph + 0.3}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage badge={badge}>
      {/* The plate: springs up last, hangs as the white moon behind the
          utensils, and blurs away as the drawn circle takes its place. */}
      {plate && (
        <motion.div
          className="absolute"
          style={{ left: CX - PLATE / 2, top: CY - PLATE / 2, width: PLATE, height: PLATE }}
          initial={{ y: 360, scale: 0.88, rotate: -500, opacity: 0 }}
          animate={{
            // Rises SPINNING — well over a full turn, fast on launch
            // and unwinding as it climbs so the shading visibly whirls —
            // shoots clearly PAST the utensils, then drops back to land
            // right behind them with a lively double bounce.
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
      )}

      {/* Fork then knife, launched with a stagger, crossing close. The
          fork lies down into the check's SHORT arm (up-left diagonal),
          the knife into the LONG one (up-right diagonal). */}
      {fork && (
        <Utensil
          src={fork}
          x={CX - 26}
          tilt={13}
          h={FORK_H}
          at={T.fork}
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
          morphAt={T.morph + 0.09}
          morphRotate={57}
          morphX={-12}
          morphY={6}
        />
      )}
    </HeroStage>
  )
}
