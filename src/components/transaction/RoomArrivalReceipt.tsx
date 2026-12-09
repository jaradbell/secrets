/**
 * 9K's transaction-completed state: a hotel booking told the way 9I
 * tells a flight — establish context, delight, confirm. Same dark
 * surface and develop-in receipt grammar as FlightBookingReceipt; the
 * hero is a hotel room door (celebrations/RoomDoor): it develops in
 * shut, the keycard reader goes green, and it swings in on the room you
 * booked. The doorway dims, the check lands on it, and only then do
 * "Hotel booked" and the booking's rows develop beneath. "Done" replays.
 *
 * Every beat is a delay off ROOM_T (celebrations/roomTimeline.ts).
 */
import { motion, useReducedMotion } from 'framer-motion'
import { RoomDoor } from './celebrations/RoomDoor'
import { ROOM_EASE as EASE, ROOM_T as T } from './celebrations/roomTimeline'
import { ROOM_TRIP, type RoomBooking } from './roomArrivalData'

/** Rows develop once the check has landed on the doorway. */
const developAt = (textAt: number) => (i: number) => ({
  initial: { opacity: 0, filter: 'blur(14px)', y: 12 },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: { delay: textAt + i * 0.09, duration: 0.55, ease: EASE },
  },
  exit: { opacity: 0, filter: 'blur(10px)', transition: { duration: 0.12 } },
})

export function RoomArrivalReceipt({
  booking,
  onDone,
}: {
  booking: RoomBooking
  onDone: () => void
}) {
  const { provider } = booking
  // Reduced motion: the door skips straight to the check (see RoomDoor),
  // so the copy follows it instead of waiting out the full clock.
  const reduced = useReducedMotion() ?? false
  const develop = developAt(reduced ? T.doorIn + 0.9 : T.textIn)
  return (
    <motion.div
      className="absolute inset-0 z-50 overflow-hidden"
      style={{
        background:
          'radial-gradient(130% 110% at 30% 8%, #262130 0%, #17141b 55%, #0e0c11 100%)',
      }}
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: T.surfaceDelay, duration: T.surface, ease: 'easeOut' },
      }}
      exit={{ opacity: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } }}
    >
      <div className="flex h-full flex-col items-center justify-center px-10 text-center">
        <RoomDoor
          photo={booking.photo}
          focus={booking.focus}
          room={booking.room}
          glowColors={provider.glow}
        />

        <motion.p {...develop(0)} className="mt-7 text-[22px] font-medium leading-7 text-white">
          Hotel booked
        </motion.p>

        <motion.div {...develop(1)} className="mt-2.5">
          <p className="text-[15px] leading-snug text-white/85">{booking.hotel}</p>
          <p className="mt-1 text-[14px] leading-snug text-white/55">
            {ROOM_TRIP.dates} &middot; {ROOM_TRIP.nights} nights &middot; {ROOM_TRIP.guests} guests
          </p>
        </motion.div>

        <motion.div
          {...develop(2)}
          className="mt-6 flex w-full max-w-[264px] flex-col rounded-[18px] border border-white/10 bg-white/[0.05]"
        >
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center overflow-hidden rounded-full bg-white">
                <img
                  src={provider.icon}
                  alt=""
                  draggable={false}
                  className={`${provider.iconClass} scale-90 object-contain`}
                />
              </span>
              <span className="text-[13px] font-medium text-white/85">{provider.name}</span>
            </span>
            <span className="text-[12px] tracking-[0.06em] text-white/45">{booking.code}</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-3.5">
            <span className="text-[13px] text-white/60">Paid with Apple Pay</span>
            <span className="text-[13px] font-semibold text-white/85">
              ${booking.total.toLocaleString()}
            </span>
          </div>
        </motion.div>

        <motion.button
          {...develop(3)}
          type="button"
          onClick={onDone}
          className="mt-7 flex h-12 w-full max-w-[264px] items-center justify-center rounded-full bg-white text-[14px] font-medium text-ink outline-none transition-transform duration-200 ease-out active:scale-[0.97]"
        >
          Done
        </motion.button>
      </div>
    </motion.div>
  )
}
