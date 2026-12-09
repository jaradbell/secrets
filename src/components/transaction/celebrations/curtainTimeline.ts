/**
 * One clock for the curtains celebration (9L) — a hotel booking on 9I's
 * three beats:
 *
 *   1. Establish context — the hotel morning, full screen: the surface
 *      is the room's glass, sheer linen drawn across it edge to edge,
 *      daylight glowing through the cloth and a ghost of the view behind.
 *   2. Delight — a breeze, and the sheers part as you go through them:
 *      the gap is pure light, the view resolves out of it, pushes toward
 *      you and racks into focus — the city you're going to, its name set
 *      large over it.
 *   3. Confirmation — the day dims, the name lifts to the top, the
 *      check draws where it was, the receipt develops.
 *
 * Every beat is a delay off the receipt surface's mount. Seconds:
 *
 *   0.65  surface fades in during the dock pill's dissolve
 *   0.95  the surface is up, sheers drawn and drifting — and holds, so
 *         the room reads before anything moves (9I's CITY_HOLD)
 *   1.50  air comes through: the sway deepens
 *   1.85  …and that becomes the draw: the seam opens from the top down,
 *         a line of light; heading first, hem trailing. The sheers pass
 *         you, the view resolves out of the light and starts its push
 *   2.80  the city's name develops over the view, letter by letter
 *   4.00  arrival — the day dims; the name lifts to the top of the screen
 *   4.10  the check draws where the name was
 *   4.40  "Hotel booked" and the receipt rows develop beneath
 */
export const CURTAIN_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  windowIn: 0.95,
  breeze: 1.5,
  part: 1.85,
  /** One row of cloth, heading to gathered (the hem trails by SheerCloth's LAG). */
  partDur: 1.7,
  label: 2.8,
  dim: 4.0,
  checkIn: 4.1,
  textIn: 4.4,
} as const

export const CURTAIN_EASE = [0.32, 0.72, 0, 1] as const
