/**
 * 9M's demo trips. The trip decides what goes into the bag — a beach
 * week packs sandals and sunscreen, a ski trip a beanie and goggles, a
 * city break a jacket and an umbrella — and its length decides how much:
 * more nights, more pieces. It also names the stay the receipt
 * confirms.
 */
export type PackedPiece = {
  /** public/suitcase/<id>.jpg */
  id: string
  /** Drawn width, display px. */
  width: number
}

export type SuitcaseTrip = {
  id: string
  name: string
  stay: string
  /** Check-in: year, month (0-based), day. */
  start: [number, number, number]
  nightly: number
  /** What gets packed, most needed first — a short trip takes only the
      head of the list. Within any length it is thrown in this order:
      the trip's own things lead, the everyday ones follow. */
  packing: PackedPiece[]
  /** What else goes in when the bag is packed full (9O): things the
      trip could do with, none of them in `packing`. */
  extras: PackedPiece[]
}

export const SUITCASE_TRIPS: SuitcaseTrip[] = [
  {
    id: 'beach',
    name: 'Beach · Maui',
    stay: 'Wailea Beach Villas',
    start: [2027, 5, 12],
    nightly: 412,
    packing: [
      { id: 'clothes', width: 54 },
      { id: 'towel', width: 47 },
      { id: 'shorts', width: 43 },
      { id: 'hat', width: 49 },
      { id: 'sandals', width: 38 },
      { id: 'sunscreen', width: 17 },
      { id: 'sunglasses', width: 32 },
      { id: 'sneakers', width: 38 },
      { id: 'pouch', width: 38 },
      { id: 'camera', width: 32 },
      { id: 'headphones', width: 38 },
      { id: 'passport', width: 22 },
    ],
    extras: [
      { id: 'cap', width: 42 },
      { id: 'bottle', width: 16 },
      { id: 'guidebook', width: 40 },
      { id: 'jacket', width: 54 },
      { id: 'umbrella', width: 15 },
      { id: 'thermos', width: 17 },
    ],
  },
  {
    id: 'ski',
    name: 'Ski · Aspen',
    stay: 'Limelight Hotel Aspen',
    start: [2027, 0, 15],
    nightly: 538,
    packing: [
      { id: 'sweater', width: 54 },
      { id: 'beanie', width: 42 },
      { id: 'goggles', width: 52 },
      { id: 'mittens', width: 44 },
      { id: 'scarf', width: 48 },
      { id: 'thermos', width: 17 },
      { id: 'clothes', width: 54 },
      { id: 'sunscreen', width: 17 },
      { id: 'pouch', width: 38 },
      { id: 'camera', width: 32 },
      { id: 'headphones', width: 38 },
      { id: 'passport', width: 22 },
    ],
    extras: [
      { id: 'jacket', width: 54 },
      { id: 'sneakers', width: 38 },
      { id: 'sunglasses', width: 32 },
      { id: 'bottle', width: 16 },
      { id: 'guidebook', width: 40 },
      { id: 'cap', width: 42 },
    ],
  },
  {
    id: 'city',
    name: 'City · New York',
    stay: 'The Ludlow Hotel',
    start: [2027, 9, 8],
    nightly: 365,
    packing: [
      { id: 'jacket', width: 54 },
      { id: 'sneakers', width: 38 },
      { id: 'cap', width: 42 },
      { id: 'umbrella', width: 15 },
      { id: 'guidebook', width: 40 },
      { id: 'camera', width: 32 },
      { id: 'clothes', width: 54 },
      { id: 'sunglasses', width: 32 },
      { id: 'bottle', width: 16 },
      { id: 'pouch', width: 38 },
      { id: 'headphones', width: 38 },
      { id: 'passport', width: 22 },
    ],
    extras: [
      { id: 'sweater', width: 54 },
      { id: 'scarf', width: 48 },
      { id: 'beanie', width: 42 },
      { id: 'thermos', width: 17 },
      { id: 'sunscreen', width: 17 },
      { id: 'mittens', width: 44 },
    ],
  },
]

export const SUITCASE_NIGHTS = [2, 4, 7] as const

/** How many pieces a stay of this many nights packs. */
export const piecesFor = (nights: number) => (nights <= 2 ? 6 : nights <= 4 ? 9 : 12)
/** The same, with the bag packed full (9O). */
export const fullPiecesFor = (nights: number) => (nights <= 2 ? 10 : nights <= 4 ? 14 : 18)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** The booking a trip of this many nights confirms. `full` packs the
    bag full: the trip's extras as well. */
export function tripBooking(trip: SuitcaseTrip, nights: number, full = false) {
  const from = new Date(...trip.start)
  const to = new Date(trip.start[0], trip.start[1], trip.start[2] + nights)
  const sameMonth = from.getMonth() === to.getMonth()
  return {
    title: trip.stay,
    nights,
    guests: 2,
    dates: `${MONTHS[from.getMonth()]} ${from.getDate()} – ${sameMonth ? '' : `${MONTHS[to.getMonth()]} `}${to.getDate()}`,
    checkIn: `${DAYS[from.getDay()]}, ${MONTHS[from.getMonth()]} ${from.getDate()} · 3:00 PM`,
    total: trip.nightly * nights,
    packing: full
      ? [...trip.packing, ...trip.extras].slice(0, fullPiecesFor(nights))
      : trip.packing.slice(0, piecesFor(nights)),
  }
}
export type TripBooking = ReturnType<typeof tripBooking>
