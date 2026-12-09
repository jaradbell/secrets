/**
 * AtomCloakCanvas — an ACTUAL character, built from the reference
 * boards rather than the molecule: Presto, a small hooded spirit
 * whose body IS the cloak.
 *
 * Purpose-built raymarched SDF (no satellites, no bond, no motes):
 * a plump head flowing into a velvet cloak-skirt whose hem waves
 * continuously, a soft hood-tip flopping to one side, two stub arms,
 * and a pale moonlit face glowing inside the dark hood — big dark
 * glossy eyes, blink/smile/gaze driven by the same AtomRig face
 * channels every character shares. The magician lives in the ACTS,
 * computed from the rig's state: an idle cycle that occasionally
 * flares the cloak in a flourish and takes a little bow (arms
 * sweeping back, eyes closing), a bow after every success, a calm
 * attentive lean while listening, a livelier hem while speaking.
 *
 * Light theme: velvet indigo on the warm studio. Dark theme: the
 * cloak goes smoky with tinted rim light and the face glows — lit
 * from within the hood.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { AtomRig } from './atomRig'

const VERT = /* glsl */ `
varying vec2 vPos;
void main() {
  vPos = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const FRAG = /* glsl */ `
precision highp float;

uniform vec3  uBody;     // center (px) — includes the rig's bob
uniform float uBodyR;
uniform vec3  uScale;    // breathing
uniform float uTime;
uniform float uBlink;
uniform float uSmile;
uniform float uWiden;
uniform float uNarrow;
uniform vec2  uLook;
uniform float uMouth;
uniform float uEyeFade;
uniform float uTilt;
uniform float uInk;
uniform float uDark;
uniform float uLum;
uniform vec3  uColCloak;  // the velvet
uniform vec3  uColGlow;   // bioluminescent underglow at the hem
uniform vec3  uColAccent; // aurora rim / pile-sparkle tint
uniform vec3  uColEye;    // the glowing face marks
uniform float uFuzz;
uniform float uGloss;
uniform float uGlossPow;
uniform float uEyeW;
uniform float uEyeH;
uniform float uEyeSep;
uniform float uEyeY;
uniform float uFlare;    // cloak flourish 0..1
uniform float uBow;      // the bow 0..1
uniform float uHemAmp;   // hem liveliness
uniform float uCamYaw;
uniform float uCamPitch;
uniform float uZoom;

varying vec2 vPos;

const float CAM_D = 560.0;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
vec3 rotY(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
}
vec3 rotX(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z);
}
vec3 rotZ(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z);
}

/** Body-local frame: centered, bowed (the whole form pitches
    forward), and breathing. */
vec3 toLocal(vec3 p) {
  vec3 q = p - uBody;
  q = rotX(q, -uBow * 0.5);
  return q / uScale;
}

float sdHead(vec3 q) {
  return length(q - vec3(0.0, uBodyR * 0.18, 0.0)) - uBodyR * 0.8;
}

/** The cloak-skirt: a flaring profile from the shoulders to a wavy
    hem. The hem scallops laterally AND vertically — always alive. */
float sdCloak(vec3 q) {
  float R = uBodyR;
  float ang = atan(q.x, q.z);
  float yTop = R * 0.25;
  float yHem = -R * 1.28;
  float t = clamp((yTop - q.y) / (yTop - yHem), 0.0, 1.25);
  float wave = sin(ang * 5.0 + uTime * 1.5) + 0.5 * sin(ang * 8.0 - uTime * 2.2);
  float prof = mix(R * 0.56, R * (1.02 + 0.4 * uFlare), pow(t, 1.35));
  prof += R * 0.055 * wave * uHemAmp * smoothstep(0.55, 1.0, t);
  float d = length(q.xz) - prof;
  float hemY = yHem - R * 0.07 * wave * uHemAmp;
  d = max(d, hemY - q.y);
  d = max(d, q.y - yTop); // cap — the skirt ends at the shoulders
  return d * 0.8;
}

/** The hood's PEAK: a drape swept BACKWARD off the crown, drooping
    behind the head — the wizard-hood silhouette, never a point
    sticking up. It settles lower during the bow, with a lazy sway. */
