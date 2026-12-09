/**
 * atomRig — Atom's motion controller and state machine (no rendering).
 *
 * The rig owns the character's pose: where the three masses sit, how
 * merged they are (the smooth-union radius), the body's squash and
 * breath, and the face (blink, smile, widen, narrow, gaze, mouth).
 * Each frame it computes TARGETS procedurally from the active
 * functional state + expression overlay + shape mode, then relaxes the
 * live pose toward them through springs — so switching states never
 * snaps geometry; everything travels.
 *
 * States:    idle · listening · thinking · working · speaking ·
 *            success (2s one-shot) · transition (3s one-shot) —
 *            plus two host-only one-shots: birth (11A splash) and
 *            emerge (11D, born out of the 2D logo cluster).
 * Overlays:  neutral · happy · curious · focused · surprised ·
 *            playful · calm.
 * Shape:     dynamic (state-driven) · connected · separated.
 *
 * Units are pixels in the shader's world (see AtomCanvas): the body
 * rests at radius ~74, satellites at ~28% of that per the character
 * spec. All timing parameters live in PARAMS / TIMING for tuning.
 */

export type AtomStateName =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'working'
  | 'speaking'
  | 'success'
  | 'transition'
  | 'birth'
  | 'emerge'
  | 'goosplash'

export type AtomExpressionName =
  | 'neutral'
  | 'happy'
  | 'curious'
  | 'focused'
  | 'surprised'
  | 'playful'
  | 'calm'

export type AtomShapeMode = 'dynamic' | 'connected' | 'separated'

export type AtomPose = {
  body: [number, number, number]
  bodyR: number
  /** Body squash/stretch (approx volume-conserving). */
  scale: [number, number, number]
  satA: [number, number, number, number]
  satB: [number, number, number, number]
  /** Smooth-union radius (px) — the connection's reach. */
  goo: number
  /** 1 open … ~0.05 closed. */
  blink: number
  smile: number
  widen: number
  narrow: number
  look: [number, number]
  mouth: number
  eyeFade: number
  /** Face roll (rad) — the curious head-tilt. */
  tilt: number
  /** 1 = flat 2D ink silhouette (the logo), 0 = full soft 3D. */
  ink: number
  /** Flame-crest amount (0 = round) — the body's top drawn up into a
      tapering swept tip. A silhouette trait (Charm), blended off where
      geometry must match external art, like bodyScale. */
  crest: number
  /** Four extra masses for the goo-splash wordmark (radius 0 = absent). */
  buds: [number, number, number, number][]
  /** Up to six electron-ring masses (radius 0 = absent) — Nova. */
  orbs: [number, number, number, number][]
}

/** Tunable motion parameters — the playground's sliders write these. */
export type AtomParams = {
  /** 0..1 — scales the smooth-union radius. */
  connection: number
  /** Multiplier on every orbit's angular speed. */
  orbitSpeed: number
  /** 0..1 — spring bounce on the satellites and the body jelly. */
  elasticity: number
  /** Global time scale. */
  speed: number
}

export const DEFAULT_PARAMS: AtomParams = {
  connection: 0.65,
  orbitSpeed: 1,
  elasticity: 0.6,
  speed: 1,
}

/**
 * A character SPEC — everything that makes one Atom sibling different
 * from another while sharing the motion system: proportions, palette,
 * material finish, and motion personality. The registry of specs (and
 * the cross-prototype switcher) lives in atomCharacters.tsx.
 */
export type AtomCharacterSpec = {
  id: string
  label: string
  /** The render PHILOSOPHY — different directions, not restyles:
      goo = the soft mascot (raymarched implicit surface, face) ·
      field = the entity (a faceless particle field; the same pose
      read as cloud centers, cohesion, and bond streams) ·
      veil = the apparition (ribbons of light flowing through the
      three loci around a candle-heart; the bond as silk) ·
      cloak = the character study (a purpose-built SDF creature —
      Presto's hooded cloak-body — ignoring the molecule entirely). */
  render: 'goo' | 'field' | 'veil' | 'cloak'
  /** Body radius (px). */
  bodyR: number
  /** PER-SATELLITE radii (px) — asymmetry is a character trait.
      0 removes a satellite entirely (the shader skips empty masses). */
  satRA: number
  satRB: number
  /** Per-satellite home-distance multipliers (1 ≈ 1.18 · bodyR —
      bumps on the surface; <0.8 merges deep; >1.3 floats loose). */
  homeDistA: number
  homeDistB: number
  /** Linear-ish RGB, 0..1 — fed straight to the shader. */
  colors: { body: V3; satA: V3; satB: V3; eye: V3 }
  /** Face geometry: multipliers on the base tall-oval eyes, plus a
      vertical offset (radians of elevation; + is up). */
  eyes: { width: number; height: number; sep: number; y: number }
  /** Velvet fresnel edge strength (1 = Atom's peach fuzz). */
  fuzz: number
  /** Specular strength and sharpness. */
  gloss: number
  glossPow: number
  /** Motion personality. */
  orbitMul: number
  bounceMul: number
  /** Resting body PROPORTIONS — a squat bean, an upright drop. This is
      silhouette, multiplied into every pose's squash/stretch. */
  bodyScale: V3
  /** The idle ACT — personality as behavior, not styling:
      float = the original gentle hover · hop = heavy squash-and-
      stretch hops · melt = periodically slumps into a puddle, holds,
      and springs back up · conjure = the magician's pass: one mote is
      drawn INTO the body through a goo neck, a beat of empty air,
      then pressed out the other side with a pop. */
  idleStyle: 'float' | 'hop' | 'melt' | 'conjure'
  /** Flame-crest silhouette (0..~0.7): the body's top pulled into a
      tapering, slightly swept tip — a wisp, not a sphere (Charm). */
  crest?: number
  /** Optional electron ring: N small masses orbiting the body on a
      tilted plane — a structurally different topology (Nova). Orbs
      alternate the satA/satB tints. dist is ×bodyR; speed in rev/s. */
  orbiters: {
    count: number // ≤ 6
    dist: number
    r: number
    speed: number
    tilt: number
  } | null
}

