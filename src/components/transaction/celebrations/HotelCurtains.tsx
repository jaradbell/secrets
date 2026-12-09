/**
 * The hotel morning — 9L's scene, and the hotel answer to FlightPorthole
 * in city view. Not an object on the surface: the scene IS the surface.
 * The whole screen is the room's floor-to-ceiling glass, with sheer
 * linen drawn across it, and you're standing at it.
 *
 *   Context   the sheers drawn edge to edge, daylight glowing through
 *             the linen, a soft ghost of the view behind the cloth. The
 *             folds drift a little: it's fabric, and the room is quiet.
 *   Delight   air comes through and the folds stir; without a stop
 *             that becomes the draw — the seam opening from the top
 *             down, a line of pure light widening — and you go through
 *             the sheers as they part. The view resolves out of the
 *             light, pushes toward you and racks into focus: the city
 *             you're going to, full bleed, its name set large over it
 *             like the title of an establishing shot.
 *   Confirm   the day dims — the city still there beneath — the name
 *             lifts to the top of the screen, and the check
 *             (CurtainCheck, laid out by the receipt) draws where the
 *             name was.
 *
 * The cloth is SheerCloth (a shader); the view is the destination's
 * aerial from 9I (flightCityData), so the two celebrations share one
 * library of cities. Delays are off CURTAIN_T (curtainTimeline.ts).
 */
import { motion, useReducedMotion } from 'framer-motion'
import { SheerCloth } from './SheerCloth'
import { CURTAIN_EASE as EASE, CURTAIN_T as T } from './curtainTimeline'

/** When the check draws: straight after the frame develops when motion
    is reduced, on the clock's beat otherwise. */
const checkAt = (reduced: boolean) => (reduced ? T.windowIn + 0.5 : T.checkIn)

/**
 * The check, drawn large over the dimmed view. Lives in the receipt's
 * layout — the scene behind it is HotelCurtains.
 */
export function CurtainCheck() {
  const reduced = useReducedMotion() ?? false
  const at = checkAt(reduced)
  return (
    <div className="relative size-24">
      <motion.svg
        width="96"
        height="96"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ filter: 'drop-shadow(0 2px 16px rgba(0,0,0,0.35))' }}
        initial={{ opacity: 0, scale: 0.86 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: at, duration: 0.55, ease: EASE }}
      >
        <motion.path
          d="M5 12.5 10 17.5 19 7"
          stroke="#fff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: at + 0.05, duration: 0.6, ease: EASE }}
        />
      </motion.svg>
    </div>
  )
}

/** Where the city's name rests once the check has landed: its top edge,
    and its size. */
const LABEL_TOP = 58
const LABEL_SIZE = 10
/** How far below that it's set while it's the title. */
const TITLE_DROP = 204
/** The title's size: as large as the name's length lets it be. */
const titleSize = (city: string) =>
  city.length <= 7 ? 32 : city.length <= 11 ? 26 : city.length <= 14 ? 21 : 18

/**
 * The city's name. It develops letter by letter, large, over the view —
 * then, as the day dims, lifts and shrinks to a label at the top of the
 * screen, leaving its place to the check.
 */
