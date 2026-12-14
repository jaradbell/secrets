/**
 * 9O's clock — 9N's poster, packed full from every side and fast, and
 * the bag itself becomes the check. Seconds from mount, for a week's
 * packing (18 pieces); a lighter bag's run is a touch shorter.
 *
 *   0.65  the surface fades in: the provider's color, edge to edge
 *   0.70  the shut bag comes up into the middle of the screen
 *   0.75  the packing sets off from beyond every edge of the screen at
 *         once — top, sides, corners, below — each piece timed so that
 *         they reach the bag in a quick run, one on the heels of the last
 *   1.05  the bag comes ajar
 *   1.65  the first piece drops into the slot; the rest pour in after it
 *   2.40  the last piece is lost in the dark, and the bag closes on the lot
 *   2.66  the shut bag melts and folds into a check mark made of its
 *         own shell, in a bloom of light
 *   2.78  it draws in and rises as it changes; the color lifts off the
 *         screen ahead of it, leaving the receipt's dark
 *   3.08  "Booking confirmed" and the rows develop beneath
 *   3.36  it is the check, at rest at the top of the receipt; light
 *         runs across it
 */
export function suitcaseMorphTimeline(count: number) {
  const pack = 0.75
  const flight = 1.05
  // Fewer pieces come a little further apart, so a short stream still
  // reads as one thing after another rather than a clump.
  const packGap = 0.042 + Math.max(0, 18 - count) * 0.004
  // A piece is still moving as it goes under the slot's dark, so the last
  // one is only out of sight just before its flight ends. The bag starts
  // to shut a moment before that.
  const close = pack + (count - 1) * packGap + flight - 0.11
  const closeDur = 0.26
  // The change starts from the bag zipped shut, and not before.
  const morph = close + closeDur
  const morphDur = 0.7
  const rise = morph + 0.12
  const riseDur = 0.58
  return {
    surfaceDelay: 0.65,
    surface: 0.5,
    bagIn: 0.7,
    bagInDur: 0.45,
    /** The first piece's landing is `pack + flight`; each one after it
        lands `packGap` later. */
    pack,
    packGap,
    /** The longest flight: from below the screen, round the bag, and in. */
    flight,
    open: 1.05,
    openDur: 0.4,
    close,
    closeDur,
    /** The bag becomes the check. */
    morph,
    morphDur,
    /** It draws in and rises to the top of the receipt as it changes. */
    rise,
    riseDur,
    /** The color lifts off the screen. */
    wipe: rise - 0.04,
    wipeDur: 0.5,
    land: rise + riseDur,
    /** The check is whole. */
    done: morph + morphDur,
    textIn: rise + 0.3,
  }
}
export type SuitcaseMorphT = ReturnType<typeof suitcaseMorphTimeline>

export { FLIGHT_EASE, SUITCASE_EASE } from './suitcaseTimeline'
