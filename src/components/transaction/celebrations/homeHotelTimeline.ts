/**
 * One clock for the home-to-hotel celebration (9H). Every beat is a
 * delay off the receipt surface's mount.
 *
 * The motion is Airbnb's mode-switching splash (60fps shot
 * airbnb-switching-splash), re-cast: a miniature sits on a round base,
 * spins and sinks through a hole in the floor, and a second miniature
 * spins and rises out of the same hole and settles. There it was
 * "hosting" to "travelling"; here it is home to hotel, so the booking
 * reads as the trip itself.
 *
 * Medium timing, ease-in on the way down, ease-out with a subtle
 * overshoot on the way up. No stagger: one stage, one swap.
 *
 * Seconds from mount:
 *
 *   0.65  surface fades in during the dock pill's dissolve
 *   0.90  the house develops in on its round lawn
 *   1.70  the house lifts a hair (anticipation)
 *   1.85  it turns and sinks through the hole
 *   2.45  the hole tightens to the hotel's base as the hotel turns and
 *         rises out of it
 *   3.10  it seats, facing front, and the small overshoot settles
 *   3.30  a glow in the provider's colors blooms behind it
 *   3.75  the check draws above the roof
 *   4.20  "Booking confirmed" and the receipt rows develop beneath
 */
export const HH_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  homeIn: 0.9,
  homeInDur: 0.5,
  windup: 1.7,
  sink: 1.85,
  sinkDur: 0.65,
  rise: 2.45,
  riseDur: 0.95,
  /** The turn lands this long after the rise. */
  turnTail: 0.2,
  glow: 3.3,
  check: 3.75,
  textIn: 4.2,
} as const

export const HH_EASE = [0.32, 0.72, 0, 1] as const
