/**
 * 9J's demo bookings — one per travel provider. The provider picks the
 * suitcase's shell color (Expedia's yellow, Hotels.com's red…), the
 * badge's glow, and the booking the receipt confirms.
 */
export type SuitcaseProvider = {
  id: string
  name: string
  icon: string
  /** Sizing for the mark inside the receipt's 28px white disc. */
  iconClass: string
  /** The suitcase's shell color. */
  shell: string
  /** The palette behind the case and around the badge. */
  glow: string[]
  booking: { title: string; code: string; total: number }
}

export const SUITCASE_TRIP = {
  dates: 'May 22 \u2013 26',
  nights: 4,
  guests: 2,
  checkIn: 'Thu, May 22 \u00b7 3:00 PM',
} as const

export const SUITCASE_PROVIDERS: SuitcaseProvider[] = [
  {
    id: 'expedia',
    name: 'Expedia',
    icon: '/providers/expedia.png',
    iconClass: 'h-[18px] w-[18px]',
    shell: '#FFC60B',
    glow: ['#FFC60B', '#FF9A3D', '#FFE38A'],
    booking: { title: 'The Hoxton, Downtown LA', code: '#EXP-7302', total: 1184 },
  },
  {
    id: 'hotels',
    name: 'Hotels.com',
    icon: '/providers/hotelsdotcom.svg',
    iconClass: 'h-[17px] w-[17px]',
    shell: '#E8203A',
    glow: ['#EF3346', '#B5122B', '#FF8A8F'],
    booking: { title: 'Hotel Figueroa', code: '#HTL-5519', total: 1032 },
  },
  {
    id: 'airbnb',
    name: 'Airbnb',
    icon: '/stays/airbnb.svg',
    iconClass: 'h-[18px] w-[18px]',
    shell: '#FF385C',
    glow: ['#FF385C', '#BD1E59', '#FF7A97'],
    booking: { title: 'Venice Canals Bungalow', code: '#STY-4821', total: 1460 },
  },
  {
    id: 'vrbo',
    name: 'Vrbo',
    icon: '/stays/vrbo.svg',
    iconClass: 'h-[14px] w-[24px]',
    shell: '#245ABC',
    glow: ['#245ABC', '#3CC8B4', '#7CA8E8'],
    booking: { title: 'Silver Lake Hillside Home', code: '#VRB-2206', total: 1712 },
  },
  {
    id: 'booking',
    name: 'Booking.com',
    icon: '/providers/bookingdotcom.svg',
    iconClass: 'h-[16px] w-[16px]',
    shell: '#0A3D9C',
    glow: ['#003B95', '#2F7BF5', '#FEBB02'],
    booking: { title: 'Santa Monica Proper Hotel', code: '#BKG-9043', total: 2240 },
  },
]
