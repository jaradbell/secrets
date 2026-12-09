/**
 * Candlelight — the restaurant celebration as the table's mood.
 *
 * The object is the candle: the thing that makes a table an EVENING.
 * It rises into place from below (being set on the table), a spark
 * catches the wick, and the flame sways with a live flicker — the play
 * is the light itself, its halo breathing around the badge's home. On
 * the beat the flame swells bright and dissolves INTO the glow: the
 * halo becomes RingGlow, the ring develops as the halo's settled edge,
 * and the check draws in candlelight. The candle bows out below.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { Badge, CX, CY, HeroStage } from './restaurantBits'

export const CANDLE_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The candle rises into place. */
  rise: 0.9,
  riseDur: 0.9,
  /** The spark catches; the flame blooms and sways. */
  light: 2.05,
  /** The flame swells and dissolves into the badge's glow. */
  beat: 3.3,
  checkIn: 3.8,
  textIn: 4.15,
} as const

export const CANDLE_GLOW = ['#f0b25e', '#e8794a', '#c23a5e']

/** The candle body: wick tip at the badge's center. */
const BODY_W = 64
const BODY_H = 128
const WICK_H = 14

function CandleArt() {
  return (
    <svg
      width={BODY_W}
      height={BODY_H + WICK_H}
      viewBox={`0 0 ${BODY_W} ${BODY_H + WICK_H}`}
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="candle-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8f8296" />
          <stop offset="0.22" stopColor="#efe6dc" />
          <stop offset="0.6" stopColor="#fdf7ee" />
          <stop offset="1" stopColor="#a99aa8" />
        </linearGradient>
        <linearGradient id="candle-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf8" />
          <stop offset="1" stopColor="#e4d8ca" />
        </linearGradient>
      </defs>
      {/* The wick. */}
      <path
        d={`M${BODY_W / 2} 2 Q${BODY_W / 2 + 3} ${WICK_H / 2} ${BODY_W / 2} ${WICK_H + 4}`}
        stroke="#3b3240"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* The body. */}
      <rect x="4" y={WICK_H + 6} width={BODY_W - 8} height={BODY_H - 10} rx="7" fill="url(#candle-body)" />
      {/* The top's pool of wax, with a drip over the lip. */}
      <ellipse cx={BODY_W / 2} cy={WICK_H + 8} rx={(BODY_W - 8) / 2} ry="7" fill="url(#candle-top)" />
      <path
        d={`M10 ${WICK_H + 10} q -2 16 3 22 q 5 5 5 -6 q 0 -10 -8 -16`}
        fill="#f3eadf"
      />
      <path
        d={`M${BODY_W - 14} ${WICK_H + 9} q 4 12 0 18 q -4 6 -5 -4 q -1 -9 5 -14`}
        fill="#f6eee2"
      />
    </svg>
  )
}

export function CandleGlow() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const T = CANDLE_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={CANDLE_GLOW}
      ring={{ mode: 'fade', at: T.beat + 0.1 }}
      glowAt={T.beat}
      discAt={T.beat + 0.3}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage badge={badge}>
      {/* The candle, risen into place — wick tip at the badge center.
          On the beat it bows back out below, its job done. */}
      <motion.div
        className="absolute"
        style={{ left: CX - BODY_W / 2, top: CY - 4, width: BODY_W, height: BODY_H + WICK_H }}
        initial={{ y: 250, opacity: 0 }}
        animate={{
          y: [250, -8, 0, 0, 250],
          opacity: [0, 1, 1, 1, 0],
          transition: {
            delay: T.rise,
            duration: T.beat + 0.6 - T.rise,
            times: [0, 0.26, 0.34, 0.78, 1],
            ease: ['easeOut', 'easeInOut', 'linear', 'easeIn'],
          },
        }}
      >
        <CandleArt />
      </motion.div>

      {/* The spark that catches the wick. */}
      <motion.div
        className="absolute rounded-full"
        style={{
          left: CX - 26,
          top: CY - 26,
          width: 52,
          height: 52,
          background: 'radial-gradient(circle, #fff6e0 0%, #f0b25e88 42%, transparent 70%)',
          mixBlendMode: 'screen',
        }}
        initial={{ opacity: 0, scale: 0.2 }}
        animate={{
          opacity: [0, 1, 0],
          scale: [0.2, 1.5, 0.6],
          transition: { delay: T.light, duration: 0.45, ease: 'easeOut' },
        }}
      />

      {/* The halo — alive, breathing with the flame. Hands off to
          RingGlow on the beat. */}
      <motion.div
        className="absolute rounded-full"
        style={{
          left: CX - 110,
          top: CY - 110,
          width: 220,
          height: 220,
          background:
            'radial-gradient(circle, #f6c88f66 0%, #e8794a33 45%, transparent 72%)',
          filter: 'blur(10px)',
          mixBlendMode: 'screen',
        }}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{
          opacity: [0, 0.9, 0.75, 0.95, 0.8, 0],
          scale: [0.5, 1, 0.94, 1.05, 1, 1.5],
          transition: {
            delay: T.light + 0.1,
            duration: T.beat + 0.4 - T.light - 0.1,
            times: [0, 0.2, 0.45, 0.65, 0.85, 1],
            ease: 'easeInOut',
          },
        }}
      />

      {/* The flame: blooms from the wick, sways while it burns, swells
          bright on the beat and dissolves into the glow. */}
      <motion.div
        className="absolute"
        style={{ left: CX - 13, top: CY - 34, width: 26, height: 40, transformOrigin: '50% 100%' }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{
          opacity: [0, 1, 1, 1, 0],
          scale: [0, 1.1, 1, 1.9, 2.6],
          filter: [
            'blur(0px) brightness(1)',
            'blur(0px) brightness(1)',
            'blur(0px) brightness(1)',
            'blur(4px) brightness(1.7)',
            'blur(14px) brightness(2.2)',
          ],
          transition: {
            delay: T.light + 0.12,
            duration: T.beat + 0.5 - T.light - 0.12,
            times: [0, 0.14, 0.72, 0.9, 1],
            ease: 'easeOut',
          },
        }}
      >
        {/* The flicker — a live little dance, never still. */}
        <motion.svg
          width="26"
          height="40"
          viewBox="0 0 26 40"
          fill="none"
          aria-hidden
          style={{ transformOrigin: '50% 100%', display: 'block' }}
          animate={{
            rotate: [-3, 3, -1.5, 2.5, -3],
            scaleY: [1, 1.08, 0.95, 1.05, 1],
            transition: { duration: 1.05, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <defs>
            <radialGradient id="flame-fill" cx="0.5" cy="0.72" r="0.75">
              <stop offset="0" stopColor="#fffdf2" />
              <stop offset="0.45" stopColor="#f8d27e" />
              <stop offset="0.8" stopColor="#ef9440" />
              <stop offset="1" stopColor="#e8794a" stopOpacity="0.15" />
            </radialGradient>
          </defs>
          <path
            d="M13 0 C17.5 9 24 15.5 24 24 C24 32.5 19 39 13 39 C7 39 2 32.5 2 24 C2 15.5 8.5 9 13 0 Z"
            fill="url(#flame-fill)"
          />
          <ellipse cx="13" cy="28" rx="4.5" ry="7" fill="#fff" opacity="0.9" />
        </motion.svg>
      </motion.div>
    </HeroStage>
  )
}
