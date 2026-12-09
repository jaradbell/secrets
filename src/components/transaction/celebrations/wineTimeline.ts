/**
 * The wine celebration's shared clock — every beat the receipt and the
 * bottle scene play to, in seconds from the receipt's mount.
 *
 * The story: the dark surface fades in and the bottle is SET — it
 * descends onto the table and seats with a weighty glassy settle, the
 * label slowly turning. Then the tension builds: the bottle trembles,
 * harder and harder, the cork creeping up out of the neck. The POP is
 * the confirmation — light and sparks burst from the mouth, the bottle
 * kicks with the recoil, and the cork flies AT YOU: it tumbles up
 * through the air growing from a speck to the badge, resolving face-on
 * — and its muselet plaque SEATS as the medal, the evening's token,
 * delivered by the act. The bottle falls out of focus behind it, the
 * ring sweeps in around the seated plaque, and 2E's check draws at its
 * center. The copy develops beneath.
 */
export const WINE_T = {
  /** The dissolve hands off; the dark surface fades in. */
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The bottle descends in and seats on the table. */
  set: 0.75,
  setDur: 1.0,
  /** The tension builds — the tremble grows, the cork creeps. */
  build: 1.95,
  /** The POP: burst, recoil — and the cork launches at the camera. */
  beat: 3.35,
  /** The flight: up off the neck, over the apex, down at the lens. */
  flightDur: 0.6,
  /** The landing: the plaque seats as the badge. */
  land: 3.95,
  /** The check draws in on the seated medal. */
  checkIn: 4.3,
  /** The copy develops beneath. The layout NEVER moves — the hero holds
      its resting height throughout and the act plays in an overflow
      layer aligned to the badge's permanent home. */
  textIn: 4.65,
} as const

export const WINE_EASE = [0.32, 0.72, 0, 1] as const

// ─── The choreography's closed-form motion math ──────────────────────────
// Pure functions of time — no accumulated state, deterministic at any t.

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const prog = (t: number, at: number, dur: number) => clamp01((t - at) / dur)

/** Scene time shares the DOM clock (canvas clocks start late). */
export const sceneNow = (t0: number) => (performance.now() - t0) / 1000

const easeOutQuint = (p: number) => 1 - Math.pow(1 - p, 5)
export const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3)
export const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2

/** The bottle's y in bottle-radii above its seat: the descent. It eases
    in from above and lands dead on — the settle rock carries the
    contact, glass doesn't bounce. */
export function bottleY(t: number) {
  return 8 * (1 - easeOutQuint(prog(t, WINE_T.set, WINE_T.setDur)))
}

/** The glassy settle at contact — a decaying rock (degrees), the
    cloche's seating grammar, read large so the landing has weight. */
export function settleRock(t: number) {
  const dt = t - (WINE_T.set + WINE_T.setDur * 0.82)
  if (dt < 0) return 0
  return 3.4 * Math.exp(-3.2 * dt) * Math.sin(dt * 12)
}

/** The label's slow turn — the glass is alive from frame one. */
export function driftAngle(t: number) {
  return 16 * t
}

/** Tension, 0→1 across the build. */
export function buildP(t: number) {
  if (t >= WINE_T.beat) return 0
  return clamp01((t - WINE_T.build) / (WINE_T.beat - WINE_T.build))
}

/** The tremble (degrees) — grows with the pressure, gone at the pop. */
export function shiver(t: number) {
  const p = buildP(t)
  return 1.25 * p * p * Math.sin(t * 46)
}

/** The cork's creep (scene units above seated) under pressure. */
export function corkCreep(t: number) {
  return 0.24 * Math.pow(buildP(Math.min(t, WINE_T.beat - 0.001)), 3)
}

/** Flight progress 0→1: fast off the neck, easing into the seat —
    quadratic, so the up-phase stays on screen long enough to read. */
export function corkFlightP(t: number) {
  const p = prog(t, WINE_T.beat, WINE_T.flightDur)
  return 1 - (1 - p) * (1 - p)
}

/** The recoil (scene units): the bottle kicks down on the pop and
    springs back — a decaying cosine from the moment of release. */
export function recoil(t: number) {
  const dt = t - WINE_T.beat
  if (dt < 0) return 0
  return -0.3 * Math.exp(-5 * dt) * Math.cos(dt * 18)
}

/** The focus pull: the bottle recedes into the dark (0→1)... */
export function bottleRecedeP(t: number) {
  return easeInOutCubic(prog(t, WINE_T.beat + 0.1, 0.8))
}

/** ...and dissolves as the plaque seats (0→1 = opaque→gone). */
export function bottleFadeP(t: number) {
  return prog(t, WINE_T.land - 0.1, 0.5)
}
