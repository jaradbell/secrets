/**
 * One clock for the room-arrival celebration (9K) — the hotel answer to
 * 9I's city arrival, built on the same three beats:
 *
 *   1. Establish context — the object that says where you are. There: an
 *      airplane window with its shade drawn. Here: a hotel room door,
 *      shut, room number on it, the keycard reader showing red.
 *   2. Delight — the cover gets out of the way and what's behind it is
 *      yours. There: the shade lifts on the city you're flying to. Here:
 *      the reader goes green, the lever dips, and the door swings in on
 *      the room you just booked.
 *   3. Confirmation — the view dims, the check draws over it, the
 *      provider's color blooms behind the frame, the receipt develops.
 *
 * Every beat is a delay off the receipt surface's mount. Seconds:
 *
 *   0.65  surface fades in during the dock pill's dissolve
 *   0.95  the door develops in (blur → sharp), shut — and holds, so the
 *         door reads before anything happens (9I's CITY_HOLD)
 *   2.00  the keycard reader turns green
 *   2.15  the lever dips
 *   2.30  the door swings into the room; lamplight spills onto the wall
 *   3.90  arrival — the doorway dims, the room still there beneath
 *   4.00  the check draws across the doorway; the provider glow blooms
 *   4.35  "Hotel booked" and the receipt rows develop beneath
 */
export const ROOM_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  doorIn: 0.95,
  doorInDur: 0.6,
  unlock: 2.0,
  lever: 2.15,
  swing: 2.3,
  swingDur: 1.0,
  dim: 3.9,
  checkIn: 4.0,
  textIn: 4.35,
} as const

export const ROOM_EASE = [0.32, 0.72, 0, 1] as const
/** The door's swing — heavy off the latch, settling against the wall. */
export const ROOM_SWING_EASE = [0.55, 0, 0.2, 1] as const
