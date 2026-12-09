/**
 * AtomCanvas — the character's renderer: a raymarched implicit surface
 * (smooth-union SDF) on a full-size plane, driven per-frame by an
 * AtomRig. The three masses are ONE field — necks stretch, separate
 * and re-merge organically; the satellites' peach and periwinkle tints
 * flow through the goo necks via the same smooth-union blend.
 *
 * Material: soft matte-to-satin with wrap lighting, a warm fake-SSS
 * transmission, and a velvety fresnel "fuzz" — the softer, fuzzier
 * read the reference boards ask for. Two themes share the march:
 * `light` is the off-white studio; `dark` is the reference's deep
 * translucent variation with amber/lavender rim light and an aura.
 * `uInk` collapses the render to a flat ink silhouette so the 2D logo
 * can hand the cluster off to 3D without a material jump (11D).
 *
 * Interaction (optional): drag to orbit the camera, wheel/pinch to
 * zoom. The face lives in the body's own frame, so orbiting shows the
 * character's side and back.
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

uniform vec3  uBody;     // body center (px)
uniform float uBodyR;
uniform vec3  uScale;    // body squash / stretch
uniform vec4  uSatA;     // xyz + radius
uniform vec4  uSatB;
uniform vec4  uBuds[4];  // goo-splash wordmark masses (w = 0 → absent)
uniform vec4  uOrbs[6];  // electron-ring masses (w = 0 → absent)
uniform float uGoo;      // smooth-union radius (px)
uniform float uBlink;    // 1 open … 0.06 closed
uniform float uSmile;
uniform float uWiden;
uniform float uNarrow;
uniform vec2  uLook;     // gaze offset (azimuth, elevation)
uniform float uMouth;
uniform float uEyeFade;
uniform float uTilt;     // face roll
uniform float uCrest;    // flame-crest amount — the top drawn to a tip
uniform float uInk;      // 1 = flat 2D ink silhouette
uniform float uDark;     // 0 light studio … 1 dark variation
uniform float uLum;      // 1 = luminous: light-studio material glowing
                         // on the dark field (the splash's white-ink read)
uniform vec3  uColBody;  // character palette — morphs on switch
uniform vec3  uColA;
uniform vec3  uColB;
uniform vec3  uColEye;
uniform float uFuzz;     // velvet edge strength
uniform float uGloss;    // specular strength
uniform float uGlossPow; // specular sharpness
uniform float uEyeW;     // face geometry — character trait multipliers
uniform float uEyeH;
uniform float uEyeSep;
uniform float uEyeY;     // elevation offset (radians)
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

/** The body: a squashed sphere (approximate ellipsoid distance).
    uCrest warps the top into a tapering, slightly swept flame tip —
    a wisp silhouette (Charm) instead of a ball. The warp pinches xz
    and stretches y with height, so the distance is rescaled to stay
    a conservative march bound. */
float sdBody(vec3 p) {
  vec3 q = (p - uBody) / uScale;
  float s = min(uScale.x, min(uScale.y, uScale.z));
  if (uCrest > 0.004) {
    float h = clamp(q.y / uBodyR, 0.0, 1.5);
    float hh = h * h;
    q.x += uCrest * uBodyR * 0.3 * hh;      // the tip's sideways lick
    float pinch = 1.0 + uCrest * 1.9 * hh;  // taper toward the tip
    q.x *= pinch;
    q.z *= pinch;
    q.y /= 1.0 + uCrest * 0.55 * h;         // pull the crest upward
    s /= 1.0 + uCrest * 1.4;
  }
  return (length(q) - uBodyR) * s;
}

float sdBuds(vec3 p) {
  float d = 1e5;
  for (int i = 0; i < 4; i++) {
    if (uBuds[i].w > 0.05) d = min(d, length(p - uBuds[i].xyz) - uBuds[i].w);
  }
  return d;
}

float sdOrbs(vec3 p) {
  float d = 1e5;
  for (int i = 0; i < 6; i++) {
    if (uOrbs[i].w > 0.3) d = min(d, length(p - uOrbs[i].xyz) - uOrbs[i].w);
  }
  return d;
}

