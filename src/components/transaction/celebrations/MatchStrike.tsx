/**
 * Match Strike — the restaurant celebration as the evening being LIT.
 *
 * The object is a long match — the restaurant matchbook's keepsake
 * gesture. It slides in held from the lower right, sets its head on
 * the ring's path, and STRIKES across the bottom arc: the scrape is
 * the play, the spark catches mid-swipe, and the lit head leaves as
 * an EMBER COMET that keeps traveling the circle, drawing the ring
 * the strike began. The match pulls back burning with a live flicker,
 * bows out on the beat, and the check draws inside the ring the flame
 * drew.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { Badge, CX, CY, HeroStage, LINE_R } from './restaurantBits'

export const MATCH_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The match slides in, head resting on the ring's path. */
  enter: 1.0,
  enterDur: 0.75,
  /** The strike: a fast swipe along the bottom arc. */
  strike: 2.0,
  strikeDur: 0.32,
  /** The ember comet carries on, drawing the rest of the ring. */
  draw: 2.32,
  drawDur: 1.0,
  /** Ring closed: the match bows out, the badge takes the moment. */
  beat: 3.32,
  checkIn: 3.8,
  textIn: 4.15,
} as const

export const MATCH_GLOW = ['#f0b25e', '#e8794a', '#c23a5e']

const DEG = Math.PI / 180
/** The strike arc: from the lower-right of the ring, through 6 o'clock,
    to the lower-left — where the comet takes over. */
const FROM_DEG = 30
const TO_DEG = 120
const ringPt = (deg: number) => ({
  x: CX + LINE_R * Math.cos(deg * DEG),
  y: CY + LINE_R * Math.sin(deg * DEG),
})

const MATCH_W = 26
const MATCH_H = 132

function MatchArt() {
  return (
    <svg width={MATCH_W} height={MATCH_H} viewBox={`0 0 ${MATCH_W} ${MATCH_H}`} fill="none" aria-hidden>
      <defs>
        <linearGradient id="match-wood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a8875c" />
          <stop offset="0.45" stopColor="#e3c492" />
          <stop offset="1" stopColor="#9c7b50" />
        </linearGradient>
        <radialGradient id="match-head" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#8e3550" />
          <stop offset="1" stopColor="#5a1f32" />
        </radialGradient>
      </defs>
      {/* The stick — head at the TOP of the art. */}
      <rect x="9" y="18" width="8" height={MATCH_H - 20} rx="3" fill="url(#match-wood)" />
      {/* The head. */}
      <ellipse cx="13" cy="14" rx="9" ry="13" fill="url(#match-head)" />
      <ellipse cx="10" cy="9" rx="3" ry="4.5" fill="#fff" opacity="0.2" />
    </svg>
  )
}