float sdHoodPeak(vec3 q) {
  float R = uBodyR;
  float droop = 1.0 + 0.5 * uBow;
  vec3 c = vec3(0.0, R * 0.62, -0.08 * R);
  float d = 1e5;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    c += vec3(
      -R * 0.05 * fi + R * 0.02 * sin(uTime * 1.1 + fi),
      R * (0.14 - 0.085 * fi * droop),
      -R * (0.16 + 0.03 * fi)
    );
    d = smin(d, length(q - c) - R * (0.32 - 0.06 * fi), R * 0.22);
  }
  return d;
}

/** The hood's BRIM: a soft fabric ridge ringing the face opening —
    the thing that makes a hood read as a hood from the front. */
float sdBrim(vec3 q) {
  float R = uBodyR;
  vec3 hc = vec3(0.0, R * 0.18, 0.0);
  vec3 fdir = normalize(vec3(0.0, 0.08, 1.0));
  float rs = R * 0.82;
  float a0 = 0.8; // the opening's angular radius
  vec3 c = hc + fdir * rs * cos(a0);
  vec3 v = q - c;
  float h = dot(v, fdir);
  float lp = length(v - fdir * h);
  vec2 d2 = vec2(lp - rs * sin(a0), h);
  return length(d2) - R * 0.085;
}

/** How deep inside the hood's opening a direction is (0..1) — the
    cowl's shadow, where the face-light floats. */
float hoodShadow(vec3 q) {
  float R = uBodyR;
  vec3 dirq = normalize(q - vec3(0.0, R * 0.18, 0.0));
  vec3 fdir = normalize(vec3(0.0, 0.08, 1.0));
  float ang = acos(clamp(dot(dirq, fdir), -1.0, 1.0));
  return 1.0 - smoothstep(0.5, 0.78, ang);
}

/** Stub arms — swept back and lifted by the bow (the flourish). */
float sdArms(vec3 q) {
  float R = uBodyR;
  vec3 a = vec3(R * 0.84, -R * 0.05 + R * 0.18 * uBow, R * 0.16 - R * 0.5 * uBow);
  float d1 = length(q - a) - R * 0.19;
  float d2 = length(q - vec3(-a.x, a.y, a.z)) - R * 0.19;
  return min(d1, d2);
}

float map(vec3 p) {
  vec3 q = toLocal(p);
  float R = uBodyR;
  float d = sdHead(q);
  d = smin(d, sdCloak(q), R * 0.3);
  d = smin(d, sdHoodPeak(q), R * 0.2);
  d = smin(d, sdBrim(q), R * 0.11);
  d = smin(d, sdArms(q), R * 0.16);
  return d * 0.8 * min(uScale.x, min(uScale.y, uScale.z));
}

vec3 calcNormal(vec3 p) {
  const float e = 0.7;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) +
    k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e)
  );
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0, sca = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 4.0 * float(i);
    occ += (h - map(p + n * h)) * sca;
    sca *= 0.6;
  }
  return clamp(1.0 - occ * 0.03, 0.0, 1.0);
}

vec3 albedo(vec3 q) {
  float R = uBodyR;
  // One velvet, whole — the face is light, not paint, and it floats
  // in the cowl's RECESSED SHADOW: the hood read.
  vec3 col = uColCloak;
  col *= 1.0 - 0.14 * smoothstep(-R * 0.2, -R * 1.1, q.y);
  col *= 1.0 - 0.55 * hoodShadow(q);
  return col;
}

/** One eye in face coordinates — the goo renderer's grammar. */
float eyeShape(vec2 fc, float azc, float blink) {
  float w = 0.085 * uEyeW * (1.0 + 0.4 * uWiden) * (1.0 - 0.18 * uNarrow);
  float hgt = (0.015 + 0.25 * blink * (1.0 + 0.5 * uWiden) * (1.0 - 0.45 * uNarrow)) * uEyeH;
  float cy = 0.10 + uEyeY;
  vec2 u = vec2((fc.x - azc) / w, (fc.y - cy) / hgt);
  float oval = 1.0 - smoothstep(0.7, 1.0, dot(u, u));
  vec2 u2 = vec2((fc.x - azc) / (w * 1.6), (fc.y - cy + 0.07) / (0.21 * max(uEyeH, 0.5)));
  float cut = 1.0 - smoothstep(0.55, 1.0, dot(u2, u2));
  return mix(oval, clamp(oval - cut, 0.0, 1.0), uSmile);
}

