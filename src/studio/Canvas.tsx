/**
 * The canvas — the guest's device, held in the room. The whole journey
 * plays here: the ask lands in the OS thread, your card morphs into
 * your stay page, the OS takes payment, your confirmation blooms, and
 * the keepsake lands back in the thread. Panels float around it; the
 * composer below re-composes it.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ApplePaySheet } from '../components/transaction/FlightDraftCard'
import { StayCard, type StayCardFace } from '../components/transaction/StayCard'
import { STAY_TRIP } from '../components/transaction/stayBookingStore'
import {
  PROVIDER_STAYS,
  STAY_PROVIDERS,
  type Stay,
} from '../components/transaction/staysData'
import { OsComposer, SharedTurnSurface, StayDetailSurface } from './surfaces'
import { faceFor, useStudio } from './store'

export type Stage = 'results' | 'detail' | 'payment' | 'confirmation' | 'trip'
export type Factor = 'phone' | 'tablet'

export const FACTORS: Record<Factor, { w: number; h: number; r: number; scale: number; label: string }> = {
  phone: { w: 393, h: 852, r: 54, scale: 0.72, label: 'iPhone' },
  tablet: { w: 744, h: 1024, r: 30, scale: 0.58, label: 'iPad' },
}

export function stageFor(id: string): Stage {
  switch (id) {
    case 'stay-detail':
      return 'detail'
    case 'payment-auth':
      return 'payment'
    case 'confirmation':
      return 'confirmation'
    case 'trip-object':
      return 'trip'
    default:
      return 'results'
  }
}

export function DeviceFrame({
  factor,
  children,
  frameRef,
}: {
  factor: Factor
  children: ReactNode
  frameRef?: React.Ref<HTMLDivElement>
}) {
  const spec = FACTORS[factor]
  return (
    <div
      style={{ width: spec.w * spec.scale, height: spec.h * spec.scale }}
      className="relative shrink-0"
    >
      <div
        ref={frameRef}
        className="absolute left-0 top-0 origin-top-left overflow-hidden border-[7px] border-[#1c1c1e] bg-[#fcfcfc] shadow-[0_34px_90px_-28px_rgba(0,0,0,0.4)]"
        style={{
          width: spec.w,
          height: spec.h,
          borderRadius: spec.r,
          transform: `scale(${spec.scale})`,
        }}
      >
        {children}
      </div>
    </div>
  )
}

/* The ownership overlay — the framework, drawn on the live experience.
   Tags live on the real elements; this only lights them up. */
const LAYERS_CSS = `
.layers-on [data-own]:not([data-own-pos="in"]) { position: relative; }
.layers-on [data-own]::after {
  content: attr(data-own-label);
  position: absolute; top: -9px; left: 10px; z-index: 60;
  font-size: 9px; font-weight: 600; letter-spacing: 0.04em; line-height: 1;
  padding: 3px 7px; border-radius: 999px; color: #fff;
  pointer-events: none; white-space: nowrap;
}
.layers-on [data-own-pos="in"]::after { top: 12px; left: 58px; }
.layers-on [data-own="you"] { outline: 1.5px solid rgba(232,80,91,0.9); outline-offset: 3px; }
.layers-on [data-own="you"]::after { background: #e8505b; }
.layers-on [data-own="os"] { outline: 1.25px dashed rgba(113,113,122,0.55); outline-offset: 3px; }
.layers-on [data-own="os"]::after { background: #8e8e93; }
`

const EASE = [0.32, 0.72, 0, 1] as const
const CLOSE_EASE = [0.4, 0, 0.2, 1] as const

type Origin = { top: number; right: number; bottom: number; left: number }
const CENTER_ORIGIN: Origin = { top: 260, right: 100, bottom: 260, left: 100 }

const BRAND = STAY_PROVIDERS[0]
const LEAD = PROVIDER_STAYS.airbnb[0]

