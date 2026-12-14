/**
 * 9 — replay stages for the end-of-transaction celebrations. Each
 * direction mounts the real receipt (or the keycard scene) with the
 * demo booking already filled, and Done remounts it so the moment
 * plays again. No draft, no checkout, no thread.
 */
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import type { BallVariant } from './celebrations/BallCelebration'
import { CurtainReceipt } from './CurtainReceipt'
import { CURTAIN_PROVIDERS } from './curtainData'
import { FlightBookingReceipt } from './FlightBookingReceipt'
import { GameTicketReceipt } from './GameTicketReceipt'
import { HomeHotelReceipt } from './HomeHotelReceipt'
import { PlaceBookingReceipt } from './PlaceBookingReceipt'
import { ReservationReceipt } from './ReservationReceipt'
import { RoomArrivalReceipt } from './RoomArrivalReceipt'
import { ROOM_BOOKINGS } from './roomArrivalData'
import { StayBookingReceipt } from './StayBookingReceipt'
import { StayKeycard } from './StayKeycard'
import { SuitcaseReceipt } from './SuitcaseReceipt'
import { SuitcaseFloodReceipt } from './SuitcaseFloodReceipt'
import { SuitcaseMorphReceipt } from './SuitcaseMorphReceipt'
import { SuitcaseSplashReceipt } from './SuitcaseSplashReceipt'
import {
  useSuitcaseArt,
  useSuitcaseMorphArt,
  useSuitcaseTripArt,
} from './celebrations/suitcaseArt'
import { SUITCASE_PROVIDERS } from './suitcaseData'
import {
  SUITCASE_NIGHTS,
  SUITCASE_TRIPS,
  fullPiecesFor,
  piecesFor,
  tripBooking,
} from './suitcaseTrips'
import { PlateReceipt } from './PlateReceipt'
import { WineReceipt } from './WineReceipt'
import { FLIGHT_CITIES } from './flightCityData'
import { AIRLINES } from './flightData'
import { gameBooking } from './gameBookingStore'
import type { ReservationSlots } from './reservationFlow'
import { TICKET_PROVIDERS } from './ticketData'

export type CelebrationKind =
  | 'dining'
  | 'flight'
  | 'flight-city'
  | 'places'
  | 'sports'
  | 'stays'
  | 'keycard'
  | 'suitcase'
  | 'suitcase-flood'
  | 'suitcase-splash'
  | 'suitcase-morph'
  | 'home-hotel'
  | 'room-arrival'
  | 'curtains'
  | 'wine'
  | 'plate'

const SLOTS: ReservationSlots = {
  date: 'Saturday, July 25',
  time: '7:30 PM',
  party: 2,
}

/** Sports receipt reads total / seller off the store with no fallback. */
function seedSports() {
  if (gameBooking.total === 0) gameBooking.total = 264
  if (!gameBooking.provider) gameBooking.provider = TICKET_PROVIDERS[0]
}

/** One labeled dropdown in the harness chrome beside the device frame. */
function HarnessSelect({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <div className="flex flex-col items-end gap-2">
      <label
        htmlFor={id}
        className="text-[11px] font-medium tracking-[0.08em] uppercase text-ink-tertiary"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none rounded-full bg-white py-2 pl-4 pr-9 text-[12px] font-medium text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] outline-none transition-colors hover:bg-neutral-50"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          aria-hidden
        >
          <path
            d="M2 3.75 5 6.75 8 3.75"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-ink-secondary"
          />
        </svg>
      </div>
    </div>
  )
}

/**
 * The city-arrival stage: 9B's flight receipt with the destination behind
 * the glass, plus airline + destination dropdowns. The controls are harness
 * chrome (like 6D's replay button) — they live beside the device frame, and
 * switching either remounts the celebration so the new run plays from the
 * top: the airline swaps the badge, glow colors and lead fare; the
 * destination swaps the route copy, glass codes and city aerial.
 */
