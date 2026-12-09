/**
 * Napkin Pull — the restaurant celebration as the tablecloth trick.
 *
 * The framing is the table itself: a linen napkin settles into place
 * with the badge's dark disc resting ON it, like a charger on cloth —
 * the object is already seated in the layout from the start (the other
 * way of being grounded). The play is the magic trick: the cloth grips,
 * a little anticipatory tug... then YANKS out sideways — and the disc
 * doesn't move. It wobbles in place, proud of itself, the ring snaps
 * around it drawn by a comet, and the check draws in. Nothing has to
 * exit through a blur — the trick removes the prop.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { Badge, CX, CY, HeroStage } from './restaurantBits'

export const NAPKIN_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** Cloth and disc settle in together. */
  setIn: 0.95,
  /** The grip — a tiny tug the wrong way. */
  tug: 2.2,
  /** The YANK. */
  yank: 2.62,
  yankDur: 0.3,
  /** The ring snaps around the unmoved disc. */
  ring: 2.78,
  ringDur: 0.65,
  glow: 3.3,
  checkIn: 3.55,
  textIn: 4.0,
} as const

export const NAPKIN_GLOW = ['#e8a05c', '#c23a5e', '#8b5fd6']

const CLOTH_W = 312
const CLOTH_H = 190

export function NapkinPull() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const T = NAPKIN_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={NAPKIN_GLOW}
      discAt={T.setIn + 0.15}
      ring={{ mode: 'draw', at: T.ring, dur: T.ringDur }}
      glowAt={T.glow}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage
      badge={
        // The disc's told-you-so wobble rides the badge box itself.
        <motion.div
          className="absolute inset-0"
          animate={{
            rotate: [0, -2.6, 2.1, -1.2, 0.6, 0],
            scale: [1, 1.025, 0.995, 1.01, 1, 1],
            transition: {
              delay: T.yank + 0.05,
              duration: 0.6,
              times: [0, 0.18, 0.4, 0.62, 0.82, 1],
              ease: 'easeOut',
            },
          }}
        >
          {badge}
        </motion.div>
      }
    >
      {/* The linen, settling in under the disc — then yanked away. */}
      <motion.div
        className="absolute"
        style={{
          left: CX - CLOTH_W / 2,
          top: CY - CLOTH_H / 2 + 8,
          width: CLOTH_W,
          height: CLOTH_H,
          borderRadius: 16,
          rotate: '-1.5deg',
          // Linen dimmed to the evening — cream at full brightness
          // floods the dark surface and turns the disc into a hole.
          background:
            'linear-gradient(112deg, #8d8578 0%, #6e665a 34%, #857d70 52%, #655d51 78%, #7d7569 100%)',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -10px 24px rgba(0,0,0,0.2), 0 14px 30px rgba(0,0,0,0.45)',
        }}
        initial={{ opacity: 0, y: 18 }}
        animate={{
          // Hold → settle in → the tug (anticipation) → hold → YANK.
          opacity: [0, 0, 1, 1, 1, 1, 0],
          y: [18, 18, 0, 0, 0, 0, 0],
          x: [0, 0, 0, 0, 14, 14, -520],
          skewX: [0, 0, 0, 0, 0, 0, -10],
          filter: [
            'blur(0px)',
            'blur(0px)',
            'blur(0px)',
            'blur(0px)',
            'blur(0px)',
            'blur(0px)',
            'blur(10px)',
          ],
          transition: {
            duration: T.yank + T.yankDur,
            times: [
              0,
              T.setIn / (T.yank + T.yankDur),
              (T.setIn + 0.55) / (T.yank + T.yankDur),
              T.tug / (T.yank + T.yankDur),
              (T.tug + 0.2) / (T.yank + T.yankDur),
              T.yank / (T.yank + T.yankDur),
              1,
            ],
            ease: ['linear', 'easeOut', 'linear', 'easeOut', 'linear', [0.6, 0, 0.9, 0.4]],
          },
        }}
      >
        {/* The fold lines that make it linen, not paper. */}
        <div
          className="absolute inset-0"
          style={{
            borderRadius: 16,
            background:
              'linear-gradient(to right, transparent 31%, rgba(0,0,0,0.12) 33%, transparent 35%), linear-gradient(to right, transparent 64%, rgba(255,255,255,0.22) 66%, transparent 68%)',
          }}
        />
      </motion.div>
    </HeroStage>
  )
}
