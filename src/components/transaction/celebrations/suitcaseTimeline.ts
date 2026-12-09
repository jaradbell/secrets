/**
 * One clock for the suitcase celebration (9J). Every beat is a delay off
 * the receipt surface's mount.
 *
 * The motion is Whatnot's splash, re-cast: a brand-colored hero object
 * holds the middle of the screen, a crowd of cutout photos gathers on a
 * tight stagger, then the hero travels up to its permanent home while
 * the next screen's content slides and fades in beneath. Here the hero
 * is a ribbed hard-shell carry-on in the provider's color, standing on
 * its wheels; the crowd is a trip's worth of stuff streaming in over it
 * and dropping into it from above; and the home is the check badge —
 * the packed bag is drawn onto a coin, and the coin flips into it.
 *
 * The bag only comes ajar: its halves part a hand's width, the packing
 * drops into the dark slot between them, and they close on it. Its
 * inside is never on show. Each piece turns end-on and draws in to fit
 * the slot before it goes in, so nothing is cut off. Nothing bounces,
 * and nothing changes speed abruptly.
 *
 * Seconds from mount:
 *
 *   0.65  surface fades in during the dock pill's dissolve
 *   1.00  the shut bag rolls in from the right edge, leaning back, and
 *         stands up straight as it stops
 *   1.35  the packing takes off, one piece every 0.065s — twelve things
 *         from beyond the edges of the screen, arcing in over the bag
 *   1.75  the bag comes ajar as the light behind it swells
 *   2.30  the first piece drops into the slot; the rest pour in after it
 *   3.25  the last piece is lost in the dark, and the bag closes on the lot
 *   3.70  the shut bag draws down onto a coin
 *   3.95  the coin rises to the badge's seat, flipping — bag on one
 *         face, the badge's disc on the other
 *   4.50  it arrives disc-up: a shockwave ring, confetti in the
 *         provider's colors
 *   4.56  the check draws
 *   4.85  "Booking confirmed" and the receipt rows develop beneath
 */
export const SUITCASE_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  caseIn: 1.0,
  caseInDur: 0.7,
  pack: 1.35,
  packGap: 0.065,
  /** One piece's flight, beyond the edge of the screen to the bag. */
  flight: 1.3,
  open: 1.75,
  openDur: 0.5,
  close: 3.25,
  closeDur: 0.4,
  launch: 3.7,
  fly: 3.95,
  land: 4.5,
  checkIn: 4.56,
  textIn: 4.85,
} as const

export const SUITCASE_EASE = [0.32, 0.72, 0, 1] as const
/**
 * How far along its curve a piece is, by time. One hump of speed and no
 * more: it gathers way (off-screen), is quickest two-thirds through as
 * it tips over toward the bag, and eases to rest inside it, out of sight. The speed is
 * t²(1 − t), so it starts and ends at nothing with no corner between.
 */
export const FLIGHT_EASE = (t: number) => 4 * t ** 3 - 3 * t ** 4