function FlightCityReplay() {
  const [tick, setTick] = useState(0)
  const [dest, setDest] = useState(
    () => FLIGHT_CITIES.find((d) => d.code === 'SFO') ?? FLIGHT_CITIES[0],
  )
  const [airline, setAirline] = useState(
    () => AIRLINES.find((a) => a.id === 'southwest') ?? AIRLINES[0],
  )
  return (
    <div className="relative flex min-h-0 flex-1">
      <FlightBookingReceipt
        key={`${airline.id}-${dest.code}-${tick}`}
        place="wn-1"
        slots={SLOTS}
        view="city"
        destination={dest}
        airline={airline}
        onDone={() => setTick((n) => n + 1)}
      />
      {createPortal(
        <div className="fixed bottom-10 right-10 z-20 flex items-end gap-4">
          <HarnessSelect
            id="celebration-airline"
            label="Airline"
            value={airline.id}
            options={AIRLINES.map((a) => ({ value: a.id, label: a.name }))}
            onChange={(id) => {
              const next = AIRLINES.find((a) => a.id === id)
              if (!next) return
              setAirline(next)
              setTick((n) => n + 1)
            }}
          />
          <HarnessSelect
            id="celebration-destination"
            label="Destination"
            value={dest.code}
            options={FLIGHT_CITIES.map((d) => ({
              value: d.code,
              label: `${d.city} · ${d.code}`,
            }))}
            onChange={(code) => {
              const next = FLIGHT_CITIES.find((d) => d.code === code)
              if (!next) return
              setDest(next)
              setTick((n) => n + 1)
            }}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}

/** 9D's ball-act menu — the shipped make, and the lab's basketball. */
const BALL_VARIANTS: { value: BallVariant; label: string }[] = [
  { value: 'make', label: 'The Make' },
  { value: 'basketball', label: 'Basketball Bounce' },
]

/**
 * The sports stage: 9D's ticket receipt plus a celebration-variant
 * dropdown in the harness chrome. Switching remounts the receipt so the
 * chosen act plays from the top; Done replays it.
 */
function SportsReplay() {
  seedSports()
  const [tick, setTick] = useState(0)
  const [variant, setVariant] = useState<BallVariant>('make')
  return (
    <div className="relative flex min-h-0 flex-1">
      <GameTicketReceipt
        key={`${variant}-${tick}`}
        place="g5-west"
        slots={SLOTS}
        variant={variant}
        onDone={() => setTick((n) => n + 1)}
      />
      {createPortal(
        <div className="fixed bottom-10 right-10 z-20 flex items-end gap-4">
          <HarnessSelect
            id="celebration-ball"
            label="Celebration"
            value={variant}
            options={BALL_VARIANTS}
            onChange={(v) => {
              setVariant(v as BallVariant)
              setTick((n) => n + 1)
            }}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}

/**
 * The suitcase stage: 9J's packed-bag receipt plus a provider dropdown
 * in the harness chrome. The provider colors the case (Expedia yellow,
 * Hotels.com red…) and swaps the booking; switching remounts the receipt
 * so the run plays from the top. The case's art is cut and recolored in
 * the browser, so the receipt only mounts — and its clock only starts —
 * once that provider's case is ready. Each color is cut the first time
 * it is picked and kept; none is cut in the background, because that is
 * heavy main-thread work and would stutter a run playing over it.
 */
function SuitcaseReplay() {
  const [tick, setTick] = useState(0)
  const [provider, setProvider] = useState(SUITCASE_PROVIDERS[0])
  const art = useSuitcaseArt(provider.shell)
  return (
    <div className="relative flex min-h-0 flex-1">
      {art && (
        <SuitcaseReceipt
          key={`${provider.id}-${tick}`}
          provider={provider}
          art={art}
          onDone={() => setTick((n) => n + 1)}
        />
      )}
      {createPortal(
        <div className="fixed bottom-10 right-10 z-20 flex items-end gap-4">
          <HarnessSelect
            id="celebration-suitcase-provider"
            label="Provider"
            value={provider.id}
            options={SUITCASE_PROVIDERS.map((p) => ({ value: p.id, label: p.name }))}
            onChange={(id) => {
              const next = SUITCASE_PROVIDERS.find((p) => p.id === id)
              if (!next) return
              setProvider(next)
              setTick((n) => n + 1)
            }}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}

/**
 * The trip-packed suitcase stages — 9M (the flood ending) and 9N (the
 * splash): the receipt plus provider, trip and nights dropdowns in the
 * harness chrome. The provider colors the bag and the screen; the trip
 * decides what is packed (and the stay); the nights decide how much of
 * it, and the dates and the total. Any of them remounts the receipt so the run plays from
 * the top — once that color's bag and that trip's pieces are cut.
 */
function SuitcaseTripReplay({ ending }: { ending: 'flood' | 'splash' }) {
  const Receipt = ending === 'flood' ? SuitcaseFloodReceipt : SuitcaseSplashReceipt
  const [tick, setTick] = useState(0)
  const [provider, setProvider] = useState(SUITCASE_PROVIDERS[0])
  const [trip, setTrip] = useState(SUITCASE_TRIPS[0])
  const [nights, setNights] = useState<number>(SUITCASE_NIGHTS[1])
  const booking = useMemo(() => tripBooking(trip, nights), [trip, nights])
  const ids = useMemo(() => booking.packing.map((p) => p.id), [booking])
  const art = useSuitcaseTripArt(provider.shell, ids)
  return (
    <div className="relative flex min-h-0 flex-1">
      {art && (
        <Receipt
          key={`${provider.id}-${trip.id}-${nights}-${tick}`}
          provider={provider}
          trip={booking}
          art={art}
          onDone={() => setTick((n) => n + 1)}
        />
      )}
      {/* Three controls: stacked, so they stay clear of the device frame. */}
      {createPortal(
        <div className="fixed bottom-10 right-10 z-20 flex flex-col items-end gap-4">
          <HarnessSelect
            id="celebration-suitcase-provider"
            label="Provider"
            value={provider.id}
            options={SUITCASE_PROVIDERS.map((p) => ({ value: p.id, label: p.name }))}
            onChange={(id) => {
              const next = SUITCASE_PROVIDERS.find((p) => p.id === id)
              if (!next) return
              setProvider(next)
              setTick((n) => n + 1)
            }}
          />
          <HarnessSelect
            id="celebration-suitcase-trip"
            label="Trip"
            value={trip.id}
            options={SUITCASE_TRIPS.map((t) => ({ value: t.id, label: t.name }))}
            onChange={(id) => {
              const next = SUITCASE_TRIPS.find((t) => t.id === id)
              if (!next) return
              setTrip(next)
              setTick((n) => n + 1)
            }}
          />
          <HarnessSelect
            id="celebration-suitcase-nights"
            label="Nights"
            value={String(nights)}
            options={SUITCASE_NIGHTS.map((n) => ({
              value: String(n),
              label: `${n} nights · ${piecesFor(n)} things`,
            }))}
            onChange={(n) => {
              setNights(Number(n))
              setTick((k) => k + 1)
            }}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}

/**
 * 9O — the trip-packed suitcase that becomes the check. The same three
 * dropdowns as 9M and 9N, but the bag is packed full (the trip's extras
 * too); its art is theirs plus the footage of the bag turning into the
 * check, cut in the provider's color.
 */
function SuitcaseMorphReplay() {
  const [tick, setTick] = useState(0)
  const [provider, setProvider] = useState(SUITCASE_PROVIDERS[0])
  const [trip, setTrip] = useState(SUITCASE_TRIPS[0])
  const [nights, setNights] = useState<number>(SUITCASE_NIGHTS[1])
  const booking = useMemo(() => tripBooking(trip, nights, true), [trip, nights])
  const ids = useMemo(() => booking.packing.map((p) => p.id), [booking])
  const art = useSuitcaseMorphArt(provider.shell, ids)
  return (
    <div className="relative flex min-h-0 flex-1">
      {art && (
        <SuitcaseMorphReceipt
          key={`${provider.id}-${trip.id}-${nights}-${tick}`}
          provider={provider}
          trip={booking}
          art={art}
          onDone={() => setTick((n) => n + 1)}
        />
      )}
      {/* Three controls: stacked, so they stay clear of the device frame. */}
      {createPortal(
        <div className="fixed bottom-10 right-10 z-20 flex flex-col items-end gap-4">
          <HarnessSelect
            id="celebration-suitcase-provider"
            label="Provider"
            value={provider.id}
            options={SUITCASE_PROVIDERS.map((p) => ({ value: p.id, label: p.name }))}
            onChange={(id) => {
              const next = SUITCASE_PROVIDERS.find((p) => p.id === id)
              if (!next) return
              setProvider(next)
              setTick((n) => n + 1)
            }}
          />
          <HarnessSelect
            id="celebration-suitcase-trip"
            label="Trip"
            value={trip.id}
            options={SUITCASE_TRIPS.map((t) => ({ value: t.id, label: t.name }))}
            onChange={(id) => {
              const next = SUITCASE_TRIPS.find((t) => t.id === id)
              if (!next) return
              setTrip(next)
              setTick((n) => n + 1)
            }}
          />
          <HarnessSelect
            id="celebration-suitcase-nights"
            label="Nights"
            value={String(nights)}
            options={SUITCASE_NIGHTS.map((n) => ({
              value: String(n),
              label: `${n} nights · ${fullPiecesFor(n)} things`,
            }))}
            onChange={(n) => {
              setNights(Number(n))
              setTick((k) => k + 1)
            }}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}

/**
 * The room-arrival stage: 9K's hotel door plus a hotel dropdown in the
 * harness chrome. The hotel swaps what's behind the door (that listing's
 * photo), the number on it, the provider glow and the booking; switching
 * remounts the receipt so the run plays from the top.
 */
function RoomArrivalReplay() {
  const [tick, setTick] = useState(0)
  const [booking, setBooking] = useState(ROOM_BOOKINGS[0])
  // Warm every room so a switch never opens the door on a blank.
  useEffect(() => {
    for (const b of ROOM_BOOKINGS) new Image().src = b.photo
  }, [])
  return (
    <div className="relative flex min-h-0 flex-1">
      <RoomArrivalReceipt
        key={`${booking.id}-${tick}`}
        booking={booking}
        onDone={() => setTick((n) => n + 1)}
      />
      {createPortal(
        <div className="fixed bottom-10 right-10 z-20 flex items-end gap-4">
          <HarnessSelect
            id="celebration-room-hotel"
            label="Hotel"
            value={booking.id}
            options={ROOM_BOOKINGS.map((b) => ({
              value: b.id,
              label: `${b.hotel} · ${b.provider.name}`,
            }))}
            onChange={(id) => {
              const next = ROOM_BOOKINGS.find((b) => b.id === id)
              if (!next) return
              setBooking(next)
              setTick((n) => n + 1)
            }}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}

/**
 * The curtains stage: 9L's hotel window plus provider + destination
 * dropdowns in the harness chrome (9I's pair, with the airline swapped
 * for the booking provider). The destination swaps the city behind the
 * curtains, its name on the glass and the hotel line; the provider swaps
 * the glow and the booking row. Either remounts the receipt so the run
 * plays from the top.
 */
function CurtainsReplay() {
  const [tick, setTick] = useState(0)
  const [dest, setDest] = useState(
    () => FLIGHT_CITIES.find((d) => d.code === 'LAX') ?? FLIGHT_CITIES[0],
  )
  const [provider, setProvider] = useState(CURTAIN_PROVIDERS[0])
  return (
    <div className="relative flex min-h-0 flex-1">
      <CurtainReceipt
        key={`${provider.id}-${dest.code}-${tick}`}
        destination={dest}
        provider={provider}
        onDone={() => setTick((n) => n + 1)}
      />
      {createPortal(
        <div className="fixed bottom-10 right-10 z-20 flex items-end gap-4">
          <HarnessSelect
            id="celebration-curtain-provider"
            label="Provider"
            value={provider.id}
            options={CURTAIN_PROVIDERS.map((p) => ({ value: p.id, label: p.name }))}
            onChange={(id) => {
              const next = CURTAIN_PROVIDERS.find((p) => p.id === id)
              if (!next) return
              setProvider(next)
              setTick((n) => n + 1)
            }}
          />
          <HarnessSelect
            id="celebration-curtain-destination"
            label="Destination"
            value={dest.code}
            options={FLIGHT_CITIES.map((d) => ({ value: d.code, label: d.city }))}
            onChange={(code) => {
              const next = FLIGHT_CITIES.find((d) => d.code === code)
              if (!next) return
              setDest(next)
              setTick((n) => n + 1)
            }}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}

export function CelebrationReplay({ kind }: { kind: CelebrationKind }) {
  const [tick, setTick] = useState(0)
  const replay = () => setTick((n) => n + 1)

  if (kind === 'curtains') return <CurtainsReplay />
  if (kind === 'sports') return <SportsReplay />
  if (kind === 'keycard') return <StayKeycard />
  if (kind === 'flight-city') return <FlightCityReplay />
  if (kind === 'room-arrival') return <RoomArrivalReplay />
  if (kind === 'suitcase') return <SuitcaseReplay />
  if (kind === 'suitcase-flood') return <SuitcaseTripReplay ending="flood" />
  if (kind === 'suitcase-splash') return <SuitcaseTripReplay ending="splash" />
  if (kind === 'suitcase-morph') return <SuitcaseMorphReplay />

  const receipt =
    kind === 'dining' ? (
      <ReservationReceipt
        key={tick}
        place="Valette Restaurant"
        slots={SLOTS}
        onDone={replay}
      />
    ) : kind === 'flight' ? (
      <FlightBookingReceipt key={tick} place="wn-1" slots={SLOTS} onDone={replay} />
    ) : kind === 'places' ? (
      <PlaceBookingReceipt
        key={tick}
        place="Valette Restaurant"
        slots={SLOTS}
        onDone={replay}
      />
    ) : kind === 'wine' ? (
      <WineReceipt
        key={tick}
        place="Valette Restaurant"
        slots={SLOTS}
        onDone={replay}
      />
    ) : kind === 'home-hotel' ? (
      <HomeHotelReceipt key={tick} onDone={replay} />
    ) : kind === 'plate' ? (
      <PlateReceipt
        key={tick}
        place="Valette Restaurant"
        slots={SLOTS}
        onDone={replay}
      />
    ) : (
      <StayBookingReceipt key={tick} place="ab-1" slots={SLOTS} onDone={replay} />
    )

  return <div className="relative flex min-h-0 flex-1">{receipt}</div>
}
