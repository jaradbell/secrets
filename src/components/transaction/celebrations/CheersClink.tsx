/**
 * Cheers — the restaurant celebration as the toast.
 *
 * The objects are two coupes: the table's first act. They swing in
 * from the sides already tilted toward each other, pull back a breath
 * — the anticipation — and CLINK at the badge's 12 o'clock. The spark
 * of contact splits into TWIN comets that trace the ring down both
 * sides, meeting at 6 — the circle is drawn by the toast itself. On
 * the beat the glasses tip back out through the blur, the disc fills,
 * and the check draws where the glasses met.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { Badge, CX, CY, HeroStage, LINE_R } from './restaurantBits'

export const CHEERS_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The glasses swing in from the sides. */
  enter: 0.95,
  enterDur: 0.9,
  /** The pull-back, then contact. */
  clink: 2.3,
  /** Twin comets trace the ring from the clink point. */
  draw: 2.4,
  drawDur: 0.9,
  /** The glasses tip back out; the badge takes the moment. */
  beat: 3.35,
  checkIn: 3.85,
  textIn: 4.2,
} as const

export const CHEERS_GLOW = ['#f0c87a', '#e8a05c', '#c23a5e']

/** The clink point: the ring's 12 o'clock. */
const CLINK_X = CX
const CLINK_Y = CY - LINE_R

const GLASS_W = 92
const GLASS_H = 158

function Coupe({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width={GLASS_W}
      height={GLASS_H}
      viewBox={`0 0 ${GLASS_W} ${GLASS_H}`}
      fill="none"
      aria-hidden
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <defs>
        <linearGradient id="coupe-pour" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6d58a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#e8a05c" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="coupe-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      {/* The pour, sitting in the bowl. */}
      <path d="M12 22 C14 44 28 56 46 56 C64 56 78 44 80 22 Z" fill="url(#coupe-pour)" />
      {/* Bubbles — the pour is alive. */}
      <circle cx="38" cy="40" r="2" fill="#fff" opacity="0.75" />
      <circle cx="52" cy="32" r="1.5" fill="#fff" opacity="0.6" />
      <circle cx="46" cy="47" r="1.6" fill="#fff" opacity="0.65" />
      {/* The bowl. */}
      <path
        d="M8 10 C9 40 24 58 46 58 C68 58 83 40 84 10"
        stroke="url(#coupe-glass)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <ellipse cx="46" cy="10" rx="38" ry="6" stroke="url(#coupe-glass)" strokeWidth="2.5" />
      {/* The stem and foot — SOLID strokes: a gradient on a vertical
          line has a zero-width bbox and renders nothing. */}
      <path d="M46 58 L46 126" stroke="rgba(255,255,255,0.55)" strokeWidth="3" strokeLinecap="round" />
      <path d="M24 132 Q46 126 68 132" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

/** The spark of contact — a four-point star at the clink. */
function Spark({ at }: { at: number }) {
  return (
    <motion.svg
      className="absolute"
      style={{ left: CLINK_X - 30, top: CLINK_Y - 30, mixBlendMode: 'screen' }}
      width="60"
      height="60"
      viewBox="0 0 60 60"
      fill="none"
      aria-hidden
      initial={{ opacity: 0, scale: 0.2, rotate: -20 }}
      animate={{
        opacity: [0, 1, 0],
        scale: [0.2, 1.25, 0.7],
        rotate: 25,
        transition: { delay: at, duration: 0.5, ease: 'easeOut', times: [0, 0.3, 1] },
      }}
    >
      <path
        d="M30 2 C32.5 18 34 20 50 24 C34 28 32.5 30 30 46 C27.5 30 26 28 10 24 C26 20 27.5 18 30 2 Z"
        fill="#fff6dd"
      />
      <circle cx="30" cy="24" r="5" fill="#fff" />
    </motion.svg>
  )
}

export function CheersClink() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const T = CHEERS_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={CHEERS_GLOW}
      ring={{ mode: 'twin', at: T.draw, dur: T.drawDur }}
      glowAt={T.beat + 0.15}
      discAt={T.beat + 0.3}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  // Each glass: outer wrapper runs the whole arc (enter → exit), inner
  // wrapper plays the pull-back-and-clink on top of it.
  const glass = (side: 1 | -1) => (
    <motion.div
      key={side}
      className="absolute"
      style={{
        // Bowls meet rim-to-rim at the clink point.
        left: CLINK_X - GLASS_W / 2 + side * 54,
        top: CLINK_Y - 20,
        width: GLASS_W,
        height: GLASS_H,
        transformOrigin: '50% 85%',
      }}
      initial={{ x: side * 230, rotate: side * 38, opacity: 0 }}
      animate={{
        x: [side * 230, 0, 0, side * 230],
        rotate: [side * 38, side * -9, side * -9, side * 30],
        opacity: [0, 1, 1, 0],
        filter: ['blur(6px)', 'blur(0px)', 'blur(0px)', 'blur(10px)'],
        transition: {
          delay: T.enter,
          duration: T.beat + 0.55 - T.enter,
          times: [0, 0.3, 0.82, 1],
          ease: ['easeOut', 'linear', 'easeIn'],
        },
      }}
    >
      {/* The toast itself: a breath back, then the strike inward. */}
      <motion.div
        style={{ transformOrigin: '50% 85%', width: '100%', height: '100%' }}
        animate={{
          rotate: [0, side * 7, side * -5, side * 2, 0],
          transition: {
            delay: T.clink - 0.35,
            duration: 0.85,
            times: [0, 0.32, 0.5, 0.72, 1],
            ease: ['easeOut', 'easeIn', 'easeOut', 'easeOut'],
          },
        }}
      >
        <Coupe flip={side === 1} />
      </motion.div>
    </motion.div>
  )

  return (
    <HeroStage badge={badge}>
      {glass(-1)}
      {glass(1)}
      <Spark at={T.clink + 0.02} />
    </HeroStage>
  )
}
