/**
 * Atom Check — the celebration as a CHARACTER. Atom (the three-mass
 * assistant: an ivory primary sphere with a peach and a periwinkle
 * satellite) comes in from off-screen left CHOMPING its way down a
 * trail of food dots — a real bite: the mouth cavity yawns open in
 * anticipation, the dot is drawn in, the jaw snaps shut with a little
 * gulp-squash. Its satellites trail behind on gooey metaball necks.
 * At center it settles, turns the rest of the way to face the user —
 * big vertical oval eyes, a blink, a happy closed-eye smile — then the
 * success beat: the satellites BURST outward as the body flows into a
 * soft-3D CHECKMARK, then spring back and perch beside it. The final
 * rest is still the three-mass character — the check with its two
 * companions, floating over a soft warm halo. No ring, no disc: Atom's
 * own world.
 *
 * The character is a true implicit surface — a raymarched SDF with
 * smooth unions (no cylinder connectors, no overlapping meshes), so
 * necks stretch, separate, and re-merge organically, dots goop into
 * the mouth, and the morph is a continuous surface deformation (SDF
 * mix) rather than a crossfade.
 */
import { Canvas, useFrame } from '@react-three/fiber'
import { motion, useReducedMotion } from 'framer-motion'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Badge, clamp01, CX, CY, HeroStage, sceneNow } from './restaurantBits'

export const ATOM_T = {
  surfaceDelay: 0.65,
  /** Atom starts moving in from off-screen left. */
  enter: 0.9,
  /** Reaches the stage center. */
  arrive: 2.55,
  /** Turns the rest of the way to face the user. */
  turn: 2.75,
  turned: 3.3,
  /** The happy beat — blink, closed-eye smile. */
  smile: 3.45,
  /** Success: satellites burst out, the body flows into the check. */
  morph: 3.78,
  morphDur: 0.75,
  /** The soft halo breathes in behind the resolved check. */
  halo: 4.2,
  textIn: 5.0,
} as const

/** Atom's palette — ivory body, peach + periwinkle satellites. */
export const ATOM_GLOW = ['#f3e4cf', '#f0b094', '#aab4f0']

/** The act canvas — wide so Atom can start past the device's edge,
    centered on the badge's home. */
const ACT_W = 640
const ACT_H = 260

/** Where the chomp starts (world px, canvas center = badge center). */
const X0 = -270
/** Primary body radius; satellites ~28% per the character spec. */
const BODY_R = 46

/** The food dots along the entry path. */
const DOT_X = [-172, -118, -64]

/** How far Atom faces toward its travel direction while gliding —
    a GLANCE, not a profile: the eyes stay with the user. */
const TRAVEL_YAW = 0.55

/** Where the satellites perch once the check has formed (world px). */
const PERCH_A: [number, number, number] = [-56, 34, -8]
const PERCH_B: [number, number, number] = [50, -22, 6]
const BURST_A: [number, number, number] = [-92, 62, -16]
const BURST_B: [number, number, number] = [86, -50, 10]

// ── Easing / timeline math (CPU side — everything ships as uniforms) ──

const ss = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3)
const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
/** Slight overshoot — turns and settles swing a touch past home. */
const easeOutBack = (p: number) => {
  const c = 1.25
  return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2)
}
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const lerp3 = (
  a: [number, number, number],
  b: [number, number, number],
  p: number,
): [number, number, number] => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)]

/** The travel: a steady glide, decelerating into center, with a small
    damped wobble on arrival. */
function bodyX(t: number) {
  const T = ATOM_T
  if (t <= T.enter) return X0
  const p = clamp01((t - T.enter) / (T.arrive - T.enter))
  const pivot = 0.76
  let x: number
  if (p < pivot) x = lerp(X0, -58, p / pivot)
  else x = lerp(-58, 0, easeOutCubic((p - pivot) / (1 - pivot)))
  if (t > T.arrive) {
    const d = t - T.arrive
    x += 5 * Math.exp(-6 * d) * Math.sin(13 * d)
  }
  return x
}

/** One blink: a quick triangle close/open around `at`. */
function blinkAmt(t: number) {
  let open = 1
  // Between the last bite and the turn, then again once facing the
  // user — never mid-chomp.
  for (const at of [2.27, 3.32]) {
    const u = Math.abs(t - at) / 0.09
    if (u < 1) open = Math.min(open, Math.max(0.07, u))
  }
  return open
}