float map(vec3 p) {
  // Masses below the radius floor are EXCLUDED, not just tiny: the
  // smooth union of several near-empty spheres still compounds into a
  // phantom blob (the goo splash's word phase hit this).
  float d = 1e5;
  if (uBodyR > 0.3) d = sdBody(p);
  if (uSatA.w > 0.3) d = smin(d, length(p - uSatA.xyz) - uSatA.w, uGoo);
  if (uSatB.w > 0.3) d = smin(d, length(p - uSatB.xyz) - uSatB.w, uGoo);
  d = smin(d, sdBuds(p), uGoo);
  d = smin(d, sdOrbs(p), uGoo);
  return d;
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

/** Albedo with smooth-union blending — the satellites' tints flow
    through the necks exactly as the geometry merges. */
vec3 albedo(vec3 p) {
  vec3 ivory = uColBody;
  vec3 peach = uColA;
  vec3 peri  = uColB;
  float dMain = uBodyR > 0.3 ? sdBody(p) : 1e5;
  float dA = uSatA.w > 0.3 ? length(p - uSatA.xyz) - uSatA.w : 1e5;
  float h1 = clamp(0.5 + 0.5 * (dA - dMain) / uGoo, 0.0, 1.0);
  float d1 = mix(dA, dMain, h1) - uGoo * h1 * (1.0 - h1);
  vec3 col = mix(peach, ivory, h1);
  float dB = uSatB.w > 0.3 ? length(p - uSatB.xyz) - uSatB.w : 1e5;
  float h2 = clamp(0.5 + 0.5 * (dB - d1) / uGoo, 0.0, 1.0);
  col = mix(peri, col, h2);
  float d2 = mix(dB, d1, h2) - uGoo * h2 * (1.0 - h2);
  // The electron ring alternates the warm / cool tints.
  for (int i = 0; i < 6; i++) {
    if (uOrbs[i].w > 0.3) {
      float dO = length(p - uOrbs[i].xyz) - uOrbs[i].w;
      float hO = clamp(0.5 + 0.5 * (dO - d2) / uGoo, 0.0, 1.0);
      col = mix(mod(float(i), 2.0) < 0.5 ? peach : peri, col, hO);
      d2 = mix(dO, d2, hO) - uGoo * hO * (1.0 - hO);
    }
  }
  // The wordmark buds stay ivory — they're the body's own mass.
  float h3 = clamp(0.5 + 0.5 * (sdBuds(p) - d2) / uGoo, 0.0, 1.0);
  return mix(ivory, col, h3);
}

/** One eye in face coordinates (azimuth, elevation): a tall dark oval
    that blinks / widens / narrows, curving into a closed arc when the
    smile takes over. */
float eyeShape(vec2 fc, float azc) {
  float w = 0.085 * uEyeW * (1.0 + 0.4 * uWiden) * (1.0 - 0.18 * uNarrow);
  float hgt = (0.015 + 0.25 * uBlink * (1.0 + 0.5 * uWiden) * (1.0 - 0.45 * uNarrow)) * uEyeH;
  float cy = 0.10 + uEyeY;
  vec2 u = vec2((fc.x - azc) / w, (fc.y - cy) / hgt);
  float oval = 1.0 - smoothstep(0.7, 1.0, dot(u, u));
  vec2 u2 = vec2((fc.x - azc) / (w * 1.6), (fc.y - cy + 0.07) / (0.21 * max(uEyeH, 0.5)));
  float cut = 1.0 - smoothstep(0.55, 1.0, dot(u2, u2));
  return mix(oval, clamp(oval - cut, 0.0, 1.0), uSmile);
}

/** Face mask: eyes (+ the occasional tiny mouth) on the body's front.
    Lives in the BODY frame — fixed to the character, not the camera. */
vec2 faceMask(vec3 p) {
  if (uEyeFade <= 0.003) return vec2(0.0);
  vec3 dir = normalize(rotZ(p - uBody, -uTilt));
  if (dir.z < 0.05) return vec2(0.0);
  float az = atan(dir.x, dir.z) - uLook.x * 0.45;
  float el = asin(clamp(dir.y, -1.0, 1.0)) - uLook.y * 0.4;
  float eyes = eyeShape(vec2(az, el), -0.24 * uEyeSep) + eyeShape(vec2(az, el), 0.24 * uEyeSep);
  float m = 0.0;
  if (uMouth > 0.02) {
    vec2 um = vec2(az / (0.05 + 0.035 * uMouth), (el + 0.155) / (0.02 + 0.09 * uMouth));
    m = (1.0 - smoothstep(0.7, 1.0, dot(um, um))) * smoothstep(0.02, 0.12, uMouth);
  }
  return clamp(vec2(eyes, m), 0.0, 1.0) * uEyeFade;
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  // Orbiting camera: dolly fixed, zoom through focal length.
  vec3 ro = rotY(rotX(vec3(0.0, 0.0, CAM_D), uCamPitch), uCamYaw);
  vec3 fwd = normalize(-ro);
  vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, fwd);
  vec3 rd = normalize(right * vPos.x + up * vPos.y + fwd * CAM_D * uZoom);

  float t = CAM_D - 220.0;
  float minD = 1e5;
  float tAtMin = t;
  bool hit = false;
  for (int i = 0; i < 84; i++) {
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < minD) { minD = d; tAtMin = t; }
    if (d < 0.3) { hit = true; break; }
    t += d * 0.92;
    if (t > CAM_D + 320.0) break;
  }

  float alpha = hit ? 1.0 : 1.0 - smoothstep(0.0, 1.6, minD);
  // On dark fields: the character's light bleeding past its silhouette.
  float aura = exp(-max(minD, 0.0) / 10.0) * max(uDark, uLum) * (1.0 - uInk);
  if (alpha <= 0.004 && aura <= 0.02) discard;

  vec3 p = ro + rd * (hit ? t : tAtMin);
  vec3 n = calcNormal(p);
  float ao = calcAO(p, n);
  vec3 alb = albedo(p);
  // Luminous mode lifts any body toward glowing ivory so a dark-bodied
  // character still carries the splash's white-ink read; satellites
  // keep a hint of their own hue.
  alb = mix(alb, vec3(0.95, 0.93, 0.9), uLum * 0.75);

  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 2.2);

  // ── Light studio: soft wrap key, sky tint, warm SSS, velvet fuzz. ──
  vec3 key = normalize(vec3(-0.45, 0.6, 0.62));
  float ndl = clamp(dot(n, key), -1.0, 1.0) * 0.5 + 0.5;
  vec3 lcol = alb * (0.52 + 0.48 * ndl * ndl) * (0.72 + 0.28 * ao);
  lcol += alb * mix(vec3(0.72, 0.73, 0.88), vec3(1.0, 0.97, 0.9), clamp(n.y * 0.5 + 0.5, 0.0, 1.0)) * 0.17;
  float back = pow(clamp(dot(n, normalize(vec3(0.35, -0.3, -0.85))), 0.0, 1.0), 2.0);
  lcol += vec3(1.0, 0.72, 0.55) * back * 0.14;
  lcol += vec3(1.0, 0.975, 0.945) * fres * 0.32 * uFuzz; // velvet edge
  lcol += vec3(0.75, 0.78, 1.0) * fres * clamp(dot(n, normalize(vec3(0.7, 0.1, 0.3))), 0.0, 1.0) * 0.16;
  lcol += vec3(1.0, 0.82, 0.64) * fres * clamp(dot(n, normalize(vec3(-0.7, 0.4, 0.2))), 0.0, 1.0) * 0.2;
  vec3 hv = normalize(key - rd);
  lcol += vec3(1.0) * pow(clamp(dot(n, hv), 0.0, 1.0), uGlossPow) * uGloss;

  // ── Dark variation: a deep smoky mass, its form carried almost
  // entirely by TIGHT tinted rim light (amber key side, lavender
  // counter) — no broad frosted sheen, no gray plastic. ──
  float dirWarm = 0.45 + 0.55 * clamp(dot(n, normalize(vec3(-0.45, 0.5, 0.35))), 0.0, 1.0);
  float dirCool = 0.35 + 0.65 * clamp(dot(n, normalize(vec3(0.6, -0.3, 0.3))), 0.0, 1.0);
  float fres2 = pow(1.0 - ndv, 2.0);
  vec3 deep = alb * alb; // saturate the tint so satellites keep their hue
  vec3 dcol = deep * (0.05 + 0.10 * ndl) * ao;                      // smoky core
  dcol += deep * vec3(0.5, 0.52, 0.9) * 0.05;                       // faint lavender ambient
  dcol += deep * pow(fres2, 1.8) * 0.2;                             // whisper of edge lift
  dcol += vec3(1.0, 0.6, 0.34) * pow(fres2, 2.5) * dirWarm * 1.1;   // amber rim
  dcol += vec3(0.55, 0.57, 1.0) * pow(fres2, 2.9) * dirCool * 0.85; // lavender rim
  dcol += vec3(1.0, 0.93, 0.85) * pow(clamp(dot(n, hv), 0.0, 1.0), 90.0) * 0.35; // pinpoint

  // Luminous mode overrides the smoky dark body with the light-studio
  // material — the glowing soft mass the splash's white-ink arc needs.
  float dk = uDark * (1.0 - uLum);
  vec3 col = mix(lcol, dcol, dk);
  col *= 1.0 + 0.1 * uLum;

  // The face reads over both themes; eyes nearly black, with a faint
  // warm rim in the dark room.
  vec2 face = faceMask(p);
  // Dark eyes deepen in the dark room; BRIGHT eyes (an inverted face)
  // hold their glow against the smoky body.
  float eyeLum = dot(uColEye, vec3(0.3333));
  vec3 eyeInk = mix(uColEye, uColEye * mix(0.25, 1.0, step(0.5, eyeLum)), dk);
  col = mix(col, eyeInk, smoothstep(0.25, 0.75, face.x));
  // Dark mode: the eyes read as LUMINOUS outlines on the smoky body.
  col += vec3(1.0, 0.72, 0.45) * face.x * (1.0 - face.x) * 4.0 * 0.42 * dk;
  col = mix(col, eyeInk, smoothstep(0.2, 0.7, face.y) * 0.9);

  col = pow(col, vec3(0.96));
  // Dither just enough to beat banding — heavier grain reads as fuzzy
  // film noise on the dark body.
  col += (hash21(gl_FragCoord.xy) - 0.5) * mix(0.012, 0.004, max(uDark, uLum));

  // The ink collapse: a flat 2D silhouette for the logo handoff.
  vec3 inkCol = mix(vec3(0.06, 0.06, 0.065), vec3(1.0), uDark);
  col = mix(col, inkCol, uInk);

  vec3 glowC = mix(
    vec3(1.0, 0.62, 0.38) * 0.42 + vec3(0.56, 0.56, 0.98) * 0.15,
    vec3(1.0, 0.95, 0.88) * 0.55,
    uLum
  );
  float glowA = aura * mix(0.16, 0.24, uLum);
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

