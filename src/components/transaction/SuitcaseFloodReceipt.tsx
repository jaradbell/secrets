/**
 * 9M's transaction-completed state — 9J's packed bag (SuitcaseReceipt),
 * packed for the trip and ending in a flood of the provider's color
 * (celebrations/SuitcaseFloodPack). What pours into the bag is the
 * trip's and as much as its length calls for; as the bag shuts the
 * camera rushes in on its shell until the color is the whole screen,
 * the check draws on it, and the color draws in to the badge. "Booking
 * confirmed" and the booking's rows develop in the dark the color
 * leaves behind. "Done" replays the moment.
 *
 * Every beat is a delay off the run's clock
 * (celebrations/suitcaseFloodTimeline.ts), which stretches with the
 * packing.
 */
import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { SuitcaseFloodPack } from './celebrations/SuitcaseFloodPack'
import type { SuitcaseTripArt } from './celebrations/suitcaseArt'
import {
  SUITCASE_EASE as EASE,
  suitcaseFloodTimeline,
  type SuitcaseFloodT,
} from './celebrations/suitcaseFloodTimeline'
import type { SuitcaseProvider } from './suitcaseData'
import type { TripBooking } from './suitcaseTrips'

/** Rows develop as the color draws back off them. */
const develop = (T: SuitcaseFloodT, i: number) => ({
  initial: { opacity: 0, filter: 'blur(14px)', y: 12 },
  animate: {
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: { delay: T.textIn + i * 0.09, duration: 0.55, ease: EASE },
  },
  exit: { opacity: 0, filter: 'blur(10px)', transition: { duration: 0.12 } },
})

export function SuitcaseFloodReceipt({
  provider,
  trip,
  art,
  onDone,
}: {
  provider: SuitcaseProvider
  /** The stay being confirmed, and what it packs. */
  trip: TripBooking
  /** The provider-colored bag and the trip's packing, prepared before
      the clock starts. */
  art: SuitcaseTripArt
  onDone: () => void
}) {
  const { code } = provider.booking
  const T = useMemo(() => suitcaseFloodTimeline(trip.packing.length), [trip.packing.length])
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
        <SuitcaseFloodPack
          art={art}
          packing={trip.packing}
          shell={provider.shell}
          colors={provider.glow}
          t={T}
        />

        <motion.p {...develop(T, 0)} className="mt-6 text-[22px] font-medium leading-7 text-white">
          Booking confirmed
        </motion.p>

        <motion.div {...develop(T, 1)} className="mt-2.5">
          <p className="text-[15px] leading-snug text-white/85">{trip.title}</p>
          <p className="mt-1 text-[14px] leading-snug text-white/55">
            {trip.dates} &middot; {trip.nights} nights &middot; {trip.guests} guests
          </p>
        </motion.div>

        <motion.div
          {...develop(T, 2)}
          className="mt-7 flex w-full max-w-[264px] flex-col rounded-[18px] border border-white/10 bg-white/[0.05]"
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
            <span className="text-[12px] tracking-[0.06em] text-white/45">{code}</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-3.5">
            <span className="text-[13px] text-white/60">Check-in</span>
            <span className="text-[13px] text-white/85">{trip.checkIn}</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-3.5">
            <span className="text-[13px] text-white/60">Paid with Apple Pay</span>
            <span className="text-[13px] font-semibold text-white/85">
              ${trip.total.toLocaleString()}
            </span>
          </div>
        </motion.div>

        <motion.button
          {...develop(T, 3)}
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