/** The little living flame on the struck head. */
function HeadFlame({ at, out }: { at: number; out: number }) {
  return (
    <motion.div
      className="absolute"
      style={{ left: MATCH_W / 2 - 11, top: -22, width: 22, height: 32, transformOrigin: '50% 100%' }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: [0, 1, 1, 0],
        scale: [0, 1.15, 1, 0.6],
        transition: {
          delay: at,
          duration: out - at,
          times: [0, 0.12, 0.8, 1],
          ease: 'easeOut',
        },
      }}
    >
      <motion.svg
        width="22"
        height="32"
        viewBox="0 0 22 32"
        fill="none"
        aria-hidden
        style={{ transformOrigin: '50% 100%', display: 'block' }}
        animate={{
          rotate: [-4, 4, -2, 3, -4],
          scaleY: [1, 1.1, 0.94, 1.06, 1],
          transition: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        <defs>
          <radialGradient id="mflame" cx="0.5" cy="0.72" r="0.75">
            <stop offset="0" stopColor="#fffdf2" />
            <stop offset="0.5" stopColor="#f8d27e" />
            <stop offset="1" stopColor="#e8794a" stopOpacity="0.2" />
          </radialGradient>
        </defs>
        <path
          d="M11 0 C14.5 7 20 12.5 20 19.5 C20 26.5 16 31 11 31 C6 31 2 26.5 2 19.5 C2 12.5 7.5 7 11 0 Z"
          fill="url(#mflame)"
        />
      </motion.svg>
    </motion.div>
  )
}

export function MatchStrike() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const T = MATCH_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={MATCH_GLOW}
      // The comet picks up where the strike ends and closes the circle.
      ring={{ mode: 'draw', at: T.draw, dur: T.drawDur, from: TO_DEG }}
      glowAt={T.beat + 0.1}
      discAt={T.beat + 0.3}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  const p0 = ringPt(FROM_DEG)
  const pMid = ringPt((FROM_DEG + TO_DEG) / 2)
  const p1 = ringPt(TO_DEG)

  // The match is positioned by its HEAD; the stick trails down-right.
  // Angle the stick along the arc's tangent, roughly.
  const head = (pt: { x: number; y: number }) => ({
    left: pt.x - MATCH_W / 2,
    top: pt.y - 14,
  })
  const h0 = head(p0)
  const hMid = head(pMid)
  const h1 = head(p1)

  return (
    <HeroStage badge={badge}>
      {/* The spark at the catch — mid-swipe, at 6 o'clock. */}
      <motion.div
        className="absolute rounded-full"
        style={{
          left: pMid.x - 30,
          top: pMid.y - 30,
          width: 60,
          height: 60,
          background: 'radial-gradient(circle, #fff3d6 0%, #f0b25e99 40%, transparent 70%)',
          mixBlendMode: 'screen',
        }}
        initial={{ opacity: 0, scale: 0.2 }}
        animate={{
          opacity: [0, 1, 0],
          scale: [0.2, 1.4, 0.8],
          transition: {
            delay: T.strike + T.strikeDur * 0.45,
            duration: 0.4,
            times: [0, 0.3, 1],
            ease: 'easeOut',
          },
        }}
      />

      {/* The match: in from the lower right, strike along the arc,
          pull back burning, bow out on the beat. */}
      <motion.div
        className="absolute"
        style={{ width: MATCH_W, height: MATCH_H, transformOrigin: '50% 10%' }}
        initial={{ left: 0, top: 0, x: CX + 230, y: CY + 150, rotate: 52, opacity: 0 }}
        animate={{
          // Holds offscreen until its entrance, then: in → set → strike
          // through the arc → pull back burning → bow out.
          x: [CX + 230, CX + 230, h0.left, h0.left, hMid.left, h1.left, h1.left + 26, CX - 60, CX - 130],
          y: [CY + 150, CY + 150, h0.top, h0.top, hMid.top + 3, h1.top, h1.top + 46, CY + 120, CY + 230],
          rotate: [52, 52, 34, 34, 8, -18, -26, -30, -38],
          opacity: [0, 0, 1, 1, 1, 1, 1, 1, 0],
          filter: [
            'blur(5px)',
            'blur(5px)',
            'blur(0px)',
            'blur(0px)',
            'blur(0px)',
            'blur(0px)',
            'blur(0px)',
            'blur(0px)',
            'blur(8px)',
          ],
          transition: {
            duration: T.beat + 0.55,
            times: [
              0,
              T.enter / (T.beat + 0.55),
              (T.enter + T.enterDur) / (T.beat + 0.55),
              T.strike / (T.beat + 0.55),
              (T.strike + T.strikeDur * 0.5) / (T.beat + 0.55),
              (T.strike + T.strikeDur) / (T.beat + 0.55),
              (T.strike + T.strikeDur + 0.3) / (T.beat + 0.55),
              T.beat / (T.beat + 0.55),
              1,
            ],
            ease: ['linear', 'easeOut', 'linear', 'easeIn', 'linear', 'easeOut', 'linear', 'easeIn'],
          },
        }}
      >
        <MatchArt />
        {/* The head catches as it leaves the strike. */}
        <HeadFlame at={T.strike + T.strikeDur} out={T.beat + 0.4} />
      </motion.div>
    </HeroStage>
  )
}
