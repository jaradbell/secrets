/**
 * AtomVeilCanvas — a THIRD direction: the apparition, not the mascot
 * and not the particle entity.
 *
 * The same AtomRig pose, read as a SPIRIT OF LIGHT: a dense luminous
 * body with a readable silhouette — a bright core inside a wisp-edged
 * aurora mass whose rim streams and curls upward into a flame-licked
 * crown (fbm-advected, always moving). Not a surface and not goo:
 * a volume of light, lit from within, with two dark void eyes cut
 * into the glow so the states read as SOMEONE. The bond stays
 * literal — two wavering light-tendrils reach from the body to its
 * gold and violet motes, gated by the rig's cohesion: separate the
 * masses and the tethers thin and dry up; success flares them.
 *
 * Light theme: the same spirit as a soft pigment wash with dark
 * eyes. Dark theme: the full lit-from-within aura.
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

uniform vec3  uBody;     // the heart (px)
uniform float uBodyR;
uniform vec3  uScale;
uniform vec4  uSatA;     // mote A: xyz + radius
uniform vec4  uSatB;     // mote B
uniform vec4  uBuds[4];  // goo-splash wordmark masses
uniform float uGoo;      // cohesion — gates the silk between masses
uniform float uTime;
uniform float uBlink;
uniform float uSmile;
uniform float uWiden;
uniform float uNarrow;
uniform vec2  uLook;
uniform float uMouth;
uniform float uEyeFade;
uniform float uTilt;
uniform float uInk;      // 1 = flat ink silhouette (logo handoff)
uniform float uDark;
uniform float uLum;
uniform vec3  uColHeart;
uniform vec3  uColA;
uniform vec3  uColB;
uniform float uEyeW;
uniform float uEyeH;
uniform float uEyeSep;
uniform float uEyeY;
uniform float uCamYaw;
uniform float uCamPitch;
uniform float uZoom;

varying vec2 vPos;

const float TAU = 6.28318530718;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 rotCam(vec3 p) {
  float cy = cos(-uCamYaw), sy = sin(-uCamYaw);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  float cp = cos(-uCamPitch), sp = sin(-uCamPitch);
  return vec3(p.x, cp * p.y - sp * p.z, sp * p.y + cp * p.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

/** A wavering light-tendril from a to b (screen px): a sine-swayed
    spine, tapered at both ends, with a pulse of light traveling
    along it — the bond made visible. */
float tendril(vec2 px, vec2 a, vec2 b, float seed) {
  vec2 ba = b - a;
  float L = max(length(ba), 1e-3);
  vec2 dir = ba / L;
  vec2 perp = vec2(-dir.y, dir.x);
  vec2 pa = px - a;
  float h = clamp(dot(pa, dir) / L, 0.0, 1.0);
  float waist = sin(3.14159 * h);
  float sway =
    (sin(h * TAU * 1.3 - uTime * 2.1 + seed) * 0.5 +
     sin(h * TAU * 2.7 + uTime * 1.3 + seed * 2.0) * 0.25) *
    (10.0 + 0.1 * L) * waist;
  float dl = abs(dot(pa, perp) - sway);
  float w = (2.6 + 0.012 * L) * waist + 0.6;
  float cap = smoothstep(0.0, 0.04, h) * smoothstep(1.0, 0.96, h);
  float pulse = 0.65 + 0.35 * sin(h * TAU * 2.0 - uTime * 3.2 + seed);
  return (exp(-dl * dl / (2.0 * w * w)) + 0.25 * exp(-dl / 10.0)) * cap * pulse;
}

/** A light-slit eye: soft oval, curving into a closed arc on smile. */
float eyeOval(vec2 q, float w, float h, float smile) {
  vec2 u1 = q / vec2(w, h);
  float oval = 1.0 - smoothstep(0.6, 1.0, dot(u1, u1));
  vec2 u2 = (q + vec2(0.0, h * 0.75)) / vec2(w * 1.5, h * 0.95);
  float cut = 1.0 - smoothstep(0.5, 1.0, dot(u2, u2));
  return mix(oval, clamp(oval - cut, 0.0, 1.0), smile);
}