type AtomState = {
  body: [number, number, number, number]
  yaw: number
  mouth: number
  stretch: [number, number]
  satA: [number, number, number, number]
  satB: [number, number, number, number]
  goo: number
  morph: number
  scale: number
  blink: number
  smile: number
  eyeFade: number
  dots: [number, number, number, number][]
}

function evalAtom(t: number): AtomState {
  const T = ATOM_T

  // The glide and the breath.
  const bx = bodyX(t)
  const travelEnv = ss(T.enter, T.enter + 0.3, t) * (1 - ss(T.arrive, T.arrive + 0.5, t))
  const front = bx + 28

  // THE CHOMP — classic bite timing, one per dot. The jaw OPENS slow
  // and wide on approach (anticipation), the dot slips in, then the
  // jaw SNAPS shut fast — with the body hopping up on the open and
  // squashing down on the snap. Between dots the mouth fully closes,
  // so each bite reads as its own beat.
  let jaw = 0
  let snap = 0
  let hop = 0
  let gulp = 0
  for (const dx of DOT_X) {
    const s = front - dx // how far the mouth front is past this dot
    const open = ss(-38, -14, s) // slow anticipation open
    const shut = 1 - ss(2, 12, s) // FAST snap shut
    jaw = Math.max(jaw, open * shut)
    snap += Math.exp(-(((s - 9) / 8) ** 2)) // the impact of the bite
    hop += 4.5 * Math.exp(-(((s + 20) / 14) ** 2)) // rise with the open
    hop -= 3 * Math.exp(-(((s - 9) / 8) ** 2)) // dip on the snap
    gulp += 0.05 * Math.exp(-(((s - 28) / 14) ** 2)) // the swallow swell
  }
  const chompEnv = 1 - ss(T.arrive, T.arrive + 0.25, t)
  const mouth = 0.5 * Math.min(1, jaw) * chompEnv
  snap = Math.min(1, snap) * chompEnv
  const stretch: [number, number] = [1 + 0.06 * snap, 1 - 0.11 * snap]
  const breath = 1 + 0.012 * Math.sin((2 * Math.PI * t) / 3.9)
  const r = BODY_R * breath * (1 + gulp)
  const by =
    1.5 * Math.sin(2 * Math.PI * 1.6 * t) * travelEnv + hop * chompEnv * travelEnv

  // The dots: bobbing in place until the open mouth reaches them,
  // then drawn INTO the jaw — gone before it snaps shut (the shader's
  // smooth union goops them in).
  const mouthTarget: [number, number, number] = [bx + 15, by - 18, 24]
  const dots: [number, number, number, number][] = DOT_X.map((dx, i) => {
    const eat = ss(dx - 16, dx + 2, front)
    const restY = 1.5 * Math.sin(2 * Math.PI * 0.8 * t + i * 2.1)
    return [
      lerp(dx, mouthTarget[0], eat),
      lerp(restY, mouthTarget[1], eat),
      lerp(0, mouthTarget[2], eat),
      1 - eat,
    ]
  })

  // The turn: glancing ahead → facing the user.
  const turnP = ss(T.turn, T.turned, t)
  const yaw = TRAVEL_YAW * (1 - easeOutBack(turnP))

  // The face.
  const blink = blinkAmt(t)
  const smile = ss(T.smile, T.smile + 0.22, t)
  const eyeFade = 1 - ss(T.morph + 0.12, T.morph + 0.4, t)

  // The morph, and the success pulse once the check lands.
  const morph = easeInOutCubic(clamp01((t - T.morph) / T.morphDur))
  const morphEnd = T.morph + T.morphDur
  let scale = 1
  if (t > morphEnd) {
    const d = t - morphEnd
    scale = 1 - 0.06 * Math.exp(-4.5 * d) * Math.sin(10 * d)
  }

  // After the check lands, the whole character floats gently.
  const rest = ss(morphEnd, morphEnd + 0.6, t)
  const floatY = 2 * Math.sin(2 * Math.PI * 0.3 * t) * rest

  // Satellites: trailing on goo necks → tucked against the body on
  // the turn → the SUCCESS burst: flung outward as the body becomes
  // the check, springing back to PERCH beside it. The character's
  // three masses stay on stage to the end.
  const burstOut = ss(0, 0.4, morph)
  const springHome = easeOutBack(ss(0.4, 1, morph))
  const sat = (
    lag: number,
    trail: [number, number, number],
    wobPhase: number,
    tuck: [number, number, number],
    out: [number, number, number],
    perch: [number, number, number],
    r0: number,
  ): [number, number, number, number] => {
    const lx = bodyX(t - lag)
    const wob = 5 * Math.sin(2 * Math.PI * 1.3 * t + wobPhase) * travelEnv
    const travelPos: [number, number, number] = [lx + trail[0], trail[1] + wob, trail[2]]
    const tuckPos: [number, number, number] = [bx + tuck[0], by + tuck[1], tuck[2]]
    const perchBob: [number, number, number] = [
      perch[0],
      perch[1] + 3 * Math.sin(2 * Math.PI * 0.35 * t + wobPhase) * rest,
      perch[2],
    ]
    const settled = lerp3(out, perchBob, springHome)
    const p = lerp3(lerp3(travelPos, tuckPos, turnP), settled, burstOut)
    return [p[0], p[1], p[2], r0]
  }
  // Close enough that the goo necks stay VISIBLE — the three masses
  // read as one connected character rolling in, not a ball with
  // distant followers.
  const satA = sat(0.06, [-42, 30, -12], 1.2, [-26, 38, -18], BURST_A, PERCH_A, 13.5)
  const satB = sat(0.1, [-50, -24, 8], 2.6, [30, -30, -12], BURST_B, PERCH_B, 12)

  // Goo: loose on the road (stretchy necks), tighter once the check
  // needs crisp edges.
  const goo = lerp(17, 11, morph)

  return {
    body: [bx, by + floatY, 0, r],
    yaw,
    mouth,
    stretch,
    satA,
    satB,
    goo,
    morph,
    scale,
    blink,
    smile,
    eyeFade,
    dots,
  }
}

