/**
 * 9G — the restaurant celebration lab. One home (9H's receipt), nine
 * acts: the shipped Plate Drop and Cork Pop plus seven new directions,
 * each following the same principles — a simple object that tells the
 * restaurant's story, grounded in the space (delivered by the act or
 * already seated in the layout), with play that resolves into the
 * check-badge reveal.
 *
 * The picker is harness chrome (9I's destination-chips grammar): a
 * dropdown beside the device frame. Switching remounts the receipt so
 * the chosen act plays from the top; Done replays it.
 */
import { useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PlaceSetting, SET_T } from './celebrations/PlaceSetting'
import { PlaceSettingClink, SET2_T } from './celebrations/PlaceSettingClink'
import { PlaceSettingFlip, SET3_T } from './celebrations/PlaceSettingFlip'
import { PlaceSettingFeast, SET4_T } from './celebrations/PlaceSettingFeast'
import { PlaceSettingFeastFlip, SET5_T } from './celebrations/PlaceSettingFeastFlip'
import { AtomCheck, ATOM_T } from './celebrations/AtomCheck'
import { Dumbwaiter, DW_T } from './celebrations/Dumbwaiter'
import { GrandOpening, GO_T } from './celebrations/GrandOpening'
import { WineSpinMacro } from './celebrations/WineSpinMacro'
import { RestaurantReceipt, type TextFeint } from './RestaurantReceipt'
import { WineReceipt } from './WineReceipt'
import type { ReservationSlots } from './reservationFlow'

const SLOTS: ReservationSlots = {
  date: 'Saturday, July 25',
  time: '7:30 PM',
  party: 2,
}

const PLACE = 'Valette Restaurant'

/** The lab's menu — shipped acts first, the seven new ones after. */
const OPTIONS: {
  id: string
  label: string
  /** Absent for plate/wine, which carry their own full receipts. */
  hero?: () => ReactNode
  textIn?: number
  /** A fake-ending act's misdirection (copy in early, snapped away). */
  feint?: TextFeint
}[] = [
  { id: 'wine', label: 'Cork Pop' },
  { id: 'wine2', label: 'Cork Pop (Macro)' },
  {
    id: 'setting',
    label: 'Place Setting',
    hero: () => <PlaceSetting />,
    textIn: SET_T.textIn,
  },
  {
    id: 'setting2',
    label: 'Place Setting (Physics)',
    hero: () => <PlaceSettingClink />,
    textIn: SET2_T.textIn,
  },
  {
    id: 'setting3',
    label: 'Place Setting (Fake Ending)',
    hero: () => <PlaceSettingFlip />,
    textIn: SET3_T.textIn,
    feint: { at: SET3_T.feintText, out: SET3_T.feintOut },
  },
  {
    id: 'setting4',
    label: 'Place Setting (Time Skip)',
    hero: () => <PlaceSettingFeast />,
    textIn: SET4_T.textIn,
    feint: { at: SET4_T.feintText, out: SET4_T.feintOut },
  },
  {
    id: 'setting5',
    label: 'Place Setting (Time Skip 2)',
    hero: () => <PlaceSettingFeastFlip />,
    textIn: SET5_T.textIn,
    feint: { at: SET5_T.feintText, out: SET5_T.feintOut },
  },
  {
    id: 'dumbwaiter',
    label: 'Dumbwaiter (Switch)',
    hero: () => <Dumbwaiter />,
    textIn: DW_T.textIn,
  },
  {
    id: 'grand',
    label: 'Grand Opening (Finish Home)',
    hero: () => <GrandOpening />,
    textIn: GO_T.textIn,
  },
  {
    id: 'atom',
    label: 'Atom (Chomp & Check)',
    hero: () => <AtomCheck />,
    textIn: ATOM_T.textIn,
  },
]

export function RestaurantCelebrationLab() {
  const [id, setId] = useState('wine')
  const [tick, setTick] = useState(0)
  const replay = () => setTick((n) => n + 1)
  const option = OPTIONS.find((o) => o.id === id) ?? OPTIONS[0]
  const key = `${option.id}-${tick}`

  const receipt =
    option.id === 'wine' ? (
      <WineReceipt key={key} place={PLACE} slots={SLOTS} onDone={replay} />
    ) : option.id === 'wine2' ? (
      <WineReceipt
        key={key}
        place={PLACE}
        slots={SLOTS}
        onDone={replay}
        hero={<WineSpinMacro />}
      />
    ) : (
      <RestaurantReceipt
        key={key}
        place={PLACE}
        slots={SLOTS}
        onDone={replay}
        hero={option.hero!()}
        textIn={option.textIn!}
        feint={option.feint}
      />
    )

  return (
    <div className="relative flex min-h-0 flex-1">
      {receipt}
      {createPortal(
        <div className="fixed bottom-10 right-10 z-20 flex flex-col items-end gap-2">
          <label
            htmlFor="celebration-picker"
            className="text-[11px] font-medium tracking-[0.08em] uppercase text-ink-tertiary"
          >
            Celebration
          </label>
          <div className="flex items-center gap-2">
            <select
              id="celebration-picker"
              value={id}
              onChange={(e) => {
                setId(e.target.value)
                setTick((n) => n + 1)
              }}
              className="cursor-pointer appearance-none rounded-full bg-white py-2 pl-4 pr-9 text-[12px] font-medium text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] outline-none transition-transform duration-200 ease-out active:scale-[0.97]"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Cpath d='M1 2.5 4 6 7 2.5' fill='none' stroke='%23666' stroke-width='1.2'/%3E%3C/svg%3E\")",
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 14px center',
                backgroundSize: 10,
              }}
            >
              {OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={replay}
              aria-label="Play again"
              title="Play again"
              className="flex size-[34px] cursor-pointer items-center justify-center rounded-full bg-white text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] outline-none transition-transform duration-200 ease-out active:scale-[0.92]"
            >
              {/* Replay: a circular arrow. */}
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M13.5 8a5.5 5.5 0 1 1-1.61-3.89"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path d="M13.9 1.6v3h-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
