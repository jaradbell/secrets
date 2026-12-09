/**
 * Grand Opening — the Airbnb finish-home pattern (60fps shot
 * airbnb-listing-onboarding-finish-home-animation) translated to the
 * restaurant lab: a real 3D clay miniature (public/grand-opening/*)
 * that gets BUILT, piece by piece, and stays.
 *
 * The construction: the furnished interior RISES into place first —
 * the story visible: tables, candles, a stocked bar. The building
 * shell drops onto it and settles. The roof slides on from the
 * top-left along the isometric axis (the reference's signature beat,
 * ease-out, no spring) and the whole building takes the impact with a
 * tiny squash. The trees drop in at the corners, the chalkboard menu
 * lands by the door, and the lights warm up, spilling amber onto the
 * sidewalk.
 *
 * The ending stays in the miniature's own language — no flare-out, no
 * dark disc, no mesh-gradient ring (they fought the clay render's
 * warmth). The restaurant IS the resting hero, like 9H's plate, and
 * the confirmation arrives as signage: a warm amber NEON CHECK
 * flickers on over the rooftop, the check drawing itself like a tube
 * igniting — the same light as the windows and lanterns.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { CX, CY, HeroStage, useBlackKeyCutout } from './restaurantBits'

export const GO_T = {
  surfaceDelay: 0.65,
  /** The furnished interior rises into place — the story visible. */
  lot: 0.95,
  /** The building shell drops on over it and settles. */
  walls: 1.6,
  /** The roof slides on from the top-left along the iso axis... */
  roof: 2.05,
  roofDur: 0.7,
  /** ...and the building takes the landing with a tiny squash. */
  seat: 2.75,
  /** The greenery and the menu board drop in out front. */
  trees: 2.6,
  treeStagger: 0.18,
  sign: 2.95,
  /** The lights warm up — open for the evening. */
  glowOn: 3.2,
  /** The neon check flickers on over the rooftop. */
  neon: 3.75,
  textIn: 4.4,
} as const

/** The reference's ease — clean strong ease-out. */
const EASE = [0.22, 1, 0.36, 1] as const

// ── Registration ─────────────────────────────────────────────────────
// The night renders are generated from one master; each piece's
// subject bbox is measured and mapped onto the master's composition.
// Master subject: x 190–863 (center 526.5), y 163–818.
const S = 0.32
const BOX = 1024 * S
const LEFT = CX - 526.5 * S
const TOP = CY - 490.5 * S
/** The cutaway render sits lower and right of the master — align its
    ground line and center (bbox center 538, bottom 861). */
const CUT_DX = (526.5 - 538) * S
const CUT_DY = (818 - 861) * S
/** The roof render (bbox x 159–898, y 264–683) came out ~10% larger
    than the master shows it seated — its layer gets its own scale so
    the slab maps exactly onto the master's roof (x0 190, y0 163). */
const RS = S * (673 / 739)
const ROOF_BOX = 1024 * RS
const ROOF_LEFT = LEFT + 190 * S - 159 * RS
const ROOF_TOP = TOP + 163 * S - 264 * RS
/** The roof's approach: from up-left along the isometric axis. */
const ROOF_FROM: [number, number] = [-58, -34]

/** Ground line and building edges (src px → display). */
const GROUND = TOP + 818 * S
const BLDG_L = LEFT + 190 * S
const BLDG_R = LEFT + 863 * S

const layerStyle = (dx = 0, dy = 0) => ({
  left: LEFT + dx,
  top: TOP + dy,
  width: BOX,
  height: BOX,
})
const roofStyle = { left: ROOF_LEFT, top: ROOF_TOP, width: ROOF_BOX, height: ROOF_BOX }
/** The dark slab reads against the dark room with a slight lift. */
const ROOF_FILTER = 'drop-shadow(0 14px 20px rgba(0,0,0,0.55)) brightness(1.18) saturate(1.05)'

/** A dropped-in prop (tree, sign): placed by its ground point, falls a
    short way and settles on a soft spring — construction, not a pop. */
