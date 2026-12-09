/**
 * AtomFieldCanvas — the OTHER direction: the entity, not the mascot.
 *
 * The same AtomRig pose, read as a living particle field instead of a
 * soft body: each mass is a cloud of fine grain swirling on tilted
 * orbits, and the bond is literal — a share of the particles commute
 * between the body and its satellites along the neck when cohesion
 * (the rig's goo radius) is high, and the streams dry up when the
 * masses separate. No face, no plush surface: every state reads
 * through structure, density and tempo — listening pulls a cloud
 * close, thinking spins one far and fast, success bursts all of them.
 *
 * Light theme: ink-fine grain on the warm field (pointillist print).
 * Dark theme: the same structure as luminous dust.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { AtomRig } from './atomRig'

const COUNT = 1600

const VERT = /* glsl */ `
precision highp float;
attribute float aId;
uniform vec3  uBody;
uniform float uBodyR;
uniform vec3  uScale;
uniform vec4  uSatA;
uniform vec4  uSatB;
uniform vec4  uBuds[4];
uniform float uGoo;
uniform float uTime;
uniform float uInk;
uniform float uDark;
uniform float uLum;
uniform vec3  uColBody;
uniform vec3  uColA;
uniform vec3  uColB;
uniform float uCamYaw;
uniform float uCamPitch;
uniform float uZoom;
uniform float uPx;
varying vec3 vCol;
varying float vA;

float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

void main() {
  float h1 = hash(aId + 1.3);  // cluster assignment
  float h2 = hash(aId + 7.7);  // shell radius
  float h3 = hash(aId + 3.1);  // orbital phase
  float h4 = hash(aId + 9.2);  // role band (streams / buds)
  float h5 = hash(aId + 5.5);  // tempo
  float h6 = hash(aId + 2.2);  // z latitude

  bool hasA = uSatA.w > 0.5;
  bool hasB = uSatB.w > 0.5;

  // Which mass this grain belongs to (absent satellites fold home).
  vec3 c = uBody;
  float R = uBodyR;
  vec3 col = uColBody;
  float isBody = 1.0;
  if (h1 > 0.6 && h1 <= 0.8 && hasA) { c = uSatA.xyz; R = uSatA.w; col = uColA; isBody = 0.0; }
  else if (h1 > 0.8 && hasB) { c = uSatB.xyz; R = uSatB.w; col = uColB; isBody = 0.0; }

  // Tilted personal orbit: a swirling shell, edge-weighted so the
  // cloud reads as a form, not a fog.
  float spin = (0.05 + 0.2 * h5) * (1.0 - 0.8 * uInk);
  float lat = h6 * 2.0 - 1.0;
  float ang = (h3 + uTime * spin) * 6.28318;
  float ring = sqrt(max(0.0, 1.0 - lat * lat));
  vec3 dir = vec3(ring * cos(ang), ring * sin(ang), lat);
  float tilt = (h4 - 0.5) * 1.7;
  dir = vec3(dir.x, dir.y * cos(tilt) - dir.z * sin(tilt), dir.y * sin(tilt) + dir.z * cos(tilt));
  // Ink mode packs the shell into a flat even disc (the mark's grain).
  float shell = mix(0.42 + 0.62 * sqrt(h2), 0.15 + 0.85 * h2, uInk);
  vec3 sc = mix(vec3(1.0), uScale, isBody);
  vec3 pos = c + dir * (R * shell) * sc;

  // Bond streams: a band of grains commutes body <-> satellite when
  // cohesion is high; the stream dries up as the masses separate.
  float cohesion = smoothstep(10.0, 30.0, uGoo) * (1.0 - uInk);
  if (h4 < 0.16) {
    vec3 tgt = uSatA.xyz;
    float ok = hasA ? 1.0 : 0.0;
    if (h1 > 0.5) { tgt = uSatB.xyz; ok = hasB ? 1.0 : 0.0; }
    float sfrac = fract(uTime * (0.1 + 0.22 * h5) + h2);
    float waist = sin(sfrac * 3.14159);
    vec3 spine = mix(uBody, tgt, sfrac);
    pos = mix(pos, spine + dir * (5.0 + 11.0 * h3) * (0.35 + 0.65 * waist), cohesion * ok);
  }

  // The goo-splash wordmark borrows a band of grains per bud.
  for (int j = 0; j < 4; j++) {
    if (uBuds[j].w > 0.5) {
      float lo = 0.3 + 0.14 * float(j);
      if (h4 >= lo && h4 < lo + 0.14) {
        pos = uBuds[j].xyz + dir * uBuds[j].w * (0.35 + 0.65 * h2);
        col = uColBody;
      }
    }
  }

  // Breathing drift.
  pos += vec3(
    sin(uTime * (0.7 + h2) + aId),
    sin(uTime * (0.85 + h3) + aId * 1.7),
    sin(uTime * (0.6 + h5) + aId * 2.3)
  ) * 2.4 * (1.0 - 0.85 * uInk);

  // Orbiting camera (matches the goo renderer's orientation).
  float cy = cos(-uCamYaw), sy = sin(-uCamYaw);
  pos = vec3(cy * pos.x + sy * pos.z, pos.y, -sy * pos.x + cy * pos.z);
  float cp = cos(-uCamPitch), sp = sin(-uCamPitch);
  pos = vec3(pos.x, cp * pos.y - sp * pos.z, sp * pos.y + cp * pos.z);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos.xy * uZoom, 0.0, 1.0);
  float depth = clamp(1.0 + pos.z / 520.0, 0.72, 1.28);
  gl_PointSize = (1.4 + 2.3 * hash(aId + 4.4)) * uPx * uZoom * depth * (1.0 + 0.4 * uDark);

  col = mix(col, vec3(0.95, 0.93, 0.9), uLum * 0.55);
  vCol = col;
  vA = (0.5 + 0.5 * h5) * mix(1.0, 0.92, uDark) * (0.75 + 0.25 * depth);
}
`