vec2 faceMask(vec3 q) {
  if (uEyeFade <= 0.003) return vec2(0.0);
  float R = uBodyR;
  vec3 dir = normalize(rotZ(q - vec3(0.0, R * 0.18, 0.0), -uTilt));
  if (dir.z < 0.05) return vec2(0.0);
  float az = atan(dir.x, dir.z) - uLook.x * 0.45;
  float el = asin(clamp(dir.y, -1.0, 1.0)) - uLook.y * 0.4;
  // The bow closes the eyes — a magician's humility.
  float blink = uBlink * (1.0 - 0.92 * smoothstep(0.25, 0.8, uBow));
  float eyes = eyeShape(vec2(az, el), -0.24 * uEyeSep, blink) +
               eyeShape(vec2(az, el), 0.24 * uEyeSep, blink);
  // A tiny resting mouth-dot (reference 1), swelling when it speaks.
  vec2 um = vec2(az / (0.024 + 0.035 * uMouth), (el + 0.15) / (0.019 + 0.09 * uMouth));
  float m = (1.0 - smoothstep(0.6, 1.0, dot(um, um))) *
            max(0.55, smoothstep(0.02, 0.12, uMouth));
  return clamp(vec2(eyes, m), 0.0, 1.0) * uEyeFade;
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec3 ro = rotY(rotX(vec3(0.0, 0.0, CAM_D), uCamPitch), uCamYaw);
  vec3 fwd = normalize(-ro);
  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, fwd);
  vec3 rd = normalize(right * vPos.x + up * vPos.y + fwd * CAM_D * uZoom);

  float t = CAM_D - 240.0;
  float minD = 1e5;
  float tAtMin = t;
  bool hit = false;
  for (int i = 0; i < 90; i++) {
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < minD) { minD = d; tAtMin = t; }
    if (d < 0.3) { hit = true; break; }
    t += d * 0.9;
    if (t > CAM_D + 340.0) break;
  }

  float alpha = hit ? 1.0 : 1.0 - smoothstep(0.0, 1.6, minD);
  float aura = exp(-max(minD, 0.0) / 10.0) * max(uDark, uLum) * (1.0 - uInk);
  if (alpha <= 0.004 && aura <= 0.02) discard;

  vec3 p = ro + rd * (hit ? t : tAtMin);
  vec3 n = calcNormal(p);
  float ao = calcAO(p, n);
  vec3 ql = toLocal(p);
  vec3 alb = albedo(ql);
  alb = mix(alb, vec3(0.95, 0.93, 0.9), uLum * 0.75);

  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 2.2);

  // ── Light studio (the goo renderer's velvet grammar). ──
  vec3 key = normalize(vec3(-0.45, 0.6, 0.62));
  float ndl = clamp(dot(n, key), -1.0, 1.0) * 0.5 + 0.5;
  vec3 lcol = alb * (0.52 + 0.48 * ndl * ndl) * (0.72 + 0.28 * ao);
  lcol += alb * mix(vec3(0.72, 0.73, 0.88), vec3(1.0, 0.97, 0.9), clamp(n.y * 0.5 + 0.5, 0.0, 1.0)) * 0.17;
  float back = pow(clamp(dot(n, normalize(vec3(0.35, -0.3, -0.85))), 0.0, 1.0), 2.0);
  lcol += vec3(1.0, 0.72, 0.55) * back * 0.14;
  lcol += mix(vec3(1.0, 0.975, 0.945), uColAccent, 0.4) * fres * 0.34 * uFuzz;
  lcol += vec3(0.75, 0.78, 1.0) * fres * clamp(dot(n, normalize(vec3(0.7, 0.1, 0.3))), 0.0, 1.0) * 0.16;
  lcol += uColAccent * fres * clamp(dot(n, normalize(vec3(-0.7, 0.4, 0.2))), 0.0, 1.0) * 0.22;
  vec3 hv = normalize(key - rd);
  lcol += vec3(1.0) * pow(clamp(dot(n, hv), 0.0, 1.0), uGlossPow) * uGloss;

  // ── Dark: smoky velvet carried by tinted rims. ──
  float dirWarm = 0.45 + 0.55 * clamp(dot(n, normalize(vec3(-0.45, 0.5, 0.35))), 0.0, 1.0);
  float dirCool = 0.35 + 0.65 * clamp(dot(n, normalize(vec3(0.6, -0.3, 0.3))), 0.0, 1.0);
  float fres2 = pow(1.0 - ndv, 2.0);
  // Reference 1's read: the body stays a READABLE deep blue-violet
  // mass (not a black void), its form carried by cool aurora rims —
  // the warm amber rim almost gone; this thing is lit by its own cold
  // light, not by a fireplace.
  vec3 deep = alb * alb;
  vec3 dcol = deep * (0.22 + 0.26 * ndl) * ao;
  dcol += deep * vec3(0.5, 0.55, 0.95) * 0.16;
  dcol += deep * pow(fres2, 1.8) * 0.3;
  dcol += uColGlow * pow(fres2, 2.5) * dirWarm * 0.5;
  dcol += uColAccent * pow(fres2, 2.4) * dirCool * 1.2;
  dcol += uColAccent * pow(fres2, 1.3) * 0.2; // the broad fuzzy halo
  dcol += vec3(0.95) * pow(clamp(dot(n, hv), 0.0, 1.0), 90.0) * 0.2;

  float dk = uDark * (1.0 - uLum);
  vec3 col = mix(lcol, dcol, dk);
  col *= 1.0 + 0.1 * uLum;

  // ── Bioluminescence (reference 1): light harbored under the cloak
  // spills from the hem, licking every downward-facing fold. ──
  float R = uBodyR;
  float hemNear = smoothstep(-R * 0.55, -R * 1.25, ql.y);
  float under = hemNear * hemNear * (0.12 + 0.88 * pow(clamp(-n.y, 0.0, 1.0), 1.6));
  col += uColGlow * under * mix(0.22, 0.95, dk);

  // The fuzzy pile: fine grain locked to the body, sparkling where
  // the rim light catches it.
  float grain = hash21(ql.xy * 2.3 + vec2(ql.z * 1.7, ql.z * 0.9));
  col *= 0.92 + 0.14 * grain;
  col += uColAccent * fres * grain * grain * mix(0.08, 0.3, dk);

  // ── The face is LIGHT (reference 2): glowing marks on the velvet,
  // with a soft halo — never painted, never a hole in the hood. ──
  vec2 face = faceMask(ql);
  float fmask = clamp(smoothstep(0.2, 0.7, face.x) + smoothstep(0.2, 0.7, face.y) * 0.9, 0.0, 1.0);
  col = mix(col, uColEye, fmask);
  col += uColEye * (face.x + face.y) * (0.35 + 0.5 * dk);

  col = pow(col, vec3(0.96));
  col += (hash21(gl_FragCoord.xy) - 0.5) * mix(0.012, 0.004, max(uDark, uLum));

  vec3 inkCol = mix(vec3(0.06, 0.06, 0.065), vec3(1.0), uDark);
  col = mix(col, inkCol, uInk);

  // The aura follows the character's own glow — monochrome moonlight.
  vec3 glowC = mix(uColGlow * 0.5 + uColAccent * 0.18, vec3(1.0, 0.95, 0.88) * 0.55, uLum);
  float glowA = aura * mix(0.22, 0.24, uLum);
  float outA = alpha + glowA * (1.0 - alpha);
  vec3 outC = (col * alpha + glowC * glowA * (1.0 - alpha)) / max(outA, 1e-4);
  gl_FragColor = vec4(outC, outA);
}
`

type CamState = {
  yaw: number
  pitch: number
  zoom: number
  yawT: number
  pitchT: number
  zoomT: number
}

function Cloak({
  rig,
  cam,
  dark,
  luminous,
  zoomBase,
}: {
  rig: AtomRig
  cam: React.MutableRefObject<CamState>
  dark: boolean
  luminous: boolean
  zoomBase: number
}) {
  const { size } = useThree()
  const time = useRef(0)
  const act = useRef({ prev: '', since: 0 })
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uBody: { value: new THREE.Vector3() },
          uBodyR: { value: 60 },
          uScale: { value: new THREE.Vector3(1, 1, 1) },
          uTime: { value: 0 },
          uBlink: { value: 1 },
          uSmile: { value: 0 },
          uWiden: { value: 0 },
          uNarrow: { value: 0 },
          uLook: { value: new THREE.Vector2() },
          uMouth: { value: 0 },
          uEyeFade: { value: 1 },
          uTilt: { value: 0 },
          uInk: { value: 0 },
          uDark: { value: dark ? 1 : 0 },
          uLum: { value: 0 },
          uColCloak: { value: new THREE.Vector3(...rig.character.colors.body) },
          uColGlow: { value: new THREE.Vector3(...rig.character.colors.satA) },
          uColAccent: { value: new THREE.Vector3(...rig.character.colors.satB) },
          uColEye: { value: new THREE.Vector3(...rig.character.colors.eye) },
          uFuzz: { value: rig.character.fuzz },
          uGloss: { value: rig.character.gloss },
          uGlossPow: { value: rig.character.glossPow },
          uEyeW: { value: rig.character.eyes.width },
          uEyeH: { value: rig.character.eyes.height },
          uEyeSep: { value: rig.character.eyes.sep },
          uEyeY: { value: rig.character.eyes.y },
          uFlare: { value: 0 },
          uBow: { value: 0 },
          uHemAmp: { value: 1 },
          uCamYaw: { value: 0 },
          uCamPitch: { value: 0.05 },
          uZoom: { value: 1 },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useFrame((_, dt) => {
    const pose = rig.update(dt)
    const u = material.uniforms
    time.current += Math.min(dt, 0.05) * (rig.playing ? rig.params.speed : 0)
    const now = time.current
    u.uTime.value = now
    ;(u.uBody.value as THREE.Vector3).set(...pose.body)
    u.uBodyR.value = pose.bodyR
    ;(u.uScale.value as THREE.Vector3).set(...pose.scale)
    u.uBlink.value = pose.blink
    u.uSmile.value = pose.smile
    u.uWiden.value = pose.widen
    u.uNarrow.value = pose.narrow
    ;(u.uLook.value as THREE.Vector2).set(pose.look[0], pose.look[1])
    u.uMouth.value = pose.mouth
    u.uEyeFade.value = pose.eyeFade
    u.uTilt.value = pose.tilt
    u.uInk.value = pose.ink
    u.uLum.value = luminous ? 1 : 0

    // ── The acts: flourish / bow / hem mood, from the rig's state. ──
    if (rig.state !== act.current.prev) {
      act.current.prev = rig.state
      act.current.since = now
    }
    const sst = now - act.current.since
    let flareT = 0
    let bowT = 0
    let hemT = 1
    switch (rig.state) {
      case 'idle': {
        // Every ~9s: a cloak flourish, then a little bow.
        const ph = (now % 9) / 9
        flareT = ph > 0.72 && ph < 0.81 ? 1 : 0
        bowT = ph > 0.81 && ph < 0.94 ? 1 : 0
        break
      }
      case 'success':
        // The performance lands — flare, then take a bow.
        flareT = sst < 0.5 ? 1 : 0
        bowT = sst > 0.55 && sst < 1.6 ? 1 : 0
        break
      case 'listening':
        bowT = 0.22 // the attentive lean
        hemT = 0.45
        break
      case 'thinking':
        hemT = 0.55
        break
      case 'working':
        hemT = 1.25
        flareT = 0.15
        break
      case 'speaking':
        hemT = 1.1 + 0.6 * pose.mouth
        break
    }
    const ease = (cur: number, tgt: number, rate: number) =>
      cur + (tgt - cur) * (1 - Math.exp(-rate * dt))
    u.uFlare.value = ease(u.uFlare.value as number, flareT, 6)
    u.uBow.value = ease(u.uBow.value as number, bowT, 5)
    u.uHemAmp.value = ease(u.uHemAmp.value as number, hemT, 4)

    const spec = rig.character
    const fc = 1 - Math.exp(-8 * dt)
    const toward = (vec: THREE.Vector3, c: [number, number, number]) => {
      vec.x += (c[0] - vec.x) * fc
      vec.y += (c[1] - vec.y) * fc
      vec.z += (c[2] - vec.z) * fc
    }
    toward(u.uColCloak.value as THREE.Vector3, spec.colors.body)
    toward(u.uColGlow.value as THREE.Vector3, spec.colors.satA)
    toward(u.uColAccent.value as THREE.Vector3, spec.colors.satB)
    toward(u.uColEye.value as THREE.Vector3, spec.colors.eye)
    u.uFuzz.value += (spec.fuzz - (u.uFuzz.value as number)) * fc
    u.uGloss.value += (spec.gloss - (u.uGloss.value as number)) * fc
    u.uGlossPow.value += (spec.glossPow - (u.uGlossPow.value as number)) * fc
    u.uEyeW.value += (spec.eyes.width - (u.uEyeW.value as number)) * fc
    u.uEyeH.value += (spec.eyes.height - (u.uEyeH.value as number)) * fc
    u.uEyeSep.value += (spec.eyes.sep - (u.uEyeSep.value as number)) * fc
    u.uEyeY.value += (spec.eyes.y - (u.uEyeY.value as number)) * fc
    u.uDark.value += ((dark ? 1 : 0) - (u.uDark.value as number)) * (1 - Math.exp(-7 * dt))

    const c = cam.current
    const f = 1 - Math.exp(-10 * dt)
    c.yaw += (c.yawT - c.yaw) * f
    c.pitch += (c.pitchT - c.pitch) * f
    c.zoom += (c.zoomT - c.zoom) * f
    u.uCamYaw.value = c.yaw
    u.uCamPitch.value = c.pitch
    u.uZoom.value = c.zoom * zoomBase
  })

  return (
    <mesh>
      <planeGeometry args={[size.width, size.height]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

/** Same contract as the other renderers — swappable. */
export function AtomCloakCanvas({
  rig,
  dark = false,
  luminous = false,
  interactive = false,
  zoom = 1,
  className = '',
  style,
}: {
  rig: AtomRig
  dark?: boolean
  luminous?: boolean
  interactive?: boolean
  zoom?: number
  className?: string
  style?: React.CSSProperties
}) {
  const cam = useRef<CamState>({
    yaw: 0,
    pitch: 0.05,
    zoom: 1,
    yawT: 0,
    pitchT: 0.05,
    zoomT: 1,
  })
  const drag = useRef<{ x: number; y: number } | null>(null)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = wrap.current
    if (!el || !interactive) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const c = cam.current
      c.zoomT = Math.min(1.8, Math.max(0.55, c.zoomT * Math.exp(-e.deltaY * 0.0016)))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [interactive])

  return (
    <div
      ref={wrap}
      className={`${interactive ? 'cursor-grab active:cursor-grabbing touch-none' : ''} ${className}`}
      style={style}
      onPointerDown={
        interactive
          ? (e) => {
              drag.current = { x: e.clientX, y: e.clientY }
              e.currentTarget.setPointerCapture(e.pointerId)
            }
          : undefined
      }
      onPointerMove={
        interactive
          ? (e) => {
              if (!drag.current) return
              const c = cam.current
              c.yawT += (e.clientX - drag.current.x) * 0.008
              c.pitchT = Math.min(
                0.7,
                Math.max(-0.7, c.pitchT + (e.clientY - drag.current.y) * 0.006),
              )
              drag.current = { x: e.clientX, y: e.clientY }
            }
          : undefined
      }
      onPointerUp={interactive ? () => (drag.current = null) : undefined}
      onPointerCancel={interactive ? () => (drag.current = null) : undefined}
    >
      <Canvas
        orthographic
        camera={{ position: [0, 0, 10], zoom: 1, near: 0.1, far: 100 }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <Cloak rig={rig} cam={cam} dark={dark} luminous={luminous} zoomBase={zoom} />
      </Canvas>
    </div>
  )
}