function Surface({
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
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uBody: { value: new THREE.Vector3(0, 0, 0) },
          uBodyR: { value: 74 },
          uScale: { value: new THREE.Vector3(1, 1, 1) },
          uSatA: { value: new THREE.Vector4(0, 0, 0, 0) },
          uSatB: { value: new THREE.Vector4(0, 0, 0, 0) },
          uBuds: {
            value: [
              new THREE.Vector4(0, 0, 0, 0),
              new THREE.Vector4(0, 0, 0, 0),
              new THREE.Vector4(0, 0, 0, 0),
              new THREE.Vector4(0, 0, 0, 0),
            ],
          },
          uOrbs: {
            value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)),
          },
          uGoo: { value: 40 },
          uBlink: { value: 1 },
          uSmile: { value: 0 },
          uWiden: { value: 0 },
          uNarrow: { value: 0 },
          uLook: { value: new THREE.Vector2(0, 0) },
          uMouth: { value: 0 },
          uEyeFade: { value: 1 },
          uTilt: { value: 0 },
          uCrest: { value: 0 },
          uInk: { value: 0 },
          uLum: { value: 0 },
          uDark: { value: dark ? 1 : 0 },
          uColBody: { value: new THREE.Vector3(...rig.character.colors.body) },
          uColA: { value: new THREE.Vector3(...rig.character.colors.satA) },
          uColB: { value: new THREE.Vector3(...rig.character.colors.satB) },
          uColEye: { value: new THREE.Vector3(...rig.character.colors.eye) },
          uFuzz: { value: rig.character.fuzz },
          uGloss: { value: rig.character.gloss },
          uGlossPow: { value: rig.character.glossPow },
          uEyeW: { value: rig.character.eyes.width },
          uEyeH: { value: rig.character.eyes.height },
          uEyeSep: { value: rig.character.eyes.sep },
          uEyeY: { value: rig.character.eyes.y },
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
    ;(u.uBody.value as THREE.Vector3).set(...pose.body)
    u.uBodyR.value = pose.bodyR
    ;(u.uScale.value as THREE.Vector3).set(...pose.scale)
    ;(u.uSatA.value as THREE.Vector4).set(...pose.satA)
    ;(u.uSatB.value as THREE.Vector4).set(...pose.satB)
    const budU = u.uBuds.value as THREE.Vector4[]
    pose.buds.forEach((b, i) => budU[i].set(b[0], b[1], b[2], b[3]))
    const orbU = u.uOrbs.value as THREE.Vector4[]
    pose.orbs.forEach((o, i) => orbU[i].set(o[0], o[1], o[2], o[3]))
    u.uGoo.value = pose.goo
    u.uBlink.value = pose.blink
    u.uSmile.value = pose.smile
    u.uWiden.value = pose.widen
    u.uNarrow.value = pose.narrow
    ;(u.uLook.value as THREE.Vector2).set(pose.look[0], pose.look[1])
    u.uMouth.value = pose.mouth
    u.uEyeFade.value = pose.eyeFade
    u.uTilt.value = pose.tilt
    u.uCrest.value = pose.crest
    u.uInk.value = pose.ink
    u.uLum.value = luminous ? 1 : 0

    // Palette and finish ease toward the active character's spec, so a
    // switch morphs the material in step with the geometry's springs.
    const spec = rig.character
    const fc = 1 - Math.exp(-8 * dt)
    const toward = (vec: THREE.Vector3, c: [number, number, number]) => {
      vec.x += (c[0] - vec.x) * fc
      vec.y += (c[1] - vec.y) * fc
      vec.z += (c[2] - vec.z) * fc
    }
    toward(u.uColBody.value as THREE.Vector3, spec.colors.body)
    toward(u.uColA.value as THREE.Vector3, spec.colors.satA)
    toward(u.uColB.value as THREE.Vector3, spec.colors.satB)
    toward(u.uColEye.value as THREE.Vector3, spec.colors.eye)
    u.uFuzz.value += (spec.fuzz - (u.uFuzz.value as number)) * fc
    u.uGloss.value += (spec.gloss - (u.uGloss.value as number)) * fc
    u.uGlossPow.value += (spec.glossPow - (u.uGlossPow.value as number)) * fc
    u.uEyeW.value += (spec.eyes.width - (u.uEyeW.value as number)) * fc
    u.uEyeH.value += (spec.eyes.height - (u.uEyeH.value as number)) * fc
    u.uEyeSep.value += (spec.eyes.sep - (u.uEyeSep.value as number)) * fc
    u.uEyeY.value += (spec.eyes.y - (u.uEyeY.value as number)) * fc

    // Camera eases toward its drag/zoom targets; theme crossfades.
    const c = cam.current
    const f = 1 - Math.exp(-10 * dt)
    c.yaw += (c.yawT - c.yaw) * f
    c.pitch += (c.pitchT - c.pitch) * f
    c.zoom += (c.zoomT - c.zoom) * f
    u.uCamYaw.value = c.yaw
    u.uCamPitch.value = c.pitch
    u.uZoom.value = c.zoom * zoomBase
    u.uDark.value += ((dark ? 1 : 0) - (u.uDark.value as number)) * (1 - Math.exp(-7 * dt))
  })

  return (
    <mesh>
      <planeGeometry args={[size.width, size.height]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

/**
 * The character viewport. Fills its parent; pass `interactive` for
 * drag-orbit + wheel/pinch zoom. `zoom` scales the whole framing
 * (1 ≈ body radius 74px on screen).
 */
export function AtomCanvas({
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
  /** Render the mass with the light-studio material glowing on a dark
      field — the splash's luminous white-ink read. */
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

  // Wheel zoom needs a non-passive listener to preventDefault.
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
        <Surface rig={rig} cam={cam} dark={dark} luminous={luminous} zoomBase={zoom} />
      </Canvas>
    </div>
  )
}
