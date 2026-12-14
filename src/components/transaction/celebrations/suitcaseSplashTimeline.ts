/**
 * One clock for the suitcase splash (9N) — a splash poster in the
 * provider's color, with the suitcase where a logo would be. Every beat
 * is a delay off the receipt surface's mount.
 *
 * The screen is the provider's color, flat, and the bag stands in the
 * middle of it in the same color. The trip's things come whirling in
 * around it, one after another along one spiral — under the bag, up its
 * side, over its top — and drop into it. The bag shuts, and then it is
 * the one thing that carries over: it draws in and rises to the top of
 * the receipt while the color lifts off the screen ahead of it, and it
 * stays there, a check on its corner, as the receipt's hero.
 *
 * What goes in is the trip's (suitcaseTrips.ts), and how much is its
 * length, so this clock is a function of the count.
 *
 * Nothing bounces, and nothing changes speed abruptly.
 *
 * Seconds from mount, for a week's twelve pieces (a weekend's six runs
 * about 0.2s shorter from the close on):
 *
 *   0.65  the surface fades in: the provider's color, edge to edge
 *   0.85  the packing sets off from above the screen, one piece after
 *         another along the same loop around the bag
 *   0.95  the shut bag comes up into the middle of the screen
 *   1.20  the first pieces come down the bag's left; the rest follow
 *         them under it and up its right
 *   1.60  the bag comes ajar
 *   2.45  the first piece comes over the top and drops into the slot;
 *         the rest follow it round and in
 *   3.36  the last piece is lost in the dark, and the bag closes on the lot
 *   3.58  the bag draws in and rises; the color lifts off the screen
 *         ahead of it, leaving the receipt's dark
 *   3.96  "Booking confirmed" and the rows develop beneath
 *   4.11  the check lands on the bag's corner, in a burst of confetti
 *   4.23  the bag is at rest at the top of the receipt
 */
export function suitcaseSplashTimeline(count: number) {
  const pack = 0.85
  const flight = 1.9
  // Fewer pieces come a little further apart, so a short stream still
  // reads as one thing after another rather than a clump.
  const packGap = 0.07 + (12 - count) * 0.006
  // A piece is still moving as it goes under the slot's dark, so the last
  // one is only out of sight about an eighth of a second before its
  // flight ends. The bag starts to shut just before that: it has barely
  // moved by the time the piece is gone.
  const close = pack + (count - 1) * packGap + flight - 0.16
  const rise = close + 0.22
  const riseDur = 0.65
  const land = rise + riseDur
  return {
    surfaceDelay: 0.65,
    surface: 0.5,
    bagIn: 0.95,
    bagInDur: 0.55,
    pack,
    packGap,
    /** One piece's flight: once round the bag, and in. */
    flight,
    open: 1.6,
    openDur: 0.5,
    close,
    closeDur: 0.4,
    /** The bag draws in and rises to the top of the receipt. */
    rise,
    riseDur,
    /** The color lifts off the screen. */
    wipe: rise - 0.02,
    wipeDur: 0.62,
    land,
    checkIn: land - 0.12,
    textIn: rise + 0.38,
  }
}
export type SuitcaseSplashT = ReturnType<typeof suitcaseSplashTimeline>

export { FLIGHT_EASE, SUITCASE_EASE } from './suitcaseTimeline'