// ── The shader: raymarched smooth-union SDF, soft studio light ────────

const VERT = /* glsl */ `
varying vec2 vPos;
void main() {
  vPos = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const FRAG = /* glsl */ `
precision highp float;

uniform vec4  uBody;       // xyz center (px), w radius
uniform float uYaw;        // face direction: 0 = camera, + = toward +x
uniform float uMouth;      // jaw half-angle (rad), 0 shut … ~0.58 agape
uniform vec2  uStretch;    // chomp squash (x widen, y flatten)
uniform vec4  uSatA;
uniform vec4  uSatB;
uniform float uGoo;        // smooth-union radius (px)
uniform float uMorph;      // blob → check
uniform float uScale;      // success pulse
uniform float uBlink;      // 1 open … 0.07 closed
uniform float uSmile;      // oval eyes → happy arcs
uniform float uEyeFade;
uniform vec4  uDots[3];    // xyz + life

varying vec2 vPos;

// 2E's check, scaled up a touch — it stands alone now (y-up px).
const vec3 CHK_A = vec3(-32.0, -2.5, 0.0);
const vec3 CHK_B = vec3(-9.0, -25.5, 0.0);
const vec3 CHK_C = vec3(32.0, 23.0, 0.0);
const float CHK_R = 9.5;

/** The jaw's axis: low on the face, toward where it's going — and its
    opening direction (perpendicular, up-forward), both in the local
    face frame. The jaw splits vertically around this axis. */
const vec3 JAW_Z = vec3(0.0, -0.56, 0.829);
const vec3 JAW_Y = vec3(0.0, 0.829, 0.56);
/** The jaw's hinge sits forward of center — the bite is a mouth, not
    a split through the whole head. */
const float JAW_APEX = 8.0;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float smax(float a, float b, float k) { return -smin(-a, -b, k); }