const FRAG = /* glsl */ `
precision highp float;
varying vec3 vCol;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.17, d);
  if (a < 0.02) discard;
  gl_FragColor = vec4(vCol, a * vA);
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

type V3 = [number, number, number]

/** Dark rooms need bright dust: deep cluster tints lift to moonlight. */
const themed = (c: V3, dark: boolean): V3 => {
  if (!dark) return c
  const lum = (c[0] + c[1] + c[2]) / 3
  return lum < 0.45 ? [0.9, 0.89, 0.95] : c
}

function Dust({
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
  const { gl } = useThree()
  const time = useRef(0)

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3))
    geo.setAttribute(
      'aId',
      new THREE.BufferAttribute(Float32Array.from({ length: COUNT }, (_, i) => i), 1),
    )
    // The pose lives in a few hundred px around the origin; skip culling.
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 4000)
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uBody: { value: new THREE.Vector3() },
        uBodyR: { value: 74 },
        uScale: { value: new THREE.Vector3(1, 1, 1) },
        uSatA: { value: new THREE.Vector4() },
        uSatB: { value: new THREE.Vector4() },
        uBuds: {
          value: Array.from({ length: 4 }, () => new THREE.Vector4()),
        },
        uGoo: { value: 30 },
        uTime: { value: 0 },
        uInk: { value: 0 },
        uDark: { value: dark ? 1 : 0 },
        uLum: { value: 0 },
        uColBody: { value: new THREE.Vector3(...themed(rig.character.colors.body, dark)) },
        uColA: { value: new THREE.Vector3(...themed(rig.character.colors.satA, dark)) },
        uColB: { value: new THREE.Vector3(...themed(rig.character.colors.satB, dark)) },
        uCamYaw: { value: 0 },
        uCamPitch: { value: 0.05 },
        uZoom: { value: 1 },
        uPx: { value: 1 },
      },
    })
    return { geometry: geo, material: mat }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
    u.uInk.value = pose.ink
    u.uLum.value = luminous ? 1 : 0
    u.uPx.value = gl.getPixelRatio()

    // Palette eases toward the themed cluster colors.
    const spec = rig.character
    const fc = 1 - Math.exp(-8 * dt)
    const toward = (vec: THREE.Vector3, c: V3) => {
      vec.x += (c[0] - vec.x) * fc
      vec.y += (c[1] - vec.y) * fc
      vec.z += (c[2] - vec.z) * fc
    }
    toward(u.uColBody.value as THREE.Vector3, themed(spec.colors.body, dark))
    toward(u.uColA.value as THREE.Vector3, themed(spec.colors.satA, dark))
    toward(u.uColB.value as THREE.Vector3, themed(spec.colors.satB, dark))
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

  return <points geometry={geometry} material={material} />
}

/** Same contract as AtomCanvas — the two directions are swappable. */
export function AtomFieldCanvas({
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
        <Dust rig={rig} cam={cam} dark={dark} luminous={luminous} zoomBase={zoom} />
      </Canvas>
    </div>
  )
}
