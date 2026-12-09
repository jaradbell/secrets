/**
 * The hotel room door — 9K's hero object, and the hotel answer to
 * FlightPorthole in city view. Same frame family (thick graphite frame,
 * beveled well), same three beats:
 *
 *   Context   the door, shut: a pale lacquered slab, brass room number,
 *             peephole, a keycard reader showing red over a brass lever,
 *             and a line of warm light under it — somebody left a lamp on.
 *   Delight   the reader goes green, the lever dips, and the door swings
 *             into the room: the photo of the hotel you just booked,
 *             stepping toward you as it opens, lamplight spilling past the
 *             jamb onto the wall.
 *   Confirm   the doorway dims — the room still there beneath — the check
 *             draws large across it, and the provider's colors leak from
 *             behind the frame.
 *
 * Delays are off ROOM_T (roomTimeline.ts).
 */
import { motion, useReducedMotion } from 'framer-motion'
import { FrameGlow } from './FrameGlow'
import { ROOM_EASE as EASE, ROOM_SWING_EASE, ROOM_T as T } from './roomTimeline'

const DOOR_W = 208
const DOOR_H = 326
const FRAME = 13
const WELL = 8
const OPEN_INSET = FRAME + WELL

/** How far the door swings in. Short of square, so its face stays a
    sliver against the left jamb rather than vanishing. */
const SWING = 85
/** How dark the doorway goes for the check: the room stays faintly lit. */
const DIM = 0.64

const BRASS = 'linear-gradient(180deg, #f0d9a0 0%, #cfa95c 45%, #94712f 100%)'

/** The check, drawn large across the dimmed doorway. */
function BigCheck({ at }: { at: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <motion.svg
        width="96"
        height="96"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ filter: 'drop-shadow(0 0 14px rgba(255,255,255,0.3))' }}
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

/** The keycard lock: a black glass reader with its status light, and the
    brass lever under it. */
function Lock({
  unlockAt,
  leverAt,
  reduced,
}: {
  unlockAt: number
  leverAt: number
  reduced: boolean
}) {
  return (
    <div className="absolute top-1/2 right-[12px] h-[68px] w-[22px] -translate-y-[42%]">
      {/* Reader plate. */}
      <div
        className="absolute inset-0 rounded-[7px]"
        style={{
          background: 'linear-gradient(165deg, #3d3a44 0%, #1c1a21 58%, #111015 100%)',
          boxShadow:
            '0 1px 2px rgba(0,0,0,0.4), 0 3px 6px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.2)',
        }}
      />
      {/* Status light — red while locked, green on the yes. */}
      <div className="absolute top-[9px] left-1/2 size-[5px] -translate-x-1/2">
        <motion.span
          className="absolute inset-0 rounded-full"
          initial={{
            backgroundColor: reduced ? '#4ade80' : '#ff5a4f',
            boxShadow: reduced
              ? '0 0 8px 2px rgba(74,222,128,0.75)'
              : '0 0 5px 1px rgba(255,90,79,0.55)',
          }}
          animate={{ backgroundColor: '#4ade80', boxShadow: '0 0 8px 2px rgba(74,222,128,0.75)' }}
          transition={{ delay: unlockAt, duration: reduced ? 0 : 0.12 }}
        />
        {/* The green's little bloom — the beep, seen. */}
        {!reduced && (
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{ border: '1px solid rgba(74,222,128,0.9)' }}
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: [0, 0.9, 0], scale: [1, 2.2, 4.6] }}
            transition={{ delay: unlockAt, duration: 0.55, times: [0, 0.2, 1], ease: 'easeOut' }}
          />
        )}
      </div>
      {/* Lever rose. */}
      <div
        className="absolute bottom-[8px] left-1/2 size-[15px] -translate-x-1/2 rounded-full"
        style={{
          background: 'radial-gradient(circle at 36% 30%, #f6e3b0 0%, #cfa95c 50%, #8a6a2c 100%)',
          boxShadow: '0 1px 2px rgba(0,0,0,0.5), inset 0 -1px 1px rgba(0,0,0,0.3)',
        }}
      />
      {/* Lever — pivots on the rose, dips, and returns as the door goes. */}
      <motion.div
        className="absolute right-[7px] bottom-[11.5px] h-[8px] w-[50px] rounded-full"
        style={{
          transformOrigin: 'calc(100% - 4px) 50%',
          background: BRASS,
          boxShadow: '0 2px 3px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.5)',
        }}
        initial={{ rotate: 0 }}
        animate={reduced ? { rotate: 0 } : { rotate: [0, -26, -26, 0] }}
        transition={{
          delay: leverAt,
          duration: 0.8,
          times: [0, 0.22, 0.55, 1],
          ease: ['easeOut', 'linear', 'easeInOut'],
        }}
      />
    </div>
  )
}

