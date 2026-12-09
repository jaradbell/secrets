/**
 * The plate celebration's shared clock — every beat the receipt and the
 * plate scene play to, in seconds from the receipt's mount.
 *
 * The story: the dark surface fades in and the plate DROPS in on a
 * steep lean — a dish in perspective, not a disc — bounces once, and
 * settles the way a spun plate actually does: the lean CIRCLES around,
 * quickening as the tilt dies (the Euler-disk sound, drawn in motion),
 * laying flat and face-on right as the line drawing around its
 * silhouette closes — the plate IS the circle, the ball's grammar — and
 * the line closing is the release: the plate flares out through a
 * gaussian blur, the circle STAYS as the badge, and 2E's check draws in
 * where the plate was. The copy develops beneath.
 *
 * Same clock structure as 8C (gameTimeline) — the pacing is proven.
 */
export const PLATE_T = {
  /** The dissolve hands off; the dark surface fades in. */
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The plate drops in and bounces to rest. */
  drop: 0.7,
  dropDur: 1.0,
  /** The spin winds up, the line drawing around the silhouette... */
  spin: 1.95,
  /** ...and closes: the plate flares, grows, and gaussian-blurs away. */
  beat: 3.35,
  fadeDur: 0.8,
  /** The check draws in once the flare has mostly cleared. */
  checkIn: 3.8,
  /** The copy develops beneath. The layout NEVER moves. */
  textIn: 4.15,
} as const

export const PLATE_EASE = [0.32, 0.72, 0, 1] as const

// ─── The choreography's closed-form motion math ──────────────────────────
// Pure functions of time — no accumulated state, deterministic at any t.

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const prog = (t: number, at: number, dur: number) => clamp01((t - at) / dur)

/** Scene time shares the DOM clock (canvas clocks start late). */
export const sceneNow = (t0: number) => (performance.now() - t0) / 1000

/** Standard bounce easing — the drop's rebounds live in here. */
export function bounceOut(p: number) {
  const n = 7.5625
  const d = 2.75
  if (p < 1 / d) return n * p * p
  if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75
  if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375
  return n * (p -= 2.625 / d) * p + 0.984375
}

/** The first impact, in seconds — the wobble starts here. */
const CONTACT = PLATE_T.drop + 0.3636 * PLATE_T.dropDur

/** The plate's y in plate radii: the drop-in bounce, then dead still. */
export function plateY(t: number) {
  return 5.5 * (1 - bounceOut(prog(t, PLATE_T.drop, PLATE_T.dropDur)))
}

/** The spinning plate's lean (degrees). STEEP through the fall — the
    dish arrives in perspective: ellipse, rim depth, underside — then
    the Euler-disk settle: the lean HOLDS, circling, and collapses only
    near the end, laying the plate flat and face-on EXACTLY on the beat
    — rising to meet the circle the line just drew around it. */
const LEAN = 52
const SETTLE = PLATE_T.beat - CONTACT

export function plateTilt(t: number) {
  if (t < CONTACT) return LEAN
  const p = clamp01((t - CONTACT) / SETTLE)
  // Slow early decay, late collapse — a real spun plate's amplitude.
  return LEAN * Math.pow(1 - Math.pow(p, 1.6), 1.2)
}

/** The precession (degrees): where the lean points. A slow turn through
    the fall, then circling faster and faster as the tilt dies — the
    spinning-plate settle, ~6 wraps to the beat. */
const PREC_DRIFT = 80 // deg/s while falling

export function platePrec(t: number) {
  if (t < CONTACT) return PREC_DRIFT * t
  const dt = t - CONTACT
  return PREC_DRIFT * CONTACT + 360 * (0.7 * dt + 0.9 * dt * dt)
}

// Spin: slow drift → wind-up to the beat, one closed form (8C's WIND).
const DRIFT = 14 // deg/s — the glaze slowly turning from frame one
const WIND = 190 // deg/s² (angle past spin-start = WIND * dt²)
const A1 = DRIFT * PLATE_T.spin

/** The plate's spin angle (degrees) at time t. */
export function spinAngle(t: number) {
  if (t < PLATE_T.spin) return DRIFT * t
  return A1 + WIND * Math.pow(t - PLATE_T.spin, 2)
}
