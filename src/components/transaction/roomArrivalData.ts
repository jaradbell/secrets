/**
 * 9K's demo bookings. Each carries the photo the door opens on — in a
 * real build that is the listing's own hero photo, the one the user
 * picked the hotel by, so the reveal needs no per-property art.
 *
 * Photos live in /public/stay-rooms, 3:4 portrait (864×1152), from
 * Unsplash. `focus` is the object-position that keeps the room's subject
 * inside the doorway's narrower crop.
 */
export type RoomBooking = {
  id: string
  hotel: string
  /** The number on the door — set dressing, like the flight's window seat. */
  room: string
  photo: string
  focus: string
  provider: {
    name: string
    icon: string
    /** Sizing for the mark inside the receipt's 28px white disc. */
    iconClass: string
    /** What the wall glows behind the frame once the check lands. */
    glow: string[]
  }
  code: string
  total: number
}

export const ROOM_TRIP = {
  dates: 'May 22 \u2013 26',
  nights: 4,
  guests: 2,
  checkIn: 'Thu, May 22 \u00b7 3:00 PM',
} as const

export const ROOM_BOOKINGS: RoomBooking[] = [
  {
    id: 'figueroa',
    hotel: 'Hotel Figueroa',
    room: '1204',
    photo: '/stay-rooms/city-golden.jpg',
    focus: '42% 50%',
    provider: {
      name: 'Hotels.com',
      icon: '/providers/hotelsdotcom.svg',
      iconClass: 'h-[17px] w-[17px]',
      glow: ['#EF3346', '#FF9A5C', '#FF8A8F'],
    },
    code: '#HTL-5519',
    total: 1032,
  },
  {
    id: 'hoxton',
    hotel: 'The Hoxton, Downtown LA',
    room: '507',
    photo: '/stay-rooms/velvet-suite.jpg',
    focus: '50% 50%',
    provider: {
      name: 'Expedia',
      icon: '/providers/expedia.png',
      iconClass: 'h-[18px] w-[18px]',
      glow: ['#FFC60B', '#FF9A3D', '#FFE38A'],
    },
    code: '#EXP-7302',
    total: 1184,
  },
  {
    id: 'bel-air',
    hotel: 'Hotel Bel-Air',
    room: '118',
    photo: '/stay-rooms/garden-villa.jpg',
    focus: '46% 50%',
    provider: {
      name: 'Booking.com',
      icon: '/providers/bookingdotcom.svg',
      iconClass: 'h-[16px] w-[16px]',
      glow: ['#003B95', '#2F7BF5', '#FEBB02'],
    },
    code: '#BKG-9043',
    total: 2240,
  },
]