/* The resolved turn — "You're all set" + the tossed keepsake. */
function KeepsakeTurn({ stay, face }: { stay: Stay; face?: StayCardFace }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 px-4 pb-16">
      <div className="flex flex-col items-end">
        <div className="max-w-[80%] rounded-[18px] rounded-br-[6px] bg-ink px-4 py-2.5 text-[13px] leading-snug text-white">
          Book the {stay.area} home on {BRAND.name}
        </div>
        <p className="mt-1.5 pr-1 text-[11px] text-ink-tertiary">just now</p>
      </div>
      <p className="mt-2.5 text-[14px] leading-relaxed text-ink">
        You&rsquo;re all set &mdash; <span className="font-semibold">{stay.title}</span> is booked
        for {STAY_TRIP.dates}, {stay.nights} nights for 2 guests. Paid $
        {stay.price.toLocaleString()} with Apple Pay &mdash; check-in details are in your email.
      </p>
      <div className="relative mt-1 pb-2 pl-10">
        <svg aria-hidden="true" className="absolute top-[-4px] left-[9px]" width="40" height="52" viewBox="0 0 40 52" fill="none">
          <path
            d="M2 1 C 3 18, 7 34, 22 44"
            stroke="rgba(23,23,23,0.3)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="0.1 6.5"
          />
        </svg>
        <motion.div
          className="relative mt-6 w-fit"
          initial={{ opacity: 0, y: 16, rotate: 0, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, rotate: -3.5, scale: 1 }}
          transition={{ type: 'spring', stiffness: 190, damping: 20, delay: 0.2 }}
        >
          <div data-own="you" data-own-label="Your card" style={{ zoom: 0.62, width: 351 }}>
            <StayCard stay={stay} face={face} />
          </div>
          <motion.span
            className="absolute -top-2.5 -right-3 flex items-center gap-1.5 rounded-full bg-ink py-[7px] pr-3.5 pl-3 text-[11.5px] font-medium tracking-[0.01em] text-white shadow-[0_4px_16px_rgba(0,0,0,0.28)]"
            initial={{ opacity: 0, scale: 0.6, rotate: 12 }}
            animate={{ opacity: 1, scale: 1, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.55 }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5V12l3 2" />
            </svg>
            In 3 weeks
          </motion.span>
        </motion.div>
      </div>
    </motion.div>
  )
}

