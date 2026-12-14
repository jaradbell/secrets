/**
 * One clock for the suitcase-and-flood celebration (9M) — 9J's packed
 * bag, packed for the trip, ending in a flood of the provider's color.
 * Every beat is a delay off the receipt surface's mount.
 *
 * The packing: what goes in is the trip's (suitcaseTrips.ts), and how
 * much is its length — six pieces for a weekend, twelve for a week — so
 * the stream runs longer for a longer stay, and everything after it
 * moves with it. That is why this clock is a function of the count.
 *
 * The ending is one camera move. It creeps in on the bag from the
 * moment the bag comes ajar; as the bag shuts on the last piece the
 * creep becomes a rush, in on the bag's front face until the shell's
 * color is the whole screen. The check draws on the color. Then the
 * camera pulls back: the color draws in to a disc, the check with it,
 * and seats itself as the badge while the receipt develops around it.
 *
 * Nothing bounces, and nothing changes speed abruptly.
 *
 * Seconds from mount, for a week's twelve pieces (a weekend's six runs
 * about 0.2s shorter from the close on):
 *
 *   0.65  surface fades in during the dock pill's dissolve
 *   1.00  the shut bag rolls in from the right edge, leaning back, and
 *         stands up straight as it stops
 *   1.35  the packing takes off, one piece after another, from beyond
 *         the edges of the screen, arcing in over the bag
 *   1.75  the bag comes ajar as the light behind it swells; the camera
 *         starts to creep in
 *   2.30  the first piece drops into the slot; the rest pour in after it
 *   3.25  the last piece is lost in the dark; the bag closes on the lot,
 *         and the camera's creep gathers into a rush at its front face
 *   3.95  the shell is the whole screen — the provider's color, flat —
 *         and the check draws on it, big
 *   4.33  the camera pulls back: the color draws in to a disc, the check
 *         riding it, toward the top of the receipt
 *   4.55  "Booking confirmed" and the rows develop in the dark it leaves
 *   4.95  the disc seats itself: the color drains out of it into the
 *         badge, in a shockwave ring and confetti
 */
export function suitcaseFloodTimeline(count: number) {
  const pack = 1.35
  const flight = 1.3
  // Fewer pieces come a little further apart, so a short stream still
  // reads as one thing after another rather than a clump.
  const packGap = 0.065 + (12 - count) * 0.006
  // The last piece is under the slot's dark a little before its flight ends.
  const close = pack + (count - 1) * packGap + flight - 0.115
  const flood = close + 0.72
  const iris = flood + 0.36
  const irisDur = 0.62
  const land = iris + irisDur
  return {
    surfaceDelay: 0.65,
    surface: 0.6,
    caseIn: 1.0,
    caseInDur: 0.7,
    pack,
    packGap,
    /** One piece's flight, beyond the edge of the screen to the bag. */
    flight,
    open: 1.75,
    openDur: 0.5,
    close,
    closeDur: 0.4,
    /** The camera's rush in: from here until the screen is all shell. */
    push: close,
    flood,
    checkIn: flood - 0.04,
    checkDur: 0.32,
    /** The pull back: the color draws in to the badge's seat. */
    iris,
    irisDur,
    land,
    textIn: iris + 0.22,
    /** The clock stops here. */
    end: land + 0.6,
  }
}
export type SuitcaseFloodT = ReturnType<typeof suitcaseFloodTimeline>

export { FLIGHT_EASE, SUITCASE_EASE } from './suitcaseTimeline'
