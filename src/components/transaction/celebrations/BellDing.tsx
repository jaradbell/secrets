/**
 * Service Bell — the restaurant celebration as the front-desk DING.
 *
 * The object is the service bell: the universal "your table's ready".
 * It DROPS into the badge's home and bounces to rest (grounded by the
 * act — delivered into the space, 9H's entrance grammar). The play:
 * an unseen palm taps it twice — the dome dips with a squash, and each
 * ding throws a ring ripple. On the beat the bell flares away through
 * the blur and the LAST ripple settles as the badge's ring — the
 * circle is the bell's own sound, kept. The check draws in where the
 * dome was.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { Badge, CX, CY, FlareOut, HeroStage } from './restaurantBits'

export const BELL_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The bell drops in and bounces to rest. */
  drop: 0.9,
  dropDur: 0.9,
  /** Ding, ding — the taps. */
  tap1: 2.1,
  tap2: 2.55,
  /** The bell flares out; the last ripple settles as the ring. */
  beat: 3.3,
  checkIn: 3.8,
  textIn: 4.15,
} as const

export const BELL_GLOW = ['#e8a05c', '#c23a5e', '#8b5fd6']

/** The bell's box and where its dome center sits (the badge's center). */
const BELL_W = 190
const BELL_H = 150

function BellArt() {
  return (
    <svg width={BELL_W} height={BELL_H} viewBox="0 0 190 150" fill="none" aria-hidden>
      <defs>
        <linearGradient id="bell-dome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f2fa" />
          <stop offset="0.38" stopColor="#c9c6d8" />
          <stop offset="0.75" stopColor="#8d89a2" />
          <stop offset="1" stopColor="#6b677f" />
        </linearGradient>
        <linearGradient id="bell-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d89a2" />
          <stop offset="1" stopColor="#4c4860" />
        </linearGradient>
        <radialGradient id="bell-sheen" cx="0.34" cy="0.22" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* The shadow it lands on. */}
      <ellipse cx="95" cy="134" rx="74" ry="10" fill="#000" opacity="0.4" />
      {/* The base plate. */}
      <path
        d="M23 122 Q95 110 167 122 L167 128 Q95 140 23 128 Z"
        fill="url(#bell-base)"
      />
      <ellipse cx="95" cy="122" rx="72" ry="9" fill="#a6a2b8" />
      {/* The dome. */}
      <path d="M33 118 C33 72 58 46 95 46 C132 46 157 72 157 118 Z" fill="url(#bell-dome)" />
      <ellipse cx="72" cy="68" rx="26" ry="16" fill="url(#bell-sheen)" />
      {/* The dome's lip. */}
      <path d="M30 118 Q95 108 160 118 L160 121 Q95 112 30 121 Z" fill="#dcd9e8" />
      {/* The button: the thing the palm finds. */}
      <rect x="91" y="30" width="8" height="14" rx="3" fill="#6b677f" />
      <circle cx="95" cy="26" r="9" fill="url(#bell-dome)" />
      <circle cx="92.5" cy="23.5" r="3" fill="#fff" opacity="0.85" />
    </svg>
  )
}

/** One ding's ripple — a ring thrown off the dome. */
function Ripple({ at }: { at: number }) {
  return (
    <motion.div
      className="absolute rounded-full border-2 border-white/45"
      style={{ left: CX - 88, top: CY - 88, width: 176, height: 176 }}
      initial={{ opacity: 0, scale: 0.42 }}
      animate={{
        opacity: [0, 0.8, 0],
        scale: [0.42, 1.25, 1.55],
        transition: { delay: at, duration: 0.62, ease: 'easeOut', times: [0, 0.25, 1] },
      }}
    />
  )
}

export function BellDing() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const T = BELL_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={BELL_GLOW}
      ring={{ mode: 'ripple', at: T.beat }}
      glowAt={T.beat + 0.25}
      discAt={T.beat + 0.3}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage badge={badge}>
      {/* The rings each ding throws — sound made visible. */}
      <Ripple at={T.tap1 + 0.1} />
      <Ripple at={T.tap2 + 0.1} />

      {/* The bell is already light — a soft flare, or it floods the frame. */}
      <FlareOut at={T.beat} scale={1.9} bright={[1.15, 1.3]} origin={`${CX}px ${CY}px`}>
        {/* The drop: the bell arrives from above and bounces to rest. */}
        <motion.div
          className="absolute"
          style={{ left: CX - BELL_W / 2, top: CY - 92, width: BELL_W, height: BELL_H }}
          initial={{ y: -300, opacity: 0 }}
          animate={{
            y: [-300, 0, -34, 0, -10, 0],
            opacity: 1,
            transition: {
              delay: T.drop,
              duration: T.dropDur,
              times: [0, 0.42, 0.6, 0.76, 0.88, 1],
              ease: ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'],
              opacity: { delay: T.drop, duration: 0.18 },
            },
          }}
        >
          {/* The taps: two dips with a squash, a wiggle shaking off each. */}
          <motion.div
            style={{ transformOrigin: '50% 92%' }}
            animate={{
              scaleY: [1, 0.91, 1.03, 1, 1, 0.91, 1.03, 1],
              rotate: [0, 0, -1.6, 1.2, 0, 0, -1.6, 0.8],
              transition: {
                delay: T.tap1,
                duration: T.tap2 - T.tap1 + 0.4,
                times: [0, 0.07, 0.16, 0.28, 0.52, 0.59, 0.7, 1],
                ease: 'easeOut',
              },
            }}
          >
            <BellArt />
          </motion.div>
        </motion.div>
      </FlareOut>
    </HeroStage>
  )
}
