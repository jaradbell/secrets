/**
 * Wax Seal — the restaurant celebration as the house's mark.
 *
 * The object is a brass seal stamp: the maître d's confirmation made
 * physical. It descends FAST onto the badge's home and presses — the
 * impact flashes, the stamp grinds a little twist (the way a seal is
 * actually pressed) — then lifts away, and what it leaves IS the badge:
 * a crimson wax disc, delivered by the act. The embossed ring develops,
 * the evening's light leaks around the wax, and the check draws pressed
 * into its face. No flare-out — the reveal is the lift.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { Badge, CX, CY, HeroStage, LINE_R } from './restaurantBits'

export const SEAL_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The stamp descends — fast, weighty. */
  descend: 1.1,
  descendDur: 0.45,
  /** Impact: flash, squash, the wax squishes out beneath. */
  press: 1.55,
  /** The grinding twist while it sets. */
  grind: 1.8,
  /** The lift — the reveal. */
  lift: 2.55,
  liftDur: 0.55,
  ring: 3.0,
  checkIn: 3.35,
  textIn: 3.85,
} as const

export const SEAL_GLOW = ['#d6708e', '#c23a5e', '#8b5fd6']

const STAMP_W = 200
const STAMP_H = 212

function StampArt() {
  return (
    <svg width={STAMP_W} height={STAMP_H} viewBox="0 0 200 212" fill="none" aria-hidden>
      <defs>
        <linearGradient id="seal-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6b5430" />
          <stop offset="0.3" stopColor="#d8b36a" />
          <stop offset="0.55" stopColor="#f2dda2" />
          <stop offset="0.8" stopColor="#b8894a" />
          <stop offset="1" stopColor="#6b5430" />
        </linearGradient>
        <linearGradient id="seal-wood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3d2a22" />
          <stop offset="0.45" stopColor="#7a5440" />
          <stop offset="0.7" stopColor="#8f6650" />
          <stop offset="1" stopColor="#3d2a22" />
        </linearGradient>
      </defs>
      {/* The knob. */}
      <circle cx="100" cy="28" r="26" fill="url(#seal-wood)" />
      <ellipse cx="92" cy="20" rx="10" ry="7" fill="#fff" opacity="0.18" />
      {/* The shaft, tapering to the head. */}
      <path d="M90 52 C86 92 82 116 74 140 L126 140 C118 116 114 92 110 52 Z" fill="url(#seal-wood)" />
      {/* The brass head. */}
      <rect x="40" y="140" width="120" height="30" rx="9" fill="url(#seal-brass)" />
      {/* The die — wide enough to have made the wax it sits on. */}
      <rect x="14" y="166" width="172" height="22" rx="11" fill="url(#seal-brass)" />
      <rect x="14" y="181" width="172" height="7" rx="3.5" fill="#4a3920" opacity="0.65" />
    </svg>
  )
}

export function WaxSealStamp() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const T = SEAL_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={SEAL_GLOW}
      // The wax is the hero's own disc; ours stands down.
      disc={false}
      discAt={0}
      ring={{ mode: 'fade', at: T.ring }}
      glowAt={T.ring - 0.1}
      checkAt={T.checkIn}
    />
  )

  const wax = (
    <motion.div
      className="absolute"
      style={{
        left: CX - LINE_R,
        top: CY - LINE_R,
        width: LINE_R * 2,
        height: LINE_R * 2,
        // A waxy, faintly irregular disc — pressed FLAT, not a bauble:
        // the gradient stays shallow so it can't read as a sphere.
        borderRadius: '49% 51% 50% 50% / 51% 49% 52% 48%',
        background:
          'radial-gradient(circle at 46% 38%, #8a2446 0%, #701b3a 56%, #5c152f 100%)',
        boxShadow:
          'inset 0 1px 5px rgba(255,255,255,0.1), inset 0 -3px 9px rgba(0,0,0,0.28), 0 3px 12px rgba(0,0,0,0.35)',
        rotate: '7deg',
      }}
      initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 0.55 }}
      animate={
        reduced
          ? { opacity: 1, scale: 1 }
          : {
              opacity: 1,
              scale: [0.55, 1.12, 1],
              transition: {
                delay: T.press,
                duration: 0.4,
                times: [0, 0.6, 1],
                ease: 'easeOut',
                opacity: { delay: T.press, duration: 0.12 },
              },
            }
      }
    />
  )

  if (reduced) {
    return (
      <HeroStage badge={badge}>
        {wax}
      </HeroStage>
    )
  }

  return (
    <HeroStage badge={badge}>
      {/* The wax, squished out at the press — it never leaves. */}
      {wax}

      {/* The impact flash. */}
      <motion.div
        className="absolute rounded-full"
        style={{
          left: CX - 120,
          top: CY - 120,
          width: 240,
          height: 240,
          background: 'radial-gradient(circle, #ffe9f0aa 0%, #d6708e44 40%, transparent 68%)',
          mixBlendMode: 'screen',
        }}
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{
          opacity: [0, 1, 0],
          scale: [0.3, 1.1, 1.3],
          transition: { delay: T.press, duration: 0.5, ease: 'easeOut', times: [0, 0.3, 1] },
        }}
      />

      {/* The stamp: down hard, grind, lift away. Die bottom lands at
          the badge's center. */}
      <motion.div
        className="absolute"
        style={{
          // The die's underside lands just past the badge's center, so
          // the press visibly covers the wax it leaves.
          left: CX - STAMP_W / 2,
          top: CY - STAMP_H + 24,
          width: STAMP_W,
          height: STAMP_H,
          transformOrigin: '50% 96%',
        }}
        initial={{ y: -340, opacity: 0 }}
        animate={{
          y: [-340, 0, 0, -380],
          opacity: [0, 1, 1, 1],
          transition: {
            delay: T.descend,
            duration: T.lift + T.liftDur - T.descend,
            times: [
              0,
              T.descendDur / (T.lift + T.liftDur - T.descend),
              (T.lift - T.descend) / (T.lift + T.liftDur - T.descend),
              1,
            ],
            ease: ['easeIn', 'linear', 'easeInOut'],
            opacity: { delay: T.descend, duration: 0.12 },
          },
        }}
      >
        {/* The impact squash and the setting twist. */}
        <motion.div
          style={{ transformOrigin: '50% 96%', width: '100%', height: '100%' }}
          animate={{
            scaleY: [1, 0.93, 1],
            rotate: [0, 0, -6, 5, -2, 0],
            transition: {
              scaleY: { delay: T.press, duration: 0.3, times: [0, 0.4, 1], ease: 'easeOut' },
              rotate: {
                delay: T.grind,
                duration: 0.6,
                times: [0, 0.1, 0.35, 0.6, 0.82, 1],
                ease: 'easeInOut',
              },
            },
          }}
        >
          <StampArt />
        </motion.div>
      </motion.div>
    </HeroStage>
  )
}