export function Canvas({ factor }: { factor: Factor }) {
  const { state, dispatch } = useStudio()
  const [stage, setStage] = useState<Stage>('results')
  const [selected, setSelected] = useState<{ stay: Stay; origin: Origin } | null>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const threadRef = useRef<HTMLDivElement>(null)

  // Run restarts the walkthrough.
  useEffect(() => {
    setStage('results')
    setSelected(null)
  }, [state.runKey])

  // The agent, the navigator, and anyone else moves the experience by
  // naming a moment.
  useEffect(() => {
    setStage(stageFor(state.surfaceId))
  }, [state.surfaceId])

  // Bring the keepsake into view when the booking lands back in the thread.
  useEffect(() => {
    if (stage !== 'trip') return
    const timers = [150, 500, 900, 1400].map((ms) =>
      window.setTimeout(() => {
        threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: 'smooth' })
      }, ms),
    )
    return () => timers.forEach(clearTimeout)
  }, [stage])

  const stay = selected?.stay ?? LEAD
  const origin = selected?.origin ?? CENTER_ORIGIN
  const originClip = `inset(${origin.top}px ${origin.right}px ${origin.bottom}px ${origin.left}px round 32px)`

  const openStay = (s: Stay) => {
    const frame = frameRef.current
    const el = document.querySelector(`[data-stay-card="${s.id}"]`)
    const scale = FACTORS[factor].scale
    if (frame && el) {
      const v = frame.getBoundingClientRect()
      const b = el.getBoundingClientRect()
      setSelected({
        stay: s,
        origin: {
          top: (b.top - v.top) / scale,
          left: (b.left - v.left) / scale,
          right: (v.right - b.right) / scale,
          bottom: (v.bottom - b.bottom) / scale,
        },
      })
    } else {
      setSelected({ stay: s, origin: CENTER_ORIGIN })
    }
    setStage('detail')
    dispatch({ type: 'OPEN_SURFACE', id: 'stay-detail' })
  }

  const go = (id: string) => {
    setStage(stageFor(id))
    dispatch({ type: 'OPEN_SURFACE', id })
  }

  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-[#eeedeb] ${state.layers ? 'layers-on' : ''}`}
    >
      <style>{LAYERS_CSS}</style>

      <div className="flex h-full items-center justify-center pb-20 pt-16">
        <DeviceFrame factor={factor} frameRef={frameRef}>
          {/* The thread. */}
          <div ref={threadRef} className="h-full overflow-y-auto pb-[64px]" style={{ scrollbarWidth: 'none' }}>
            <div className="mx-auto h-full max-w-[460px]">
              <SharedTurnSurface
                key={`${state.runKey}-${state.composeKey}`}
                onOpen={openStay}
                face={faceFor(state.listingCard)}
              />
              {stage === 'trip' && <KeepsakeTurn stay={stay} face={faceFor(state.listingCard)} />}
            </div>
          </div>

          {/* The OS composer — system chrome, on every surface. The stay
              page brings its own so the placeholder stays contextual. */}
          {(stage === 'results' || stage === 'trip') && <OsComposer />}

          {/* Layered surfaces. */}
          <AnimatePresence>
            {(stage === 'detail' || stage === 'payment') && (
              <motion.div
                key={`detail-${stay.id}`}
                className="absolute inset-0 z-[30]"
                initial={{ clipPath: originClip }}
                animate={{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }}
                exit={{
                  clipPath: originClip,
                  opacity: 0,
                  transition: {
                    clipPath: { duration: 0.4, ease: CLOSE_EASE },
                    opacity: { duration: 0.14, delay: 0.26 },
                  },
                }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <StayDetailSurface
                  stay={stay}
                  spec={state.staySpec}
                  onBack={() => go('shared-results')}
                  onReserve={() => go('payment-auth')}
                />
              </motion.div>
            )}

            {/* The Apple Pay sheet — the OS's lane, borrowed verbatim. */}
            {stage === 'payment' && (
              <motion.div key="pay-scrim" className="absolute inset-0 z-[46] bg-[rgba(20,16,28,0.28)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={() => go('stay-detail')} />
            )}
            {stage === 'payment' && (
              <motion.div
                key="pay-sheet"
                role="dialog"
                aria-label="Apple Pay"
                data-own="os"
                data-own-label="OS payment — never yours"
                data-own-pos="in"
                className="absolute inset-x-0 bottom-0 z-[47] rounded-t-[28px] bg-[#fcfcfc] px-5 pb-6 pt-3 shadow-[0_-24px_70px_-24px_rgba(20,16,28,0.45)]"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ duration: 0.42, ease: EASE }}
              >
                <div className="mx-auto max-w-[420px]">
                  <ApplePaySheet
                    total={stay.price}
                    merchant={BRAND.name}
                    onConfirm={() => go('confirmation')}
                    onClose={() => go('stay-detail')}
                  />
                </div>
              </motion.div>
            )}

            {/* The confirmation — night material, your brand's glow. */}
            {stage === 'confirmation' && (
              <motion.div
                key="confirmation"
                data-own="you"
                data-own-label="Your celebration"
                data-own-pos="in"
                className="absolute inset-0 z-[48] flex flex-col text-white"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                style={{
                  background: `radial-gradient(130% 85% at 50% 0%, ${BRAND.glowColors[0]}59, ${BRAND.glowColors[1]}26 42%, #17141b 68%)`,
                  backgroundColor: '#17141b',
                }}
              >
                <div className="flex flex-1 flex-col items-center justify-center gap-3 px-7">
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 16, delay: 0.15 }}
                    className="flex size-14 items-center justify-center rounded-full bg-white shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
                  >
                    <img src={BRAND.icon} alt="" draggable={false} className={`${BRAND.iconClass} scale-150 object-contain`} />
                  </motion.span>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-center"
                  >
                    <p className="text-[22px] font-bold tracking-[-0.01em]">You&rsquo;re booked</p>
                    <p className="mt-1 text-[12.5px] text-white/60">
                      {stay.title} · {STAY_TRIP.dates}
                    </p>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 }}
                    className="flex w-full max-w-[290px] flex-col gap-2 rounded-[18px] bg-white/[0.07] p-4 text-[12px]"
                  >
                    {[
                      ['Check-in', `${STAY_TRIP.checkInDay} · ${STAY_TRIP.checkInTime}`],
                      ['Check-out', `${STAY_TRIP.checkOutDay} · ${STAY_TRIP.checkOutTime}`],
                      ['Guests', '2 guests'],
                      ['Total paid', `$${stay.price.toLocaleString()} · Apple Pay`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-white/45">{k}</span>
                        <span className="font-medium">{v}</span>
                      </div>
                    ))}
                  </motion.div>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="text-[10px] text-white/40"
                  >
                    Booked with {BRAND.name} · Payment by the OS
                  </motion.p>
                </div>
                <div className="px-5 pb-7">
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.85 }}
                    type="button"
                    onClick={() => go('trip-object')}
                    className="mx-auto block w-full max-w-[420px] rounded-full bg-white py-3 text-[14px] font-semibold text-ink transition-transform active:scale-[0.98]"
                  >
                    Done
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DeviceFrame>
      </div>
    </div>
  )
}