vec3 rotY(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/** The jaw wedge: signed "distance" to the open mouth's region —
    negative inside the opening. Evaluated in body-local space. */
float jawWedge(vec3 q) {
  // Into the mouth frame: z along the jaw axis, y the opening.
  vec3 ql = rotY(q, -uYaw);
  vec3 qm = vec3(ql.x, dot(ql, JAW_Y), dot(ql, JAW_Z) - JAW_APEX);
  float st = sin(uMouth), ct = cos(uMouth);
  float w = max(ct * qm.y - st * qm.z, -ct * qm.y - st * qm.z);
  // Bound it SIDEWAYS too — a beak-like pyramidal bite, not a slab
  // slicing the whole head (cos/sin of ~0.65 rad).
  w = max(w, 0.796 * abs(qm.x) - 0.605 * qm.z);
  // And only forward of the hinge — the wedge mustn't wrap the head.
  return max(w, -qm.z);
}

/** The main mass: squashy blob (with the jaw carved out when biting)
    morphing into the check. */
float sdMain(vec3 q) {
  // Chomp squash — approximate ellipsoid distance.
  vec3 qs = q / vec3(uStretch.x, uStretch.y, 1.0);
  float dBody = (length(qs) - uBody.w) * min(uStretch.y, 1.0);
  // The bite: the jaw wedge subtracted, blended off when shut so a
  // closed mouth leaves no seam.
  float dCut = smax(dBody, -jawWedge(q), 5.5);
  dBody = mix(dBody, dCut, smoothstep(0.015, 0.05, uMouth));
  float dChk = smin(
    sdCapsule(q, CHK_A, CHK_B, CHK_R),
    sdCapsule(q, CHK_B, CHK_C, CHK_R),
    7.5
  );
  return mix(dBody, dChk, uMorph);
}

float sdChar(vec3 p) {
  vec3 q = (p - uBody.xyz) / uScale;
  float d = sdMain(q);
  vec3 sa = (uSatA.xyz - uBody.xyz) / uScale;
  vec3 sb = (uSatB.xyz - uBody.xyz) / uScale;
  d = smin(d, length(q - sa) - uSatA.w, uGoo);
  d = smin(d, length(q - sb) - uSatB.w, uGoo);
  return d * uScale;
}

float sdDots(vec3 p) {
  float d = 1e5;
  for (int i = 0; i < 3; i++) {
    if (uDots[i].w > 0.01) {
      d = min(d, length(p - uDots[i].xyz) - 6.5 * uDots[i].w);
    }
  }
  return d;
}

/** Dots goo INTO the mouth as they're swallowed — a tight smooth
    union so each one merges like a droplet. */
float map(vec3 p) {
  return smin(sdChar(p), sdDots(p), 8.0);
}

vec3 calcNormal(vec3 p) {
  const float e = 0.8;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) +
    k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e)
  );
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0, sca = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 3.5 * float(i);
    occ += (h - map(p + n * h)) * sca;
    sca *= 0.6;
  }
  return clamp(1.0 - occ * 0.035, 0.0, 1.0);
}

/** Albedo with smooth-union color blending — the satellites' tints
    flow through the goo necks. */
vec3 charAlbedo(vec3 p) {
  vec3 q = (p - uBody.xyz) / uScale;
  vec3 ivory = vec3(0.972, 0.952, 0.912);
  vec3 peach = vec3(0.965, 0.70, 0.545);
  vec3 peri  = vec3(0.63, 0.675, 0.95);
  float dMain = sdMain(q);
  vec3 sa = (uSatA.xyz - uBody.xyz) / uScale;
  vec3 sb = (uSatB.xyz - uBody.xyz) / uScale;
  float dA = length(q - sa) - uSatA.w;
  float h1 = clamp(0.5 + 0.5 * (dA - dMain) / uGoo, 0.0, 1.0);
  float d1 = mix(dA, dMain, h1) - uGoo * h1 * (1.0 - h1);
  vec3 col = mix(peach, ivory, h1);
  float dB = length(q - sb) - uSatB.w;
  float h2 = clamp(0.5 + 0.5 * (dB - d1) / uGoo, 0.0, 1.0);
  col = mix(peri, col, h2);
  return col;
}

/** One eye in (azimuth, elevation) face coordinates: a TALL dark oval
    (the reference's minimal face) that blinks, or a happy closed arc
    when smiling. */
float eye(float az, float el, float azc) {
  vec2 u = vec2((az - azc) / 0.095, (el - 0.12) / (0.26 * uBlink + 0.012));
  float oval = 1.0 - smoothstep(0.7, 1.0, dot(u, u));
  vec2 u2 = vec2((az - azc) / 0.125, (el - 0.02) / 0.24);
  float cut = 1.0 - smoothstep(0.6, 1.0, dot(u2, u2));
  float arc = clamp(oval - cut, 0.0, 1.0);
  return mix(oval, arc, uSmile);
}

