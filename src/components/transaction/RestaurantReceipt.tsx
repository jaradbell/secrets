/**
 * The restaurant lab's transaction-completed home — 9H's receipt
 * (PlateReceipt), generalized: the same dark surface, copy, provider
 * row, and Done, with the hero act and its textIn beat injected. Every
 * lab option plays its act inside this one home so the variants are
 * compared apples to apples.
 */
import { motion } from 'framer-motion'
import type { Easing } from 'framer-motion'
import type { ReactNode } from 'react'
import { R_EASE as EASE } from './celebrations/restaurantBits'

/** fake in → hold → snap out → wait → real in */
const FEINT_EASE: Easing[] = [[...EASE], 'linear', 'easeIn', 'linear', [...EASE]]
import type { ReservationSlots } from './reservationFlow'

/** The copy's false start: develops at `at` as if the celebration is
    over, then every row SNAPS away together at `out` — the app lied. */
export type TextFeint = { at: number; out: number }

/** Rows develop once the act has resolved into the badge. With a
    feint, they develop EARLY (the fake ending), get yanked, then
    develop again for real at textIn. */
const develop = (textIn: number, i: number, feint?: TextFeint) => {
  const initial = { opacity: 0, filter: 'blur(14px)', y: 12 }
  const exit = {
    opacity: 0,
    filter: 'blur(10px)',
    transition: { duration: 0.12 },
  }
  if (!feint) {
    return {
      initial,
      animate: {
        opacity: 1,
        filter: 'blur(0px)',
        y: 0,
        transition: { delay: textIn + i * 0.09, duration: 0.55, ease: EASE },
      },
      exit,
    }
  }
  // One absolute-time keyframe track per row: fake in (staggered),
  // hold, snap out (all rows at once — one betrayal), re-develop at
  // the real beat.
  const start = feint.at + i * 0.09
  const inEnd = start + 0.45
  const outEnd = feint.out + 0.12
  const re = textIn + i * 0.09
  const total = re + 0.55 - start
  const t = (x: number) => (x - start) / total
  return {
    initial,
    animate: {
      opacity: [0, 1, 1, 0, 0, 1],
      filter: [
        'blur(14px)',
        'blur(0px)',
        'blur(0px)',
        'blur(10px)',
        'blur(14px)',
        'blur(0px)',
      ],
      y: [12, 0, 0, 8, 12, 0],
      transition: {
        delay: start,
        duration: total,
        times: [0, t(inEnd), t(feint.out), t(outEnd), t(re), 1],
        ease: FEINT_EASE,
      },
    },
    exit,
  }
}

export function RestaurantReceipt({
  place,
  slots,
  onDone,
  hero,
  textIn,
  feint,
}: {
  place: string
  slots: ReservationSlots
  onDone: () => void
  /** The celebration act — a HeroStage-sized component. */
  hero: ReactNode
  /** When the copy develops (s from mount) — the hero's timeline's beat. */
  textIn: number
  /** A fake-ending act's misdirection: copy develops early, snaps away. */
  feint?: TextFeint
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
        transition: { delay: 0.65, duration: 0.6, ease: 'easeOut' },
      }}
      exit={{ opacity: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } }}
    >
      <div className="flex h-full flex-col items-center justify-center px-10 text-center">
        {hero}

        <motion.p
          {...develop(textIn, 0, feint)}
          className="mt-6 text-[22px] font-medium leading-7 text-white"
        >
          Reservation confirmed
        </motion.p>

        <motion.div {...develop(textIn, 1, feint)} className="mt-2.5">
          <p className="text-[15px] leading-snug text-white/85">{place}</p>
          <p className="mt-1 text-[14px] leading-snug text-white/55">
            {slots.date?.split(',')[0] ?? 'Saturday'} · {slots.time ?? '7:30 PM'} ·{' '}
            {slots.party ? `${slots.party} guests` : '2 guests'}
          </p>
        </motion.div>

        <motion.div
          {...develop(textIn, 2, feint)}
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
          {...develop(textIn, 3, feint)}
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