/** The original: warm ivory, fuzzy matte, gentle. */
export const ATOM_CHARACTER: AtomCharacterSpec = {
  id: 'atom',
  label: 'Atom',
  render: 'goo',
  bodyR: 74,
  satRA: 23,
  satRB: 23,
  homeDistA: 1,
  homeDistB: 1,
  colors: {
    body: [0.975, 0.955, 0.915],
    satA: [0.985, 0.74, 0.58],
    satB: [0.64, 0.68, 0.96],
    eye: [0.1, 0.095, 0.11],
  },
  eyes: { width: 1, height: 1, sep: 1, y: 0 },
  fuzz: 1,
  gloss: 0.11,
  glossPow: 30,
  orbitMul: 1,
  bounceMul: 1,
  bodyScale: [1, 1, 1],
  idleStyle: 'float',
  orbiters: null,
}

/** Character proportions (px) — the original Atom's, kept for callers. */
export const BODY_R = ATOM_CHARACTER.bodyR
export const SAT_R = ATOM_CHARACTER.satRA

/** Attached-home DIRECTIONS (×bodyR, magnitude ≈1.18) — centers just
    outside the body's surface so the connected form reads as the
    reference's three-mass silhouette: distinct bumps joined through
    smooth necks. Warm satellite upper-left-back, cool lower-right-front. */
const HOME_DIR_A: V3 = [-0.93, 0.65, -0.33]
const HOME_DIR_B: V3 = [0.97, -0.53, 0.4]

const homeFor = (spec: AtomCharacterSpec): [V3, V3] => [
  scaleV(HOME_DIR_A, spec.bodyR * spec.homeDistA),
  scaleV(HOME_DIR_B, spec.bodyR * spec.homeDistB),
]

/** Max orbiter slots (shader uniform array size). */
export const MAX_ORBS = 6

/** Module-scope defaults so field initializers have a pose. */
const [HOME_A, HOME_B] = homeFor(ATOM_CHARACTER)

/** The 2D logo cluster (6D's LogoGoo geometry at scale 1, y flipped to
    3D up) — the emerge state's starting pose. */
const LOGO_BODY: V3 = [-1, 27, 0]
const LOGO_BODY_R = 40
const LOGO_SAT_A: V3 = [-37, -35, 0]
const LOGO_SAT_B: V3 = [35, -35, 0]
const LOGO_SAT_R = 29

const TAU = Math.PI * 2

type V3 = [number, number, number]

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const ss = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const easeInOut = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
const backOut = (p: number) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2)
}

/** Exponential approach — frame-rate independent eased follow. */
const approach = (cur: number, target: number, dt: number, rate: number) =>
  cur + (target - cur) * (1 - Math.exp(-rate * dt))

/** Damped spring on one scalar. */
class Spring {
  x: number
  v = 0
  constructor(x0 = 0) {
    this.x = x0
  }
  update(target: number, dt: number, k: number, zeta: number) {
    const c = 2 * zeta * Math.sqrt(k)
    const a = k * (target - this.x) - c * this.v
    this.v += a * dt
    this.x += this.v * dt
    return this.x
  }
  snap(x: number) {
    this.x = x
    this.v = 0
  }
}

class Spring3 {
  s: [Spring, Spring, Spring]
  constructor(v: V3 = [0, 0, 0]) {
    this.s = [new Spring(v[0]), new Spring(v[1]), new Spring(v[2])]
  }
  update(target: V3, dt: number, k: number, zeta: number): V3 {
    return [
      this.s[0].update(target[0], dt, k, zeta),
      this.s[1].update(target[1], dt, k, zeta),
      this.s[2].update(target[2], dt, k, zeta),
    ]
  }
  snap(v: V3) {
    this.s.forEach((s, i) => s.snap(v[i]))
  }
}

/** Timing spec (seconds) — §4 of the character brief. */
export const TIMING = {
  idleBreath: 4.1,
  blinkDur: 0.15,
  blinkEveryMin: 2.2,
  blinkEveryMax: 5.0,
  lookEveryMin: 1.6,
  lookEveryMax: 4.2,
  success: 2.0,
  transition: 3.0,
  birth: 3.3,
  emerge: 1.6,
} as const

/**
 * The goo splash (11E) — 6D's splash arc performed by the organic 3D
 * surface instead of flat ink circles. Same grain: birth, merge, word,
 * gather, loader, death, reveal. Seconds from state start; the reveal
 * itself is the host component's (it owns the mask).
 */
export const SPLASH_T = {
  birthEnd: 0.52,
  mergeStart: 0.95,
  mergeEnd: 1.45,
  splitStart: 1.45,
  splitEnd: 1.95,
  letterInStart: 1.87,
  letterInEnd: 2.28,
  letterOutStart: 2.95,
  letterOutEnd: 3.4,
  gatherStart: 3.32,
  gatherEnd: 3.82,
  loaderStart: 3.82,
  deathStart: 5.47,
  deathEnd: 5.99,
  revealStart: 6.02,
  revealEnd: 6.68,
  /** Wordmark slot spacing (px) — DOM letters must use the same. */
  spacing: 46,
} as const

/** The splash's own proportions — a leaner ball than the character. */
const SPL_R0 = 50 // birth cluster's big mass
const SPL_SAT0 = 36 // birth cluster's companions
const SPL_CORE = 50 // the merged ball / loader core
const SPL_REACH = 84 // loader bud reach
const SPL_BUD_R = 16 // wordmark bud radius
const SPL_DOT = 6 // the death dot — the reveal window's seed