function CityTitle({
  city,
  at,
  restAt,
  reduced,
}: {
  city: string
  at: number
  /** When it gives way to the check. */
  restAt: number
  reduced: boolean
}) {
  const size = titleSize(city)
  const rest = { y: 0, scale: LABEL_SIZE / size, opacity: 0.6 }
  return (
    <>
      {/* A little shade under the title, so it reads on any sky. */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 h-[190px]"
          style={{
            top: LABEL_TOP + TITLE_DROP + size / 2 - 95,
            background:
              'radial-gradient(60% 50% at 50% 50%, rgba(24,14,4,0.34) 0%, rgba(24,14,4,0.14) 55%, rgba(24,14,4,0) 100%)',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{
            delay: at - 0.1,
            duration: restAt + 0.7 - at,
            times: [0, 0.7 / (restAt + 0.7 - at), (restAt + 0.1 - at) / (restAt + 0.7 - at), 1],
            ease: 'easeOut',
          }}
        />
      )}
      <motion.p
        aria-label={city}
        className="pointer-events-none absolute inset-x-0 pl-[0.24em] text-center font-medium leading-none tracking-[0.24em] whitespace-pre text-white uppercase"
        style={{
          top: LABEL_TOP,
          fontSize: size,
          transformOrigin: '50% 0%',
          textShadow: '0 1px 18px rgba(40,20,0,0.5)',
        }}
        initial={reduced ? rest : { y: TITLE_DROP, scale: 1, opacity: 0.97 }}
        animate={rest}
        transition={{
          delay: restAt - 0.05,
          duration: reduced ? 0 : 0.95,
          ease: EASE,
        }}
      >
        {[...city].map((ch, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="inline-block"
            initial={{ opacity: 0, filter: 'blur(10px)', y: reduced ? 0 : 10 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{
              delay: at + (reduced ? 0 : i * 0.035),
              duration: 0.7,
              ease: EASE,
            }}
          >
            {ch}
          </motion.span>
        ))}
      </motion.p>
    </>
  )
}

/** The scene: fills its parent (the receipt surface). */
export function HotelCurtains({
  view,
  city,
}: {
  /** The destination behind the sheers (flightCityData's cityView). */
  view: string
  /** The destination's name, set over the view once it clears. */
  city: string
}) {
  const reduced = useReducedMotion() ?? false
  // Reduced motion: no sheers — the view is simply there, and the day
  // dims for the check as soon as the surface has developed.
  const partAt = reduced ? T.windowIn : T.part
  const labelAt = reduced ? T.windowIn + 0.1 : T.label
  const dimAt = reduced ? T.windowIn + 0.3 : T.dim
  const SETTLE = [0.3, 0.6, 0.3, 1] as const
  // The view's move: still behind the sheers, a push toward you as they
  // part, then the long slow drift it keeps for as long as you look.
  const PUSH = 2.4
  const DRIFT = 30
  const bloomSpan = partAt + 2.1

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0d0b10]">
      {/* The destination. Soft and over-bright while the linen is in
          front of it — a ghost of a skyline — then it racks into focus
          and the exposure settles. */}
      <motion.div
        className="absolute -inset-4"
        initial={{
          filter: reduced
            ? 'brightness(1) saturate(1) blur(0px)'
            : 'brightness(1.3) saturate(0.75) blur(4px)',
        }}
        animate={{ filter: 'brightness(1) saturate(1) blur(0px)' }}
        transition={{ delay: partAt + 0.2, duration: reduced ? 0 : 1.5, ease: SETTLE }}
      >
        <motion.img
          src={view}
          alt=""
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ willChange: 'transform' }}
          initial={{ scale: reduced ? 1.08 : 1 }}
          animate={{ scale: reduced ? 1.08 : [1, 1, 1.1, 1.17] }}
          transition={{
            duration: DRIFT,
            times: [0, partAt / DRIFT, (partAt + PUSH) / DRIFT, 1],
            ease: ['linear', [0.2, 0.6, 0.25, 1], 'linear'],
          }}
        />
        {/* Haze over the distance — a view from a high floor. */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,232,200,0.22) 0%, rgba(255,240,220,0.08) 32%, rgba(255,255,255,0) 55%)',
          }}
        />
      </motion.div>

      {/* The exposure: the day through linen is a glow; as the gap opens
          it swells, then burns off as the eye catches up. Under the
          sheers, so the cloth keeps its folds. */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(110% 80% at 50% 30%, rgba(255,251,240,1) 0%, rgba(255,240,212,0.9) 50%, rgba(255,226,186,0.7) 100%)',
          }}
          initial={{ opacity: 0.22 }}
          animate={{ opacity: [0.22, 0.22, 0.42, 0] }}
          transition={{
            duration: bloomSpan,
            times: [0, partAt / bloomSpan, (partAt + 0.5) / bloomSpan, 1],
            ease: ['linear', 'easeInOut', SETTLE],
          }}
        />
      )}

      {/* The sheers. */}
      {!reduced && <SheerCloth breezeAt={T.breeze} partAt={partAt} partDur={T.partDur} />}

      {/* On arrival the day dims for the check and the receipt — lightest
          up in the sky, deepest where the rows sit. */}
      <motion.div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,8,12,0.42) 0%, rgba(10,8,12,0.58) 34%, rgba(10,8,12,0.74) 62%, rgba(10,8,12,0.84) 100%)',
        }}
        initial={{ opacity: reduced ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: dimAt, duration: reduced ? 0 : 0.6, ease: 'easeOut' }}
      />

      <CityTitle city={city} at={labelAt} restAt={dimAt} reduced={reduced} />
    </div>
  )
}