void main() {
  vec3 acc = vec3(0.0);
  float veil = 1.0 - uInk;

  vec3 H = rotCam(uBody);
  vec2 hp = H.xy * uZoom;
  float dH = length(vPos - hp);
  float rHeart = uBodyR * uScale.y * uZoom;

  // ── The BODY: a spirit of aurora light. A bright core inside a
  // wisp-edged mass; the rim is carved by rising fbm so the edges
  // stream and curl into a flame-licked crown — a silhouette you can
  // read as a creature, never a hard surface. ──
  {
    vec2 q = (vPos - hp) / uZoom;
    q.x /= max(uScale.x, 0.2);
    q.y /= max(uScale.y, 0.2);
    // A slow whole-body sway — it hovers like a held breath.
    q.x += 3.5 * sin(uTime * 0.7 + q.y * 0.012);
    float R = uBodyR;
    // The crown: compress upward distance so the form extends and
    // tapers above the face — flame, not ball.
    float up = smoothstep(0.0, R * 1.4, q.y);
    vec2 qs = vec2(q.x * (1.0 + 0.35 * up), q.y / (1.0 + 0.6 * up));
    float rr = length(qs) / R;
    // Rising, curling wisp field carves the rim.
    vec2 nq = q / (R * 0.9);
    float rise = uTime * 0.3;
    float n1 = fbm(nq * 1.5 + vec2(0.0, -rise));
    float n2 = fbm(nq * 3.1 + vec2(7.0, -rise * 1.8));
    float edge = rr - (0.78 + 0.42 * (n1 - 0.5) + 0.2 * (n2 - 0.5) * (0.4 + up));
    float body = 1.0 - smoothstep(-0.2, 0.16, edge);
    float core = exp(-rr * rr * 2.6);
    float flicker = 0.94 + 0.04 * sin(uTime * 2.3) + 0.02 * sin(uTime * 7.1);
    // Aurora gradient: starlight heart, violet-cooled wisp edges.
    vec3 bodyCol = mix(uColHeart, mix(uColHeart, uColB, 0.55), smoothstep(0.35, 1.05, rr));
    acc += bodyCol * (body * (0.42 + 0.58 * core) + core * 0.85) * flicker * veil;
    // The aura past the silhouette.
    acc += uColHeart * exp(-max(rr - 1.0, 0.0) * 2.6) * 0.14 * veil;
  }

  // ── The motes it tends: one gold, one violet, each on a wavering
  // light-tendril — the bond made visible, dried up on separation. ──
  float coh = smoothstep(8.0, 26.0, uGoo);
  vec3 A = rotCam(uSatA.xyz);
  if (uSatA.w > 0.3) {
    vec2 ap = A.xy * uZoom;
    float d = length(vPos - ap);
    float r = uSatA.w * 0.55 * uZoom;
    acc += uColA * (exp(-d * d / (2.0 * r * r)) * 1.35 + 0.3 * exp(-d / (r * 3.0))) * veil;
    acc += uColA * tendril(vPos, hp, ap, 1.7) * (0.25 + 0.75 * coh) * 0.8 * veil;
  }
  vec3 B = rotCam(uSatB.xyz);
  if (uSatB.w > 0.3) {
    vec2 bp = B.xy * uZoom;
    float d = length(vPos - bp);
    float r = uSatB.w * 0.55 * uZoom;
    acc += uColB * (exp(-d * d / (2.0 * r * r)) * 1.35 + 0.3 * exp(-d / (r * 3.0))) * veil;
    acc += uColB * tendril(vPos, hp, bp, 4.4) * (0.25 + 0.75 * coh) * 0.8 * veil;
  }

  // The goo-splash wordmark masses, as soft lights.
  for (int j = 0; j < 4; j++) {
    if (uBuds[j].w > 0.3) {
      vec3 Q = rotCam(uBuds[j].xyz);
      float d = length(vPos - Q.xy * uZoom);
      float r = uBuds[j].w * 0.8 * uZoom;
      acc += uColHeart * exp(-d * d / (2.0 * r * r)) * 1.1;
    }
  }

  // ── The face: light-slit eyes floating on the heart. ──
  float facing = cos(uCamYaw) * cos(uCamPitch);
  float eyeI = 0.0;
  float eyeVis = uEyeFade * smoothstep(0.15, 0.5, facing) * veil;
  if (eyeVis > 0.003) {
    vec2 f = (vPos - hp) / uZoom;
    float ct = cos(uTilt), stl = sin(uTilt);
    f = vec2(ct * f.x + stl * f.y, -stl * f.x + ct * f.y);
    f -= uLook * uBodyR * vec2(0.42, 0.38);
    float sepPx = uBodyR * 0.3 * uEyeSep;
    float w = uBodyR * 0.085 * uEyeW * (1.0 + 0.35 * uWiden) * (1.0 - 0.2 * uNarrow);
    float h = uBodyR * (0.015 + 0.17 * uBlink * (1.0 + 0.45 * uWiden) * (1.0 - 0.45 * uNarrow)) * uEyeH;
    float cy = uBodyR * (0.08 + uEyeY);
    eyeI = eyeOval(f - vec2(-sepPx, cy), w, h, uSmile) + eyeOval(f - vec2(sepPx, cy), w, h, uSmile);
    if (uMouth > 0.02) {
      vec2 um = (f - vec2(0.0, -uBodyR * 0.16)) /
        vec2(uBodyR * (0.05 + 0.04 * uMouth), uBodyR * (0.02 + 0.08 * uMouth));
      eyeI += (1.0 - smoothstep(0.6, 1.0, dot(um, um))) * smoothstep(0.02, 0.12, uMouth) * 0.8;
    }
    eyeI = clamp(eyeI, 0.0, 1.0) * eyeVis;
  }

  float dk = max(uDark, uLum);

  // ── Dark: luminous silk. The eyes are dark VOIDS cut into the
  // glow — presence in the light, the way a Luma's face reads. ──
  vec3 accD = mix(acc, acc * vec3(0.98, 0.96, 0.92) + vec3(0.9) * max(acc.r, acc.g), uLum * 0.5);
  vec3 toneD = 1.0 - exp(-accD * 1.35);
  float aD = clamp(max(toneD.r, max(toneD.g, toneD.b)), 0.0, 1.0);
  vec3 colD = toneD;
  colD /= max(aD, 1e-4);
  colD = mix(colD, vec3(0.03, 0.03, 0.05), eyeI);
  aD = max(aD, eyeI * 0.95);

  // ── Light: the same spirit as a dusk pigment wash — cooled toward
  // mauve so the warm body doesn't dry into mud on the cream field. ──
  float lumL = max(acc.r, max(acc.g, acc.b));
  vec3 hue = acc / max(lumL, 1e-4);
  vec3 colL = hue * hue * vec3(0.58, 0.52, 0.8);
  float aL = clamp(1.0 - exp(-lumL * 1.0), 0.0, 1.0) * 0.85;
  colL = mix(colL, vec3(0.08, 0.08, 0.11), eyeI);
  aL = max(aL, eyeI * 0.95);

  vec3 col = mix(colL, colD, dk);
  float alpha = mix(aL, aD, dk);

  // Ink collapse (logo handoff): the loci as flat discs.
  if (uInk > 0.003) {
    float dInk = dH - rHeart;
    if (uSatA.w > 0.3) dInk = min(dInk, length(vPos - A.xy * uZoom) - uSatA.w * uZoom);
    if (uSatB.w > 0.3) dInk = min(dInk, length(vPos - B.xy * uZoom) - uSatB.w * uZoom);
    float ia = 1.0 - smoothstep(0.0, 2.0, dInk);
    vec3 ic = mix(vec3(0.06, 0.06, 0.065), vec3(1.0), dk);
    col = mix(col, ic, uInk);
    alpha = mix(alpha, ia, uInk);
  }

  alpha += (hash21(gl_FragCoord.xy) - 0.5) * 0.012; // beat banding
  if (alpha <= 0.004) discard;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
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

function Veil({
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
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uBody: { value: new THREE.Vector3() },
          uBodyR: { value: 58 },
          uScale: { value: new THREE.Vector3(1, 1, 1) },
          uSatA: { value: new THREE.Vector4() },
          uSatB: { value: new THREE.Vector4() },
          uBuds: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },
          uGoo: { value: 30 },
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
          uColHeart: { value: new THREE.Vector3(...rig.character.colors.body) },
          uColA: { value: new THREE.Vector3(...rig.character.colors.satA) },
          uColB: { value: new THREE.Vector3(...rig.character.colors.satB) },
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
    time.current += Math.min(dt, 0.05) * (rig.playing ? rig.params.speed : 0.25)
    u.uTime.value = time.current
    ;(u.uBody.value as THREE.Vector3).set(...pose.body)
    u.uBodyR.value = pose.bodyR
    ;(u.uScale.value as THREE.Vector3).set(...pose.scale)
    ;(u.uSatA.value as THREE.Vector4).set(...pose.satA)
    ;(u.uSatB.value as THREE.Vector4).set(...pose.satB)
    const budU = u.uBuds.value as THREE.Vector4[]
    pose.buds.forEach((b, i) => budU[i].set(b[0], b[1], b[2], b[3]))
    u.uGoo.value = pose.goo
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

    const spec = rig.character
    const fc = 1 - Math.exp(-8 * dt)
    const toward = (vec: THREE.Vector3, c: [number, number, number]) => {
      vec.x += (c[0] - vec.x) * fc
      vec.y += (c[1] - vec.y) * fc
      vec.z += (c[2] - vec.z) * fc
    }
    toward(u.uColHeart.value as THREE.Vector3, spec.colors.body)
    toward(u.uColA.value as THREE.Vector3, spec.colors.satA)
    toward(u.uColB.value as THREE.Vector3, spec.colors.satB)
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

/** Same contract as AtomCanvas / AtomFieldCanvas — swappable. */
export function AtomVeilCanvas({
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
        <Veil rig={rig} cam={cam} dark={dark} luminous={luminous} zoomBase={zoom} />
      </Canvas>
    </div>
  )
}
