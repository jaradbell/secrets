/**
 * 9L's demo data. The view behind the curtains is the destination — the
 * same aerials 9I flies into (flightCityData), so every city the flight
 * celebration covers, this one does too. The provider picks the glow and
 * the booking's reference.
 */
export type CurtainProvider = {
  id: string
  name: string
  icon: string
  /** Sizing for the mark inside the receipt's 28px white disc. */
  iconClass: string
  /** What the wall glows behind the frame once the check lands. */
  glow: string[]
  code: string
  total: number
}

export const CURTAIN_TRIP = {
  dates: 'May 22 \u2013 26',
  nights: 4,
  guests: 2,
} as const

/** The demo hotel — one made-up house name, so it holds for any city. */
export const hotelName = (city: string) => `The Laurel, ${city}`

export const CURTAIN_PROVIDERS: CurtainProvider[] = [
  {
    id: 'hotels',
    name: 'Hotels.com',
    icon: '/providers/hotelsdotcom.svg',
    iconClass: 'h-[17px] w-[17px]',
    glow: ['#EF3346', '#FF9A5C', '#FF8A8F'],
    code: '#HTL-5519',
    total: 1032,
  },
  {
    id: 'expedia',
    name: 'Expedia',
    icon: '/providers/expedia.png',
    iconClass: 'h-[18px] w-[18px]',
    glow: ['#FFC60B', '#FF9A3D', '#FFE38A'],
    code: '#EXP-7302',
    total: 1184,
  },
  {
    id: 'booking',
    name: 'Booking.com',
    icon: '/providers/bookingdotcom.svg',
    iconClass: 'h-[16px] w-[16px]',
    glow: ['#003B95', '#2F7BF5', '#FEBB02'],
    code: '#BKG-9043',
    total: 1096,
  },
]
