/**
 * Reserved Card — the restaurant celebration as the table's proof.
 *
 * The object is the tent card that actually marks a held table:
 * "RESERVED", with the evening's facts beneath a gold monogram ring.
 * It drops onto the table leaning back in perspective (grounded: it
 * stands where a tent card stands), does a proud little straighten —
 * the play — then leans up to face you full-on: this table is YOURS.
 * On the beat the card flares away and its monogram ring GROWS into
 * the badge's ring — the badge is the card's own mark, kept — and the
 * check draws inside it.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useMemo } from 'react'
import { Badge, CX, CY, FlareOut, HeroStage } from './restaurantBits'

export const CARD_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The card drops onto the table. */
  drop: 0.95,
  dropDur: 0.8,
  /** The proud straighten. */
  wobble: 2.0,
  /** It leans up to face the camera. */
  face: 2.55,
  /** The card flares; the monogram grows into the badge ring. */
  beat: 3.25,
  checkIn: 3.8,
  textIn: 4.15,
} as const

export const CARD_GLOW = ['#e8c07a', '#c23a5e', '#8b5fd6']

const CARD_W = 216
const CARD_H = 142
/** The monogram ring's diameter on the card face. */
const MONO = 56

export function ReservedCard() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const T = CARD_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={CARD_GLOW}
      // The ring grows out of the card's monogram.
      ring={{ mode: 'ripple', at: T.beat + 0.05, from: MONO / 176 }}
      glowAt={T.beat + 0.25}
      discAt={T.beat + 0.35}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage badge={badge}>
      <FlareOut at={T.beat} scale={2.1} origin={`${CX}px ${CY - 14}px`}>
        {/* The table plane: perspective for the tent card's lean. */}
        <div
          className="absolute"
          style={{
            left: CX - CARD_W / 2,
            top: CY - CARD_H / 2 - 4,
            width: CARD_W,
            height: CARD_H,
            perspective: 620,
          }}
        >
          {/* The drop, with a paper-weight bounce and a landing shadow. */}
          <motion.div
            className="absolute inset-0"
            initial={{ y: -260, opacity: 0 }}
            animate={{
              y: [-260, 0, -16, 0],
              opacity: 1,
              transition: {
                delay: T.drop,
                duration: T.dropDur,
                times: [0, 0.5, 0.72, 1],
                ease: ['easeIn', 'easeOut', 'easeIn'],
                opacity: { delay: T.drop, duration: 0.16 },
              },
            }}
          >
            {/* Lean: back in perspective → a straighten-wobble → face-on. */}
            <motion.div
              className="absolute inset-0 rounded-[12px]"
              style={{
                transformOrigin: '50% 100%',
                background:
                  'linear-gradient(168deg, #fbf6ec 0%, #efe6d4 55%, #ddd0b8 100%)',
                boxShadow:
                  '0 18px 30px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.8)',
              }}
              initial={{ rotateX: -28 }}
              animate={{
                rotateX: [-28, -28, -21, -28, -25, 0],
                rotateZ: [0, 0, -1.6, 1.2, 0, 0],
                scale: [1, 1, 1, 1, 1, 1.04],
                transition: {
                  delay: T.drop + 0.2,
                  duration: T.face + 0.5 - T.drop - 0.2,
                  times: [0, 0.38, 0.47, 0.56, 0.66, 1],
                  ease: 'easeInOut',
                },
              }}
            >
              <p
                className="absolute w-full text-center text-[15px] font-medium"
                style={{
                  top: 14,
                  letterSpacing: '0.34em',
                  color: '#3d3428',
                  fontFamily: 'Georgia, serif',
                }}
              >
                RESERVED
              </p>
              {/* The monogram ring — the badge's seed, seated on the
                  card so its center matches the badge's home. */}
              <div
                className="absolute flex items-center justify-center rounded-full"
                style={{
                  left: CARD_W / 2 - MONO / 2,
                  top: 47,
                  width: MONO,
                  height: MONO,
                  border: '2px solid #b8894a',
                  boxShadow: 'inset 0 0 0 1px rgba(184,137,74,0.35)',
                }}
              >
                <span
                  className="text-[22px]"
                  style={{ fontFamily: 'Georgia, serif', color: '#b8894a' }}
                >
                  V
                </span>
              </div>
              <p
                className="absolute w-full text-center text-[11px]"
                style={{ top: 114, letterSpacing: '0.08em', color: '#8d8270' }}
              >
                Table for 2 · 7:30 PM
              </p>
            </motion.div>
          </motion.div>
        </div>
      </FlareOut>
    </HeroStage>
  )
}