/** 6A's loader beat verbatim (6D reuses it): golden-angle steps. */
function splashSatellite(lt: number, index: number) {
  const phase = lt / 1.1 + index * 0.5
  const pulse = Math.floor(phase)
  const u = phase - pulse
  const out = ss(0.02, 0.42, u) - ss(0.56, 0.98, u)
  const angle =
    ((pulse * 137.508 + index * 180) * Math.PI) / 180 + 0.45 * Math.sin(u * Math.PI)
  return { out, angle }
}

/** A satellite's procedural orbit slot. */
function orbit(
  t: number,
  radius: number,
  speed: number,
  phase: number,
  yAmp: number,
): V3 {
  const a = TAU * t * speed + phase
  return [
    Math.cos(a) * radius,
    Math.sin(a * 0.9 + phase * 1.7) * radius * yAmp,
    Math.sin(a) * radius * 0.8,
  ]
}

/** Pseudo-voice amplitude — a few incommensurate sines, syllable-ish. */
function voiceNoise(t: number) {
  const raw =
    0.5 +
    0.32 * Math.sin(t * 5.1) +
    0.24 * Math.sin(t * 8.7 + 1.3) +
    0.18 * Math.sin(t * 13.3 + 4.1)
  return clamp01(raw) * (0.6 + 0.4 * Math.sin(t * 0.9) ** 2)
}

export class AtomRig {
  state: AtomStateName = 'idle'
  expression: AtomExpressionName = 'neutral'
  shapeMode: AtomShapeMode = 'dynamic'
  params: AtomParams = { ...DEFAULT_PARAMS }
  character: AtomCharacterSpec = ATOM_CHARACTER
  playing = true
  /** Drive listening/speaking with a fake voice when no mic is wired. */
  voiceSim = true
  /** External amplitude 0..1 (overrides voiceSim when set each frame). */
  amplitude: number | null = null

  /** Clocks (seconds, speed-scaled). */
  private t = 0
  private stateT = 0
  private exprT = 0

  /** Live pose springs. */
  private sprSatA = new Spring3(HOME_A)
  private sprSatB = new Spring3(HOME_B)
  private sprScale = new Spring3([1, 1, 1])
  private sprBob = new Spring(0)
  private satRA = SAT_R
  private satRB = SAT_R
  /** Electron-ring followers: phase integrates a smoothed speed so
      state changes bend the orbit instead of snapping it. */
  private orbPhase = 0
  private orbDistCur = 1
  private orbSizeCur = 0
  private orbSpeedCur = 1
  private gooCur = 40
  private blinkCur = 1
  private smileCur = 0
  private widenCur = 0
  private narrowCur = 0
  private lookCur: [number, number] = [0, 0]
  private mouthCur = 0
  private eyeFadeCur = 1
  private tiltCur = 0
  private inkCur = 0
  private crestCur = 0
  private bodyCur: V3 = [0, 0, 0]
  private bodyRCur = BODY_R

  /** Blink / gaze schedulers. */
  private blinkIn = 1.2
  private blinkPhase = -1 // ≥0 while a blink is running
  private lookIn = 1.0
  private lookTarget: [number, number] = [0, 0]

  /** Attached homes for the current character. */
  private homeA: V3 = HOME_A
  private homeB: V3 = HOME_B

  constructor(initial: AtomStateName = 'idle', character?: AtomCharacterSpec) {
    if (character) this.setCharacter(character)
    this.setState(initial)
    this.snapToTargets()
  }

  /** Swap the character spec — the live pose MORPHS to the new
      proportions through the same springs (no snap). */
  setCharacter(spec: AtomCharacterSpec) {
    this.character = spec
    ;[this.homeA, this.homeB] = homeFor(spec)
  }

  setState(s: AtomStateName) {
    if (s !== this.state) {
      this.state = s
      this.stateT = 0
    }
  }

  setExpression(e: AtomExpressionName) {
    if (e !== this.expression) {
      this.expression = e
      this.exprT = 0
    }
  }

  /** Re-run the current state from its start (and the global clock). */
  restart() {
    this.t = 0
    this.stateT = 0
    this.exprT = 0
    if (this.state === 'birth' || this.state === 'emerge') this.snapToTargets()
  }

  /** Jump the live pose straight onto the current targets (mount). */
  private snapToTargets() {
    const tg = this.computeTargets()
    this.sprSatA.snap(tg.satA)
    this.sprSatB.snap(tg.satB)
    this.sprScale.snap(tg.scale)
    this.sprBob.snap(tg.bob)
    this.satRA = tg.satRA
    this.satRB = tg.satRB
    this.gooCur = tg.goo
    this.eyeFadeCur = tg.eyeFade
    this.inkCur = tg.ink
    this.crestCur = tg.crest
    this.bodyCur = tg.body
    this.bodyRCur = tg.bodyR
    this.blinkCur = tg.blink
    this.smileCur = tg.smile
    this.orbDistCur = tg.orbDist
    this.orbSizeCur = this.character.orbiters ? tg.orbSize : 0
    this.orbSpeedCur = tg.orbSpeed
  }