function Prop({
  src,
  x,
  bottom,
  h,
  srcBounds,
  at,
  flip = false,
  tilt = 0,
  reduced,
}: {
  src: string
  x: number
  bottom: number
  h: number
  /** The subject's [center x, bottom y, height] in its 1024 frame. */
  srcBounds: [number, number, number]
  at: number
  flip?: boolean
  tilt?: number
  reduced?: boolean
}) {
  const [scx, sby, sbh] = srcBounds
  const box = (h * 1024) / sbh
  const style = {
    left: x - (scx / 1024) * box,
    top: bottom - (sby / 1024) * box,
    width: box,
    height: box,
    transformOrigin: '50% 78%',
  }
  const img = (
    <img
      src={src}
      alt=""
      draggable={false}
      className="absolute left-0 top-0 select-none"
      style={{
        width: box,
        height: box,
        transform: flip ? 'scaleX(-1)' : undefined,
        filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.5))',
      }}
    />
  )
  if (reduced) {
    return (
      <div className="absolute" style={style}>
        {img}
      </div>
    )
  }
  return (
    <motion.div
      className="absolute"
      style={style}
      initial={{ opacity: 0, y: -26, scale: 0.78, rotate: tilt }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: 0,
        transition: {
          delay: at,
          y: { delay: at, type: 'spring', stiffness: 300, damping: 17 },
          rotate: { delay: at, type: 'spring', stiffness: 220, damping: 14 },
          scale: { delay: at, duration: 0.45, ease: EASE },
          opacity: { delay: at, duration: 0.2 },
        },
      }}
    >
      {img}
    </motion.div>
  )
}

/** The confirmation, in the miniature's language: an amber neon check
    sign over the rooftop — it flickers on like a tube igniting, then
    the check draws itself. The same light as the windows. */
function NeonCheck({ at, reduced }: { at: number; reduced: boolean }) {
  return (
    <motion.svg
      width="84"
      height="84"
      viewBox="0 0 84 84"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        // Hovering centered just above the roofline — the cloche act's
        // hovering-check grammar, not parked on the slab.
        left: CX - 42,
        top: TOP + 163 * S - 22 - 42,
        filter:
          'drop-shadow(0 0 6px rgba(255,178,100,0.9)) drop-shadow(0 0 20px rgba(255,150,70,0.45))',
      }}
      initial={reduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
      animate={
        reduced
          ? { opacity: 1, scale: 1 }
          : {
              opacity: [0, 1, 0.35, 1],
              scale: 1,
              transition: {
                delay: at,
                duration: 0.55,
                times: [0, 0.3, 0.45, 1],
                scale: { delay: at, duration: 0.5, ease: EASE },
              },
            }
      }
    >
      <circle cx="42" cy="42" r="30" stroke="#ffc47e" strokeWidth="2.5" />
      <motion.path
        d="M29.5 43 38 51.5 54.5 33.5"
        stroke="#ffd9a0"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={reduced ? { duration: 0 } : { delay: at + 0.3, duration: 0.45, ease: EASE }}
      />
    </motion.svg>
  )
}