export function RoomDoor({
  photo,
  focus = '50% 50%',
  room,
  glowColors,
}: {
  /** What's behind the door: the booked hotel's own photo. */
  photo: string
  /** object-position keeping the photo's subject in the doorway's crop. */
  focus?: string
  /** The number on the door. */
  room: string
  /** The provider's palette — what the wall glows once the check lands. */
  glowColors: string[]
}) {
  const reduced = useReducedMotion() ?? false
  // Reduced motion: the door is already open, so the doorway dims and the
  // check draws as soon as the frame has developed — no hold, no swing.
  const unlockAt = reduced ? T.doorIn : T.unlock
  const leverAt = reduced ? T.doorIn : T.lever
  const swingAt = reduced ? T.doorIn : T.swing
  const dimAt = reduced ? T.doorIn + 0.3 : T.dim
  const checkAt = reduced ? T.doorIn + 0.5 : T.checkIn
  const glowAt = reduced ? checkAt : T.dim
  // Lamplight on the wall: in as the door clears the jamb, easing down as
  // the doorway dims — handing the wall to the provider glow.
  const spillIn = swingAt + 0.25
  const spillSettle = dimAt + 0.3
  const spillSpan = spillSettle + 0.8 - spillIn

  return (
    <motion.div
      className="relative"
      style={{ width: DOOR_W, height: DOOR_H }}
      initial={{ opacity: 0, scale: 0.92, filter: 'blur(16px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ delay: T.doorIn, duration: T.doorInDur, ease: EASE }}
    >
      {/* The provider's colors behind the frame, once the check lands. */}
      <FrameGlow colors={glowColors} at={glowAt} reduced={reduced} />

      {/* Lamplight spilling onto the wall once the door is open. */}
      <motion.div
        aria-hidden="true"
        className="absolute -inset-16 rounded-[40%]"
        style={{
          background:
            'radial-gradient(closest-side, rgba(255,186,110,0.62) 0%, rgba(255,186,110,0.26) 45%, rgba(255,186,110,0) 100%)',
          filter: 'blur(20px)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0.15] }}
        transition={{
          delay: spillIn,
          duration: spillSpan,
          times: [0, Math.min(1, 0.9 / spillSpan), (spillSettle - spillIn) / spillSpan, 1],
          ease: ['easeOut', 'linear', 'easeInOut'],
        }}
      />

      {/* Outer frame — graphite, lit from the top-left (the porthole's). */}
      <div
        className="absolute inset-0 rounded-[26px]"
        style={{
          background: 'linear-gradient(155deg, #55505d 0%, #332f39 40%, #1f1c23 100%)',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -1px 0 rgba(0,0,0,0.5), 0 30px 60px -24px rgba(0,0,0,0.75)',
        }}
      />
      {/* Bevel well — the jamb turning in toward the doorway. */}
      <div
        className="absolute rounded-[17px]"
        style={{
          inset: FRAME,
          background: 'linear-gradient(155deg, #15131a 0%, #2a2730 55%, #433e4a 100%)',
          boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.6)',
        }}
      />

      {/* The doorway — your room behind, the door swinging within. */}
      <div
        className="absolute overflow-hidden rounded-[12px] bg-[#120f0c]"
        style={{ inset: OPEN_INSET, perspective: 720 }}
      >
        {/* The room. A slow drift inward for as long as you look, and one
            step toward it as the door opens. */}
        <motion.div
          className="absolute inset-0"
          style={{ willChange: 'transform' }}
          initial={{ scale: reduced ? 1.06 : 1 }}
          animate={{ scale: reduced ? 1.06 : 1.12 }}
          transition={{ duration: 30, ease: 'linear' }}
        >
          <motion.img
            src={photo}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: focus, willChange: 'transform' }}
            initial={{ scale: reduced ? 1.07 : 1 }}
            animate={{ scale: 1.07 }}
            transition={{ delay: swingAt, duration: reduced ? 0 : 1.7, ease: EASE }}
          />
        </motion.div>

        {/* The door — hinged on the left, opening into the room. */}
        <motion.div
          className="absolute inset-0"
          style={{
            transformOrigin: 'left center',
            background: 'linear-gradient(172deg, #efece9 0%, #dedad7 52%, #c8c4c2 100%)',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.8), inset 1px 0 0 rgba(255,255,255,0.5), inset -2px 0 3px rgba(0,0,0,0.14), inset 0 -1px 0 rgba(0,0,0,0.2)',
          }}
          initial={{ rotateY: reduced ? SWING : 0, filter: 'brightness(1)' }}
          animate={{ rotateY: SWING, filter: 'brightness(0.48)' }}
          transition={{
            delay: swingAt,
            duration: reduced ? 0 : T.swingDur,
            ease: ROOM_SWING_EASE,
          }}
        >
          {/* A soft sheen down the lacquer. */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.22) 46%, rgba(255,255,255,0) 62%)',
            }}
          />
          {/* Room number — brass numerals. */}
          <div className="absolute inset-x-0 top-[13%] flex justify-center">
            <span
              className="text-[21px] leading-none font-medium tracking-[0.08em]"
              style={{
                backgroundImage: 'linear-gradient(180deg, #c99f55 0%, #a17a35 50%, #73531f 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter:
                  'drop-shadow(0 1px 0 rgba(255,255,255,0.65)) drop-shadow(0 -0.5px 0 rgba(60,40,10,0.3))',
              }}
            >
              {room}
            </span>
          </div>
          {/* Peephole. */}
          <div
            className="absolute top-[24.5%] left-1/2 size-[7px] -translate-x-1/2 rounded-full"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #8f8b97, #1c1a21)',
              boxShadow: '0 1px 0 rgba(255,255,255,0.7), 0 0 0 1.5px #b9954c',
            }}
          />

          <Lock unlockAt={unlockAt} leverAt={leverAt} reduced={reduced} />

          {/* Light under the door — the room is lit, and waiting. */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[16px]"
            style={{
              background:
                'linear-gradient(to top, rgba(255,176,92,0.7) 0%, rgba(255,176,92,0.22) 45%, rgba(255,176,92,0) 100%)',
            }}
          />
        </motion.div>

        {/* On arrival the doorway dims for the check. */}
        <motion.div
          className="absolute inset-0 bg-black"
          initial={{ opacity: reduced ? DIM : 0 }}
          animate={{ opacity: DIM }}
          transition={{ delay: dimAt, duration: reduced ? 0 : 0.6, ease: 'easeOut' }}
        />

        <BigCheck at={checkAt} />

        {/* Doorway depth on the opening, matching the glass's treatment. */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[12px]"
          style={{
            boxShadow:
              'inset 0 16px 30px -14px rgba(0,0,0,0.5), inset 0 -10px 24px -12px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.12)',
          }}
        />
      </div>
    </motion.div>
  )
}