  /** Advance the rig and return the pose for this frame. */
  update(dt: number): AtomPose {
    dt = Math.min(Math.max(dt, 0), 0.05)
    const slow = this.expression === 'calm' ? 0.5 : 1
    const step = this.playing ? dt * this.params.speed * slow : 0
    this.t += step
    this.stateT += step
    this.exprT += step

    // One-shots resolve back to idle, pose carried by the springs.
    const oneShot: Partial<Record<AtomStateName, number>> = {
      success: TIMING.success,
      transition: TIMING.transition,
      birth: TIMING.birth,
      emerge: TIMING.emerge,
      // The goo splash holds its death-dot pose; the host unmounts it
      // behind the reveal before this ever resolves.
      goosplash: 60,
    }
    const dur = oneShot[this.state]
    if (dur !== undefined && this.stateT > dur) this.setState('idle')

    const tg = this.computeTargets()

    // Blink scheduler — random, suppressed while calm holds eyes shut.
    let blinkTarget = tg.blink
    if (this.expression !== 'calm' && this.state !== 'birth' && this.state !== 'emerge') {
      this.blinkIn -= step
      if (this.blinkIn <= 0 && this.blinkPhase < 0) {
        this.blinkPhase = 0
        this.blinkIn =
          TIMING.blinkEveryMin +
          Math.random() * (TIMING.blinkEveryMax - TIMING.blinkEveryMin)
      }
    }
    if (this.blinkPhase >= 0) {
      this.blinkPhase += step
      const p = this.blinkPhase / TIMING.blinkDur
      if (p >= 1) this.blinkPhase = -1
      else blinkTarget = Math.max(0.06, Math.abs(1 - 2 * p)) * tg.blink
    }

    // Gaze darts — unless a state is already steering the eyes.
    if (tg.look === null) {
      this.lookIn -= step
      if (this.lookIn <= 0) {
        this.lookTarget = [
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.4) * 0.3,
        ]
        this.lookIn =
          TIMING.lookEveryMin +
          Math.random() * (TIMING.lookEveryMax - TIMING.lookEveryMin)
      }
    } else {
      this.lookTarget = tg.look
    }

    // Springs and eased follows toward the targets.
    const elastic = clamp01(this.params.elasticity * this.character.bounceMul)
    const k = 36 + 170 * elastic
    const zeta = lerp(0.95, 0.55, elastic)
    const satA = this.sprSatA.update(tg.satA, dt, k, zeta)
    const satB = this.sprSatB.update(tg.satB, dt, k, zeta)
    const scale = this.sprScale.update(tg.scale, dt, 150, 0.6)
    const bob = this.sprBob.update(tg.bob, dt, 90, 0.7)
    this.satRA = approach(this.satRA, tg.satRA, dt, 14)
    this.satRB = approach(this.satRB, tg.satRB, dt, 14)
    this.gooCur = approach(this.gooCur, tg.goo, dt, 9)
    this.blinkCur = approach(this.blinkCur, blinkTarget, dt, 30)
    this.smileCur = approach(this.smileCur, tg.smile, dt, 9)
    this.widenCur = approach(this.widenCur, tg.widen, dt, 10)
    this.narrowCur = approach(this.narrowCur, tg.narrow, dt, 9)
    this.lookCur[0] = approach(this.lookCur[0], this.lookTarget[0], dt, 13)
    this.lookCur[1] = approach(this.lookCur[1], this.lookTarget[1], dt, 13)
    this.mouthCur = approach(this.mouthCur, tg.mouth, dt, 14)
    this.eyeFadeCur = approach(this.eyeFadeCur, tg.eyeFade, dt, 12)
    this.tiltCur = approach(this.tiltCur, tg.tilt, dt, 7)
    this.inkCur = approach(this.inkCur, tg.ink, dt, 14)
    this.crestCur = approach(this.crestCur, tg.crest, dt, 7)
    this.bodyCur = [
      approach(this.bodyCur[0], tg.body[0], dt, 13),
      approach(this.bodyCur[1], tg.body[1], dt, 13),
      approach(this.bodyCur[2], tg.body[2], dt, 13),
    ]
    this.bodyRCur = approach(this.bodyRCur, tg.bodyR, dt, 15)

    // Electron ring: smoothed scalars; the phase integrates the eased
    // speed so tempo changes bend the orbit instead of snapping it.
    this.orbDistCur = approach(this.orbDistCur, tg.orbDist, dt, 6)
    this.orbSizeCur = approach(
      this.orbSizeCur,
      this.character.orbiters ? tg.orbSize : 0,
      dt,
      8,
    )
    this.orbSpeedCur = approach(this.orbSpeedCur, tg.orbSpeed, dt, 4)
    const cfg = this.character.orbiters
    if (cfg) {
      this.orbPhase +=
        step * cfg.speed * this.orbSpeedCur * this.params.orbitSpeed * this.character.orbitMul
    }

