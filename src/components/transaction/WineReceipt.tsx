/**
 * 9G's transaction-completed state — the restaurant booking as a POP.
 * Same dark surface and develop-in receipt grammar as
 * ReservationReceipt, but the hero is the wine bottle (celebrations/
 * WineSpin): the bottle is set, the tension builds until the pop — and
 * the cork flies AT YOU, its muselet plaque seating as the medal the
 * check draws on. The badge is a piece of the bottle, delivered by the
 * act. Only then do the receipt rows develop beneath. "Done" replays
 * the moment.
 *
 * Every beat is a delay off WINE_T (celebrations/wineTimeline.ts).
 */
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { WineSpin } from './celebrations/WineSpin'
import { WINE_EASE as EASE, WINE_T as T } from './celebrations/wineTimeline'
import type { ReservationSlots } from './reservationFlow'

/** Rows develop once the flare has passed and the check has landed. */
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

export function WineReceipt({
  place,
  slots,
  onDone,
  hero,
}: {
  place: string
  slots: ReservationSlots
  onDone: () => void
  /** The act above the copy — defaults to the classic WineSpin pop. */
  hero?: ReactNode
}) {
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
        {hero ?? <WineSpin />}

        <motion.p {...develop(0)} className="mt-6 text-[22px] font-medium leading-7 text-white">
          Reservation confirmed
        </motion.p>

        <motion.div {...develop(1)} className="mt-2.5">
          <p className="text-[15px] leading-snug text-white/85">{place}</p>
          <p className="mt-1 text-[14px] leading-snug text-white/55">
            {slots.date?.split(',')[0] ?? 'Saturday'} · {slots.time ?? '7:30 PM'} ·{' '}
            {slots.party ? `${slots.party} guests` : '2 guests'}
          </p>
        </motion.div>

        <motion.div
          {...develop(2)}
          className="mt-7 flex w-full max-w-[264px] items-center justify-between rounded-[18px] border border-white/10 bg-white/[0.05] px-4 py-3.5"
        >
          <span className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center overflow-hidden rounded-full bg-white">
              <img
                src="/providers/opentable.svg"
                alt=""
                draggable={false}
                className="size-4 object-contain"
              />
            </span>
            <span className="text-[13px] font-medium text-white/85">OpenTable</span>
          </span>
          <span className="text-[12px] tracking-[0.06em] text-white/45">#VLT-8127</span>
        </motion.div>

        <motion.button
          {...develop(3)}
          type="button"
          onClick={onDone}
          className="mt-9 flex h-12 w-full max-w-[264px] items-center justify-center rounded-full bg-white text-[14px] font-medium text-ink outline-none transition-transform duration-200 ease-out active:scale-[0.97]"
        >
          Done
        </motion.button>
      </div>
    </motion.div>
  )
}