float eyesMask(vec3 p) {
  if (uEyeFade <= 0.002) return 0.0;
  vec3 dir = normalize(rotY(p - uBody.xyz, -uYaw));
  if (dir.z < 0.05) return 0.0;
  float az = atan(dir.x, dir.z);
  float el = asin(clamp(dir.y, -1.0, 1.0));
  float m = eye(az, el, -0.27) + eye(az, el, 0.27);
  return clamp(m, 0.0, 1.0) * uEyeFade * (1.0 - smoothstep(0.25, 0.6, uMorph));
}

void main() {
  vec3 ro = vec3(0.0, 0.0, 560.0);
  vec3 rd = normalize(vec3(vPos, -560.0));

  float t = 380.0;
  float minD = 1e5;
  float tAtMin = t;
  bool hit = false;
  for (int i = 0; i < 90; i++) {
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < minD) { minD = d; tAtMin = t; }
    if (d < 0.3) { hit = true; break; }
    t += d * 0.9;
    if (t > 780.0) break;
  }

  float alpha = hit ? 1.0 : 1.0 - smoothstep(0.0, 1.5, minD);
  // The aura: the character's light bleeding past its silhouette into
  // the dark room — the render's own soft bloom.
  float aura = exp(-max(minD, 0.0) / 9.0);
  if (alpha <= 0.004 && aura <= 0.02) discard;

  vec3 p = ro + rd * (hit ? t : tAtMin);
  vec3 n = calcNormal(p);
  float ao = calcAO(p, n);

  bool isDot = sdDots(p) < sdChar(p);
  vec3 tint = isDot ? vec3(0.98, 0.72, 0.45) : charAlbedo(p);

  // DARK-MODE ATOM (the reference's dark variation): a deep
  // translucent mass whose form is carried by light glowing THROUGH
  // its edges — warm amber from the key side, lavender from the
  // counter — with a glassy pinpoint highlight.
  vec3 ldir = normalize(vec3(-0.35, 0.52, 0.75));
  float ndl = clamp(dot(n, ldir) * 0.5 + 0.5, 0.0, 1.0);
  float fres = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 2.0);
  vec3 hv = normalize(ldir - rd);
  float spec = pow(clamp(dot(n, hv), 0.0, 1.0), 64.0);
  float dirWarm = 0.45 + 0.55 * clamp(dot(n, normalize(vec3(-0.45, 0.5, 0.35))), 0.0, 1.0);
  float dirCool = 0.35 + 0.65 * clamp(dot(n, normalize(vec3(0.6, -0.3, 0.3))), 0.0, 1.0);

  vec3 col = tint * (0.20 + 0.30 * ndl) * ao;                      // frosted core
  col += tint * vec3(0.60, 0.60, 0.95) * 0.10;                     // lavender ambient
  col += tint * pow(fres, 1.7) * 0.80;                             // tinted edge glow
  col += vec3(1.0, 0.62, 0.36) * pow(fres, 2.6) * dirWarm * 0.85;  // amber rim
  col += vec3(0.56, 0.56, 0.98) * pow(fres, 3.0) * dirCool * 0.55; // lavender rim
  col += vec3(1.0, 0.9, 0.8) * spec * 0.30;                        // glassy key
  // The check glows brighter as it forms — the confirmation lit up.
  col *= 1.0 + uMorph * 0.75;
  if (isDot) col *= 1.5;                                           // morsels glow

  // The face: eye interiors nearly black, their RIMS glowing warm —
  // the dark variation's luminous outline eyes.
  if (!isDot) {
    float m = eyesMask(p);
    col = mix(col, vec3(0.03, 0.025, 0.04), smoothstep(0.25, 0.75, m));
    float edge = m * (1.0 - m) * 4.0;
    col += vec3(1.0, 0.70, 0.42) * edge * 0.28;
  }

  // The open mouth is flat DARK negative space — applied after the
  // lighting so the cut's planar walls never read as lit facets.
  if (uMouth > 0.03 && !isDot) {
    vec3 qm = (p - uBody.xyz) / uScale;
    float inside = 1.0 - smoothstep(-0.5, 5.0, jawWedge(qm));
    col = mix(col, vec3(0.035, 0.028, 0.038), inside * 0.96);
  }

  col = pow(col, vec3(0.95));

  // Composite the surface over its aura.
  vec3 glowC = vec3(1.0, 0.62, 0.38) * 0.42 + vec3(0.56, 0.56, 0.98) * 0.15;
  float glowA = aura * 0.26;
  float outA = alpha + glowA * (1.0 - alpha);
  vec3 outC = (col * alpha + glowC * glowA * (1.0 - alpha)) / max(outA, 1e-4);
  gl_FragColor = vec4(outC, outA);
}
`

function AtomSurface({ t0 }: { t0: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uBody: { value: new THREE.Vector4(X0, 0, 0, BODY_R) },
          uYaw: { value: TRAVEL_YAW },
          uMouth: { value: 0 },
          uStretch: { value: new THREE.Vector2(1, 1) },
          uSatA: { value: new THREE.Vector4(X0 - 46, 30, -12, 13.5) },
          uSatB: { value: new THREE.Vector4(X0 - 56, -22, 8, 12) },
          uGoo: { value: 17 },
          uMorph: { value: 0 },
          uScale: { value: 1 },
          uBlink: { value: 1 },
          uSmile: { value: 0 },
          uEyeFade: { value: 1 },
          uDots: {
            value: DOT_X.map((x) => new THREE.Vector4(x, 0, 0, 1)),
          },
        },
      }),
    [],
  )
  const ref = useRef(material)

  useFrame(() => {
    const s = evalAtom(sceneNow(t0))
    const u = ref.current.uniforms
    ;(u.uBody.value as THREE.Vector4).set(...s.body)
    u.uYaw.value = s.yaw
    u.uMouth.value = s.mouth
    ;(u.uStretch.value as THREE.Vector2).set(...s.stretch)
    ;(u.uSatA.value as THREE.Vector4).set(...s.satA)
    ;(u.uSatB.value as THREE.Vector4).set(...s.satB)
    u.uGoo.value = s.goo
    u.uMorph.value = s.morph
    u.uScale.value = s.scale
    u.uBlink.value = s.blink
    u.uSmile.value = s.smile
    u.uEyeFade.value = s.eyeFade
    const dots = u.uDots.value as THREE.Vector4[]
    s.dots.forEach((d, i) => dots[i].set(...d))
  })

  return (
    <mesh>
      <planeGeometry args={[ACT_W, ACT_H]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

export function AtomCheck() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const T = ATOM_T

  if (reduced) {
    return (
      <HeroStage
        badge={
          <Badge
            t0={t0}
            reduced
            colors={ATOM_GLOW}
            ring={{ mode: 'fade', at: 0 }}
            glowAt={0}
            discAt={0}
            checkAt={0}
          />
        }
      />
    )
  }

  // No badge chrome for this act — the resolved Atom-check and its two
  // perched satellites ARE the resting badge, floating over a soft
  // warm halo in the character's own palette.
  return (
    <HeroStage badge={null}>
      {/* The halo: a quiet pool of Atom's light behind the check. */}
      <motion.div
        className="pointer-events-none absolute"
        style={{
          left: CX - 130,
          top: CY - 130,
          width: 260,
          height: 260,
          background: [
            'radial-gradient(circle at 42% 40%, rgba(243,214,180,0.20) 0%, transparent 60%)',
            'radial-gradient(circle at 62% 58%, rgba(170,180,240,0.14) 0%, transparent 62%)',
            'radial-gradient(circle at 50% 50%, rgba(240,176,148,0.10) 0%, transparent 70%)',
          ].join(', '),
          filter: 'blur(18px)',
        }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
          opacity: 1,
          scale: 1,
          transition: { delay: T.halo, duration: 0.9, ease: 'easeOut' },
        }}
      />

      {/* The character — a raymarched implicit surface on a wide
          canvas so the chomp starts past the device's edge. */}
      <div
        className="pointer-events-none absolute"
        style={{
          left: CX - ACT_W / 2,
          top: CY - ACT_H / 2,
          width: ACT_W,
          height: ACT_H,
        }}
      >
        <Canvas
          orthographic
          camera={{ position: [0, 0, 10], zoom: 1, near: 0.1, far: 100 }}
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        >
          <AtomSurface t0={t0} />
        </Canvas>
      </div>
    </HeroStage>
  )
}