    return {
      body: [this.bodyCur[0], this.bodyCur[1] + bob, this.bodyCur[2]],
      bodyR: this.bodyRCur,
      scale: scale as V3,
      satA: [
        this.bodyCur[0] + satA[0],
        this.bodyCur[1] + bob * 0.8 + satA[1],
        this.bodyCur[2] + satA[2],
        this.satRA,
      ],
      satB: [
        this.bodyCur[0] + satB[0],
        this.bodyCur[1] + bob * 0.8 + satB[1],
        this.bodyCur[2] + satB[2],
        this.satRB,
      ],
      goo: this.gooCur,
      blink: this.blinkCur,
      smile: this.smileCur,
      widen: this.widenCur,
      narrow: this.narrowCur,
      look: [this.lookCur[0], this.lookCur[1]],
      mouth: this.mouthCur,
      eyeFade: this.eyeFadeCur,
      tilt: this.tiltCur,
      ink: this.inkCur,
      crest: this.crestCur,
      // Timeline-driven (already eased) — no smoothing layer.
      buds: tg.buds,
      orbs: this.computeOrbs(
        [this.bodyCur[0], this.bodyCur[1], this.bodyCur[2]],
        bob,
      ),
    }
  }

  // ── Target computation: state → expression overlay → shape mode ──

  private computeTargets() {
    const { t, stateT: st } = this
    // Shadow the module defaults with the active character's spec — the
    // whole motion vocabulary below reads proportions through these.
    const R = this.character.bodyR
    const SAT_RA = this.character.satRA
    const SAT_RB = this.character.satRB
    const HOME_A = this.homeA
    const HOME_B = this.homeB
    const os = this.params.orbitSpeed * this.character.orbitMul

    const amp =
      this.amplitude ??
      (this.voiceSim && (this.state === 'listening' || this.state === 'speaking')
        ? voiceNoise(t)
        : 0)

    // Defaults: resting connected pose.
    let body: V3 = [0, 0, 0]
    let bodyR = R
    let bob = 0
    let scale: V3 = [1, 1, 1]
    let satA: V3 = [...HOME_A]
    let satB: V3 = [...HOME_B]
    let satRA = SAT_RA
    let satRB = SAT_RB
    /** Electron-ring scalars (used only when the spec has orbiters). */
    let orbDist = 1
    let orbSize = 1
    let orbSpeed = 1
    /** 1 = fully connected smin reach, smaller = crisper separation. */
    let gooW = 1
    let buds: [number, number, number, number][] = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    let blink = 1
    let smile = 0
    let widen = 0
    let narrow = 0
    let look: [number, number] | null = null
    let mouth = 0
    let eyeFade = 1
    let tilt = 0
    let ink = 0

    const breathe = (period: number, amount: number) => {
      const b = 1 + amount * Math.sin((TAU * t) / period)
      scale = [b, b, b]
    }
    const drift = (p: V3, ax: number, ay: number, f: number, ph: number): V3 => [
      p[0] + ax * Math.sin(TAU * f * t + ph),
      p[1] + ay * Math.sin(TAU * f * 1.3 * t + ph * 2),
      p[2] + ax * 0.6 * Math.sin(TAU * f * 0.7 * t + ph * 3),
    ]

    switch (this.state) {
      case 'idle': {
        satA = drift(HOME_A, 2.5, 3, 0.22, 1.1)
        satB = drift(HOME_B, 3, 2.5, 0.19, 2.6)
        const style = this.character.idleStyle
        if (style === 'hop') {
          // The heavy hop: crouch → leap (stretch) → land (deep squash,
          // eyes squint) → settle. The satellites lag through the
          // springs, so the crumb whips behind the jump.
          const T = 2.9
          const ph = (t % T) / T
          const crouch = ss(0, 0.1, ph) * (1 - ss(0.1, 0.18, ph))
          const air = Math.sin(Math.PI * clamp01((ph - 0.15) / 0.48))
          const land = ss(0.63, 0.66, ph) * (1 - ss(0.69, 0.98, ph))
          bob = -10 * crouch + 38 * air
          const sq = 0.17 * crouch + 0.22 * land - 0.13 * air
          scale = [1 + sq, 1 - 1.35 * sq, 1 + sq]
          narrow = Math.max(narrow, 0.6 * land)
          smile = 0.35 * air
        } else if (style === 'melt') {
          // The melt: hovers sweetly, then slumps into a wide puddle —
          // eyes sliding shut — holds a beat, and springs back up with
          // a wobble and a blink-awake.
          const T = 7.5
          const ph = (t % T) / T
          const melt = ss(0.5, 0.6, ph) * (1 - ss(0.76, 0.88, ph))
          bob = 5 * Math.sin((TAU * t) / TIMING.idleBreath) - 50 * melt
          breathe(TIMING.idleBreath, 0.015)
          scale = [
            scale[0] + 0.6 * melt,
            scale[1] * (1 - 0.55 * melt),
            scale[2] + 0.55 * melt,
          ]
          blink = 1 - 0.94 * ss(0.3, 0.8, melt)
          gooW = 1 + 0.5 * melt
          // Droplets sink and tuck in with the puddle.
          satA = addV(scaleV(satA, 1 - 0.25 * melt), [0, -34 * melt, 0])
          satB = addV(scaleV(satB, 1 - 0.25 * melt), [0, -30 * melt, 0])
        } else if (style === 'conjure') {
          // The magician's pass. The gold mote is DRAWN INTO the body —
          // swallowed through a goo neck, the bond itself as sleight of
          // hand — a beat of empty air, then it's pressed out the OTHER
          // side with a soft pop; eyes follow it in, widen at the
          // reveal, and settle into a pleased squint. Sides alternate
          // each cycle. The orchid mote only levitates and watches.
          const T = 7.4
          const cyc = Math.floor(t / T)
          const ph = (t - cyc * T) / T
          const side = cyc % 2 === 0 ? 1 : -1
          bob = 6 * Math.sin((TAU * t) / 5.6) // slow levitation
          breathe(5.6, 0.012)
          const homeFrom: V3 = [HOME_A[0] * side, HOME_A[1], HOME_A[2]]
          const homeTo: V3 = [-HOME_A[0] * side, HOME_A[1], HOME_A[2]]
          const draw = ss(0.3, 0.42, ph) // pulled to the surface, absorbed
          const cross = ss(0.46, 0.54, ph) // the hidden crossing inside
          const emerge = ss(0.56, 0.68, ph) // pressed out across
          const pop = 1 + 0.4 * Math.sin(Math.PI * ss(0.56, 0.78, ph))
          let pA = lerpV(drift(homeFrom, 2, 2.5, 0.2, 1.1), scaleV(homeFrom, 0.22), draw)
          pA = lerpV(
            pA,
            lerpV(scaleV(homeTo, 0.22), drift(homeTo, 2, 2.5, 0.2, 2.3), emerge),
            cross,
          )
          satA = pA
          satRA = SAT_RA * (1 - ss(0.36, 0.46, ph) + emerge) * pop
          // The body holds the swallowed mote — a just-visible swell.
          const held = ss(0.36, 0.46, ph) * (1 - ss(0.56, 0.68, ph))
          scale = scaleV(scale, 1 + 0.035 * held) as V3
          look = [
            Math.max(-0.5, Math.min(0.5, Math.atan2(satA[0], 200) * 2.2)),
            Math.max(-0.25, Math.min(0.3, Math.atan2(satA[1], 260) * 1.8)),
          ]
          widen = Math.max(widen, 0.6 * ss(0.56, 0.6, ph) * (1 - ss(0.68, 0.78, ph)))
          smile = Math.max(smile, 0.6 * ss(0.62, 0.72, ph) * (1 - ss(0.9, 0.99, ph)))
          satB = drift(HOME_B, 3, 2.5, 0.19, 2.6)
        } else {
          bob = 5 * Math.sin((TAU * t) / TIMING.idleBreath)
          breathe(TIMING.idleBreath, 0.015)
        }
        break
      }
      case 'listening': {
        widen = 0.3
        bob = 3 * Math.sin((TAU * t) / 3.2)
        const s = 1 + 0.035 * amp
        scale = [s, s, s]
        // One satellite loosens into a near, attentive orbit; the other
        // stays attached and swells with the voice.
        satA = orbit(t, R * 1.32, 0.24 * os, 2.2, 0.45)
        satB = drift(HOME_B, 2, 2, 0.3, 0.5)
        satRB = SAT_RB * (1 + 0.22 * amp)
        gooW = 0.75
        orbDist = 0.8
        orbSpeed = 0.45
        orbSize = 1 + 0.25 * amp
        break
      }
      case 'thinking': {
        satA = orbit(t, R * 1.6, 0.3 * os, 0.6, 0.5)
        satB = orbit(t, R * 2.0, -0.2 * os, 3.6, 0.35)
        gooW = 0.5
        narrow = 0.18
        bob = 4 * Math.sin((TAU * t) / 4.6)
        breathe(4.6, 0.012)
        // Eyes track the exploring particle, with a soft clamp.
        const az = Math.atan2(satA[0], 200)
        const el = Math.atan2(satA[1], 260)
        look = [Math.max(-0.5, Math.min(0.5, az * 2.2)), Math.max(-0.25, Math.min(0.3, el * 1.8))]
        orbDist = 1.22
        orbSpeed = 1.9
        break
      }
      case 'working': {
        // 5s loop — coordinated stretch-and-merge, sustained activity.
        const phase = (t % 5) / 5
        const u = 0.5 + 0.5 * Math.sin(TAU * phase)
        const outA = ss(0.3, 0.7, u)
        const outB = ss(0.3, 0.7, 1 - u)
        satA = lerpV(drift(HOME_A, 2, 2, 0.3, 1), orbit(t, R * 1.5, 0.4 * os, 0.6, 0.5), outA)
        satB = lerpV(drift(HOME_B, 2, 2, 0.3, 2), orbit(t, R * 1.45, -0.34 * os, 3.2, 0.5), outB)
        const wob = 0.07 * Math.sin(TAU * phase * 2)
        scale = [1 + wob, 1 - wob, 1 + 0.3 * wob]
        bob = 4 * Math.sin((TAU * t) / 2.6)
        narrow = 0.22
        gooW = 0.85
        orbSpeed = 2.6
        orbDist = 1 + 0.12 * Math.sin(TAU * phase * 2)
        break
      }
      case 'speaking': {
        const s = 1 + 0.05 * amp
        scale = [1 / Math.sqrt(s), s, 1 / Math.sqrt(s)]
        widen = 0.15
        mouth = 0.4 * amp
        bob = 2.5 * Math.sin((TAU * t) / 3) + 2 * amp
        satA = drift(HOME_A, 2, 2, 0.25, 1)
        satB = drift(HOME_B, 2, 6 * amp + 2, 0.5, 0.2)
        orbDist = 1 + 0.14 * amp
        orbSize = 1 + 0.3 * amp
        break
      }
      case 'success': {
        // Anticipation squash → pop → satellites burst and spring home,
        // eyes closing into the smile. Joyful but restrained.
        const squash = ss(0, 0.16, st) * (1 - ss(0.18, 0.34, st))
        const pop = ss(0.18, 0.46, st) * (1 - ss(1.2, 1.9, st))
        scale = [1 + 0.1 * squash - 0.03 * pop, 1 - 0.12 * squash + 0.06 * pop, 1 + 0.04 * squash]
        bob = -6 * squash + 22 * pop
        const burst = ss(0.18, 0.4, st) * (1 - ss(0.52, 1.15, st))
        satA = lerpV(drift(HOME_A, 2, 2, 0.25, 1), scaleV(HOME_A, 2.3), burst)
        satB = lerpV(drift(HOME_B, 2, 2, 0.25, 2), scaleV(HOME_B, 2.3), burst)
        smile = ss(0.3, 0.55, st)
        gooW = 0.9
        orbDist = 1 + 1.1 * burst
        orbSpeed = 1 + 2 * burst
        break
      }
      case 'transition': {
        // Connected → three independent spheres orbiting → merged again.
        const out = easeInOut(ss(0.05, 0.85, st)) * (1 - easeInOut(ss(2.05, 2.9, st)))
        const swing = Math.PI * easeInOut(ss(0.5, 2.5, st))
        const oa: V3 = [
          Math.cos(2.4 + swing) * R * 1.7,
          Math.sin((2.4 + swing) * 0.9) * R * 0.5,
          Math.sin(2.4 + swing) * R * 1.2,
        ]
        const ob: V3 = [
          Math.cos(5.8 - swing * 0.8) * R * 1.55,
          Math.sin((5.8 - swing * 0.8) * 1.1) * R * 0.45,
          Math.sin(5.8 - swing * 0.8) * R * 1.1,
        ]
        satA = lerpV(HOME_A, oa, out)
        satB = lerpV(HOME_B, ob, out)
        breathe(3, 0.015)
        bob = 4 * Math.sin((TAU * t) / 3.4)
        orbDist = 1 + 0.55 * out
        break
      }
      case 'birth': {
        // 11A — the character swells from a dot, satellites bud out,
        // eyes arrive with a first blink, then a happy beat.
        bodyR = lerp(6, R, backOut(ss(0, 0.6, st)))
        const bud = ss(0.75, 1.35, st)
        const over = 1 + 0.3 * Math.sin(Math.PI * ss(0.75, 1.6, st))
        satA = scaleV(HOME_A, lerp(0.25, over, bud))
        satB = scaleV(HOME_B, lerp(0.25, over, bud))
        satRA = SAT_RA * ss(0.7, 1.1, st)
        satRB = SAT_RB * ss(0.78, 1.18, st)
        orbSize = ss(0.95, 1.5, st)
        eyeFade = ss(1.35, 1.65, st)
        blink = st < 1.75 ? 1 : st < 1.95 ? 0.08 : 1
        smile = ss(2.25, 2.5, st) * (1 - ss(3.0, 3.25, st))
        const beat = ss(2.25, 2.4, st) * (1 - ss(2.5, 2.9, st))
        bob = 10 * beat + 3 * Math.sin((TAU * t) / 3.8)
        breathe(3.8, 0.012)
        break
      }
      case 'emerge': {
        // 11D — flat ink logo cluster inflates into the soft 3D
        // character. The 2D layer hands off MID-MOTION: it squeezes to
        // 0.94 as anticipation, the swap lands on that squeezed pose,
        // and the pop fires the same frame — no static beat anywhere.
        const LS = 0.94 // must match the 2D layer's squeeze at handoff
        const p = backOut(ss(0, 0.38, st))
        body = lerpV(scaleV(LOGO_BODY, LS), [0, 0, 0], p)
        bodyR = lerp(LOGO_BODY_R * LS, R, p)
        satA = lerpV(scaleV(addV(LOGO_SAT_A, scaleV(LOGO_BODY, -1)), LS), HOME_A, p)
        satB = lerpV(scaleV(addV(LOGO_SAT_B, scaleV(LOGO_BODY, -1)), LS), HOME_B, p)
        satRA = lerp(LOGO_SAT_R * LS, SAT_RA, p)
        satRB = lerp(LOGO_SAT_R * LS, SAT_RB, p)
        orbSize = ss(0.3, 0.65, st)
        // The growth carries a jelly squash — organic, not a scale tween.
        const jiggle = 0.06 * Math.sin(Math.PI * ss(0.02, 0.45, st))
        scale = [1 + jiggle, 1 - jiggle, 1 + 0.3 * jiggle]
        ink = 1 - ss(0.05, 0.3, st)
        // Tight necks at the start so the swap matches the 2D goo's
        // silhouette, swelling to the full connection as it inflates.
        gooW = lerp(0.42, 1.05, ss(0, 0.38, st))
        eyeFade = ss(0.42, 0.62, st)
        blink = st < 0.68 ? 1 : st < 0.85 ? 0.08 : 1
        smile = ss(0.9, 1.08, st) * (1 - ss(1.3, 1.5, st))
        const beat = ss(0.9, 1.0, st) * (1 - ss(1.1, 1.4, st))
        bob = 9 * beat
        break
      }
      case 'goosplash': {
        // 11E — 6D's splash arc performed by the organic surface. One
        // continuous mass carries every beat: the three-mass cluster
        // births, melts to a single ball, buds the wordmark out and
        // back, runs the loader beat, and dies to the reveal dot.
        const S = SPLASH_T
        const birth = backOut(ss(0, S.birthEnd, st))
        const merge = ss(S.mergeStart, S.mergeEnd, st)
        const split = ss(S.splitStart, S.splitEnd, st)
        const letterIn = ss(S.letterInStart, S.letterInEnd, st)
        const letterOut = ss(S.letterOutStart, S.letterOutEnd, st)
        const gather = ss(S.gatherStart, S.gatherEnd, st)
        const death = ss(S.deathStart, S.deathEnd, st)
        const budOut = split - gather
        const letterOp = letterIn - letterOut
        const breath2 = 1 + 0.015 * Math.sin(t * 3)

        eyeFade = 0
        gooW = 1 - 0.3 * budOut
        // The splash is its own tightly-choreographed mass — no ring.
        orbSize = 0

        // Birth cluster (the mark's grain: big mass up, companions low)
        // melting into the centered ball.
        body = lerpV([-1.4, 33, 0], [0, 0, 0], merge)
        // The core gives its mass to the word and takes it back; the
        // loader adds a quiet wobble; death collapses it to the dot.
        // While the word is fully up the radius dips BELOW zero — an
        // empty surface, so no smin remnant (or aura) lingers between
        // the letters. 6D's core vanishes the same way.
        const coreR =
          lerp(SPL_R0, SPL_CORE, merge) *
          breath2 *
          (1 + 0.14 * Math.sin(death * Math.PI))
        bodyR = lerp((coreR - (coreR + 4) * budOut) * birth, SPL_DOT, death)

        if (st < S.loaderStart) {
          // Companions: born attached low, absorbed on the merge. The
          // radius dips below zero once swallowed so no smin remnant
          // glows at the center while the word is up.
          satA = lerpV([-46, -41, -8], [0, 0, 0], merge)
          satB = lerpV([44, -41, 8], [0, 0, 0], merge)
          satRA = lerp(SPL_SAT0, -3, merge) * birth
          satRB = lerp(SPL_SAT0, -3, merge) * birth
        } else {
          // Loader: 6A's beat — satellites take turns budding out on
          // golden-angle steps, gated off as death approaches.
          const lt = st - S.loaderStart
          const gate = ss(0.1, 0.4, lt) * (1 - ss(0, 0.45, death))
          const A = splashSatellite(lt, 0)
          const B = splashSatellite(lt, 1)
          const outA = A.out * gate
          const outB = B.out * gate
          satA = [
            Math.cos(A.angle) * SPL_REACH * outA,
            Math.sin(A.angle) * SPL_REACH * outA,
            0,
          ]
          satB = [
            Math.cos(B.angle) * SPL_REACH * outB,
            Math.sin(B.angle) * SPL_REACH * outB,
            0,
          ]
          satRA = Math.max((3 + 24 * outA) * gate, 0.5)
          satRB = Math.max((3 + 20 * outB) * gate, 0.5)
        }

        // The wordmark buds: out to the four letter slots and home
        // again — each bud yields to its letter while the glyph is up.
        for (let i = 0; i < 4; i++) {
          buds[i] = [
            (i - 1.5) * S.spacing * budOut,
            0,
            0,
            SPL_BUD_R * budOut * (1 - letterOp),
          ]
        }
        break
      }
    }

    // ── Expression overlay. ──
    const et = this.exprT
    switch (this.expression) {
      case 'happy': {
        smile = Math.max(smile, 1)
        scale = scaleV(scale, 1.02) as V3
        satA = addV(satA, [0, 4 * Math.sin(TAU * 1.2 * t), 0])
        satB = addV(satB, [0, 4 * Math.sin(TAU * 1.2 * t + 2), 0])
        break
      }
      case 'curious': {
        tilt = 0.14
        widen = Math.max(widen, 0.15)
        // One mass leans out to explore; the eyes go with it.
        satA = addV(satA, scaleV(normV(HOME_A), R * 0.4))
        look = look ?? [
          Math.max(-0.5, Math.min(0.5, Math.atan2(satA[0], 220) * 2.4)),
          Math.max(-0.2, Math.min(0.3, Math.atan2(satA[1], 260) * 1.8)),
        ]
        break
      }
      case 'focused': {
        narrow = Math.max(narrow, 0.55)
        satA = scaleV(satA, 0.8)
        satB = scaleV(satB, 0.8)
        gooW *= 1.35
        orbDist *= 0.75
        break
      }
      case 'surprised': {
        widen = et < 1.1 ? 1 : Math.max(widen, 0.35)
        mouth = Math.max(mouth, et < 0.9 ? 0.3 : 0)
        if (et < 0.42) {
          satA = scaleV(normV(satA), R * 1.7)
          satB = scaleV(normV(satB), R * 1.7)
        }
        break
      }
      case 'playful': {
        smile = Math.max(smile, 0.55)
        satA = orbit(t, R * 1.3, 0.9 * os, 1.2, 0.6)
        const stretch = Math.max(0, Math.sin((TAU * t) / 1.8))
        satB = scaleV(normV(satB), R * (0.9 + 0.75 * stretch * stretch))
        gooW = Math.max(gooW, 0.9)
        break
      }
      case 'calm': {
        blink = 0.06
        smile = Math.max(smile, 0.25)
        satA = scaleV(satA, 0.88)
        satB = scaleV(satB, 0.88)
        gooW *= 1.25
        break
      }
    }

    // ── Shape mode override (dynamic = state-driven, no override). ──
    if (this.state !== 'birth' && this.state !== 'emerge' && this.state !== 'goosplash') {
      if (this.shapeMode === 'connected') {
        satA = drift(HOME_A, 2.5, 3, 0.22, 1.1)
        satB = drift(HOME_B, 3, 2.5, 0.19, 2.6)
        gooW = Math.max(gooW, 1)
        orbDist = Math.min(orbDist, 0.68)
      } else if (this.shapeMode === 'separated') {
        satA = orbit(t, R * 1.55, 0.3 * os, 1.0, 0.5)
        satB = orbit(t, R * 1.85, -0.22 * os, 4.2, 0.4)
        gooW = Math.min(gooW, 0.35)
        orbDist = Math.max(orbDist, 1.4)
      }
    }

    const goo = Math.max(6, (10 + 28 * this.params.connection) * gooW)

    // Resting proportions — the character's silhouette, multiplied into
    // whatever squash/stretch the state computed. Blended OFF where the
    // geometry must match external art: the 2D logo at the emerge
    // handoff, and the splash's own choreographed mass.
    let bsAmt = 1
    if (this.state === 'emerge') bsAmt = ss(0, 0.38, st)
    else if (this.state === 'goosplash') bsAmt = 0
    const bs = lerpV([1, 1, 1], this.character.bodyScale, bsAmt)
    scale = [scale[0] * bs[0], scale[1] * bs[1], scale[2] * bs[2]]
    // The flame crest is silhouette too — gated with bodyScale.
    const crest = (this.character.crest ?? 0) * bsAmt

    return {
      body,
      bodyR,
      bob,
      scale,
      satA,
      satB,
      satRA,
      satRB,
      goo,
      blink,
      smile,
      widen,
      narrow,
      look,
      mouth,
      eyeFade,
      tilt,
      ink,
      crest,
      buds,
      orbDist,
      orbSize,
      orbSpeed,
    }
  }

  /** Electron-ring positions for this frame (empty slots r = 0). */
  private computeOrbs(
    body: V3,
    bob: number,
  ): [number, number, number, number][] {
    const cfg = this.character.orbiters
    const orbs: [number, number, number, number][] = []
    for (let i = 0; i < 6; i++) {
      if (!cfg || i >= cfg.count || this.orbSizeCur <= 0.02) {
        orbs.push([0, 0, 0, 0])
        continue
      }
      const a = this.orbPhase * TAU + (TAU * i) / cfg.count
      // The ring plane sways a little so it reads 3D, not mechanical.
      const tilt = cfg.tilt + 0.22 * Math.sin(this.t * 0.5 + i * 0.7)
      const rr =
        this.character.bodyR *
        cfg.dist *
        this.orbDistCur *
        (1 + 0.06 * Math.sin(this.t * 1.7 + i * 2.1))
      orbs.push([
        body[0] + Math.cos(a) * rr,
        body[1] + bob * 0.6 + Math.sin(a) * Math.sin(tilt) * rr,
        body[2] + Math.sin(a) * Math.cos(tilt) * rr,
        cfg.r * this.orbSizeCur * (1 + 0.12 * Math.sin(i * 5.3)),
      ])
    }
    return orbs
  }
}

// ── Tiny vector helpers. ──
function lerpV(a: V3, b: V3, p: number): V3 {
  return [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)]
}
function addV(a: V3, b: V3): V3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
function scaleV(a: V3, s: number): V3 {
  return [a[0] * s, a[1] * s, a[2] * s]
}
function normV(a: V3): V3 {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
