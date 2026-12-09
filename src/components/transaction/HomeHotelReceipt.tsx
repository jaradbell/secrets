/**
 * 9H's transaction-completed state: a hotel booking, told as leaving
 * home. Same dark surface and develop-in receipt grammar as
 * SuitcaseReceipt, but the hero is a round stage
 * (celebrations/HomeHotelSwitch): a modern house on its lawn turns and
 * sinks through a hole in the floor, and a hotel turns and rises out
 * of the same hole, seats facing front, and a glow blooms behind it. The
 * check draws above the roof, and only then do "Booking confirmed" and
 * the booking's rows develop beneath. The hotel stays as the resting
 * hero. "Done" replays the moment.
 *
 * The motion follows Airbnb's mode-switching splash (60fps shot
 * airbnb-switching-splash): one object spins down through a round
 * mask while the next spins up out of it.
 *
 * Every beat is a delay off HH_T (celebrations/homeHotelTimeline.ts).
 * The miniatures are photoreal renders, so the receipt only mounts,
 * and its clock only starts, once they are decoded.
 */
import { motion } from 'framer-motion'
import { HomeHotelSwitch } from './celebrations/HomeHotelSwitch'
import { useHomeHotelArt, type HomeHotelArt } from './celebrations/homeHotelArt'
import { HH_EASE as EASE, HH_T as T } from './celebrations/homeHotelTimeline'

/** The demo booking. The provider's colors light the hotel. */
const BOOKING = {
  provider: 'Hotels.com',
  icon: '/providers/hotelsdotcom.svg',
  glow: ['#EF3346', '#FF9A5C', '#FF8A8F'],
  title: 'Hotel Figueroa',
  stay: 'May 22 \u2013 26 \u00b7 4 nights \u00b7 2 guests',
  checkIn: 'Thu, May 22 \u00b7 3:00 PM',
  code: '#HTL-5519',
  total: 1032,
} as const

/** Rows develop once the hotel has landed and the check has drawn. */
const develop = (i: number) => ({
  initial: { opacity: 0, filter: 'blur(14px)', y: 12 },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: { delay: T.textIn + i * 0.09, duration: 0.55, ease: EASE },
  },
  exit: { opacity: 0, filter: 'blur(10px)', transition: { duration: 0.12 } },
})

export function HomeHotelReceipt({ onDone }: { onDone: () => void }) {
  const art = useHomeHotelArt()
  return art ? <Receipt art={art} onDone={onDone} /> : null
}

function Receipt({ art, onDone }: { art: HomeHotelArt; onDone: () => void }) {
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
        <HomeHotelSwitch art={art} colors={[...BOOKING.glow]} />

        <motion.p {...develop(0)} className="mt-6 text-[22px] font-medium leading-7 text-white">
          Booking confirmed
        </motion.p>

        <motion.div {...develop(1)} className="mt-2.5">
          <p className="text-[15px] leading-snug text-white/85">{BOOKING.title}</p>
          <p className="mt-1 text-[14px] leading-snug text-white/55">{BOOKING.stay}</p>
        </motion.div>

        <motion.div
          {...develop(2)}
          className="mt-7 flex w-full max-w-[264px] flex-col rounded-[18px] border border-white/10 bg-white/[0.05]"
        >
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center overflow-hidden rounded-full bg-white">
                <img
                  src={BOOKING.icon}
                  alt=""
                  draggable={false}
                  className="h-[17px] w-[17px] scale-90 object-contain"
                />
              </span>
              <span className="text-[13px] font-medium text-white/85">{BOOKING.provider}</span>
            </span>
            <span className="text-[12px] tracking-[0.06em] text-white/45">{BOOKING.code}</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-3.5">
            <span className="text-[13px] text-white/60">Check-in</span>
            <span className="text-[13px] text-white/85">{BOOKING.checkIn}</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-3.5">
            <span className="text-[13px] text-white/60">Paid with Apple Pay</span>
            <span className="text-[13px] font-semibold text-white/85">
              ${BOOKING.total.toLocaleString()}
            </span>
          </div>
        </motion.div>

        <motion.button
          {...develop(3)}
          type="button"
          onClick={onDone}
          className="mt-8 flex h-12 w-full max-w-[264px] items-center justify-center rounded-full bg-white text-[14px] font-medium text-ink outline-none transition-transform duration-200 ease-out active:scale-[0.97]"
        >
          Done
        </motion.button>
      </div>
    </motion.div>
  )
}