export function GrandOpening() {
  const reduced = useReducedMotion() ?? false
  // Premultiplied-dark edges read as contact shadow on the dark room.
  // Lowered hi keeps the plum roof, the shadowed wall sides and the
  // chalkboard face from keying away.
  const cutaway = useBlackKeyCutout('/grand-opening/grand-cutaway.jpg', { maxSize: 512, hi: 50 })
  const body = useBlackKeyCutout('/grand-opening/grand-body.jpg', { maxSize: 512, hi: 50 })
  const roof = useBlackKeyCutout('/grand-opening/grand-roof.jpg', { maxSize: 512, hi: 24 })
  const tree = useBlackKeyCutout('/grand-opening/grand-tree.jpg', { maxSize: 256, hi: 50 })
  const sign = useBlackKeyCutout('/grand-opening/grand-sign.jpg', { maxSize: 256, hi: 30 })
  const T = GO_T

  /** The warm ambience behind the scene — lifts the room the moment
      the build starts, blooming wider when the lights come on. */
  const halo = (at: number, peak: number) => (
    <motion.div
      className="pointer-events-none absolute"
      style={{
        left: CX - 150,
        top: CY - 130,
        width: 300,
        height: 260,
        background:
          'radial-gradient(50% 50% at 50% 50%, rgba(232,160,92,0.8) 0%, rgba(217,95,128,0.25) 55%, rgba(232,160,92,0) 100%)',
        mixBlendMode: 'screen',
      }}
      initial={{ opacity: reduced ? peak : 0 }}
      animate={{
        opacity: peak,
        transition: { delay: at, duration: 0.9, ease: 'easeOut' },
      }}
    />
  )

  const pool = (
    <motion.div
      className="absolute"
      style={{
        left: CX - 105,
        top: GROUND - 16,
        width: 190,
        height: 48,
        background:
          'radial-gradient(50% 50% at 50% 50%, rgba(240,181,106,0.85) 0%, rgba(240,181,106,0) 100%)',
      }}
      initial={{ opacity: reduced ? 0.26 : 0 }}
      animate={{
        opacity: 0.26,
        transition: { delay: T.glowOn + 0.15, duration: 0.8, ease: 'easeOut' },
      }}
    />
  )

  const props = (
    <>
      {tree && (
        <>
          <Prop
            src={tree}
            x={BLDG_L - 14}
            bottom={GROUND - 2}
            h={64}
            srcBounds={[517, 805, 620]}
            at={T.trees}
            reduced={reduced}
          />
          <Prop
            src={tree}
            x={BLDG_R + 10}
            bottom={GROUND - 10}
            h={52}
            srcBounds={[517, 805, 620]}
            at={T.trees + T.treeStagger}
            flip
            reduced={reduced}
          />
        </>
      )}
      {sign && (
        <Prop
          src={sign}
          x={CX - 92}
          bottom={GROUND + 4}
          h={48}
          srcBounds={[536, 839, 640]}
          at={T.sign}
          tilt={-7}
          reduced={reduced}
        />
      )}
    </>
  )

  // ── Reduced motion: the finished restaurant, lit, sign on. ─────────
  if (reduced) {
    return (
      <HeroStage badge={null}>
        {halo(0, 0.3)}
        {body && (
          <div className="absolute" style={layerStyle()}>
            <img src={body} alt="" draggable={false} className="absolute left-0 top-0 size-full select-none" />
          </div>
        )}
        {roof && (
          <div className="absolute" style={roofStyle}>
            <img
              src={roof}
              alt=""
              draggable={false}
              className="absolute left-0 top-0 size-full select-none"
              style={{ filter: ROOF_FILTER }}
            />
          </div>
        )}
        {pool}
        {props}
        <NeonCheck at={0} reduced />
      </HeroStage>
    )
  }

  return (
    <HeroStage badge={null}>
      {halo(T.lot, 0.16)}
      {halo(T.glowOn, 0.3)}

      {/* 1 · The foundation: the furnished interior rises into place.
          It fades away beneath the shell once the building closes. */}
      {cutaway && (
        <motion.div
          className="absolute"
          style={{ ...layerStyle(CUT_DX, CUT_DY), transformOrigin: '50% 72%' }}
          initial={{ opacity: 0, y: 42, scale: 0.96, filter: 'blur(6px)' }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
            transition: { delay: T.lot, duration: 0.7, ease: EASE },
          }}
        >
          <motion.img
            src={cutaway}
            alt=""
            draggable={false}
            className="absolute left-0 top-0 size-full select-none"
            animate={{
              opacity: [1, 0],
              transition: { delay: T.walls + 0.3, duration: 0.35, ease: 'easeIn' },
            }}
          />
        </motion.div>
      )}

      {/* The building takes the roof's landing with a tiny squash —
          the impact that makes the assembly physical. */}
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: `${CX}px ${GROUND}px` }}
        animate={{
          scaleY: [1, 0.98, 1],
          scaleX: [1, 1.012, 1],
          transition: { delay: T.seat, duration: 0.32, times: [0, 0.4, 1], ease: 'easeOut' },
        }}
      >
        {/* 2 · The shell drops on over the interior and settles. */}
        {body && (
          <motion.div
            className="absolute"
            style={layerStyle()}
            initial={{ opacity: 0, y: -64 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                y: { delay: T.walls, type: 'spring', stiffness: 260, damping: 21 },
                opacity: { delay: T.walls, duration: 0.2 },
              },
            }}
          >
            <motion.img
              src={body}
              alt=""
              draggable={false}
              className="absolute left-0 top-0 size-full select-none"
              animate={{
                filter: ['brightness(1)', 'brightness(1.14) saturate(1.06)', 'brightness(1.04)'],
                transition: { delay: T.glowOn, duration: 0.9, times: [0, 0.5, 1], ease: 'easeOut' },
              }}
            />
          </motion.div>
        )}

        {/* 3 · The roof move: slides on from the top-left along the
            isometric grid. Ease-out, no spring — the signature. */}
        {roof && (
          <motion.div
            className="absolute"
            style={roofStyle}
            initial={{ opacity: 0, x: ROOF_FROM[0], y: ROOF_FROM[1] }}
            animate={{
              opacity: 1,
              x: 0,
              y: 0,
              transition: {
                delay: T.roof,
                duration: T.roofDur,
                ease: EASE,
                opacity: { delay: T.roof, duration: 0.25 },
              },
            }}
          >
            <img
              src={roof}
              alt=""
              draggable={false}
              className="absolute left-0 top-0 size-full select-none"
              style={{ filter: ROOF_FILTER }}
            />
          </motion.div>
        )}
      </motion.div>

      {pool}

      {/* 4 · The props drop in out front: trees, then the menu board. */}
      {props}

      {/* 5 · The confirmation: the rooftop neon check flickers on. */}
      <NeonCheck at={T.neon} reduced={false} />
    </HeroStage>
  )
}
