/**
 * AtomBotMaker (11F) — the designer-toy direction on a REAL render
 * pipeline: mesh geometry + physically-based materials + image-based
 * lighting, not a hand-rolled shader.
 *
 *   · RoundedBox meshes (body, rubber foot, paddle arms, toppers)
 *   · MeshPhysicalMaterial per material trait — clearcoat ceramic,
 *     grained leather (procedural normal map), quilted fabric
 *     (tufted normal map + sheen), mirror chrome (metalness 1 under
 *     an environment map), emissive neon glass with a bloom sprite
 *   · RoomEnvironment IBL for true reflections, ACES tonemapping,
 *     a shadow-mapped key light and a shadow-catcher floor
 *   · A live face drawn to a canvas texture — blinks, squints and
 *     glances — plus a recessed dark screen on the hard-shell bots
 *   · Souls (chill / hyper / sleepy / grumpy): idle tempo, blink
 *     behavior, eye openness and tap reaction
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// ── Traits. ──

export type BotTraits = {
  body: 'cube' | 'tall' | 'wide'
  material: 'ceramic' | 'leather' | 'quilt' | 'chrome' | 'neon'
  color: string
  foot: string
  face: 'dot' | 'x' | 'happy' | 'angry' | 'mime'
  mouth: 'grin' | 'stitch' | 'zig' | 'none'
  topper: 'antenna' | 'horns' | 'none'
  soul: 'chill' | 'hyper' | 'sleepy' | 'grumpy'
}

const BODY_COLORS = [
  '#c9a06b', '#7e2a33', '#2fa3a8', '#d9a441', '#cfd2d8', '#34353b', '#3dff9c', '#ff4fa3', '#e8d8bc',
]
const FOOT_COLORS = ['#f2a0b5', '#f49b33', '#b9a7f2', '#8e979f', '#efe7d8']

const DEFAULT_TRAITS: BotTraits = {
  body: 'cube',
  material: 'leather',
  color: '#c9a06b',
  foot: '#f2a0b5',
  face: 'x',
  mouth: 'stitch',
  topper: 'antenna',
  soul: 'chill',
}

const FACE_NAMES: Record<BotTraits['face'], string> = {
  dot: 'scout',
  x: 'zombie',
  happy: 'buddy',
  angry: 'wrestler',
  mime: 'mime',
}

function botName(t: BotTraits) {
  const soul = t.soul === 'chill' ? '' : `${t.soul} `
  const mat = t.material === 'ceramic' ? '' : `${t.material} `
  return `${soul}${mat}${FACE_NAMES[t.face]}`
}

function shuffle(): BotTraits {
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)]
  return {
    body: pick(['cube', 'tall', 'wide'] as const),
    material: pick(['ceramic', 'leather', 'quilt', 'chrome', 'neon'] as const),
    color: pick(BODY_COLORS),
    foot: pick(FOOT_COLORS),
    face: pick(['dot', 'x', 'happy', 'angry', 'mime'] as const),
    mouth: pick(['grin', 'stitch', 'zig', 'none'] as const),
    topper: pick(['antenna', 'horns', 'none'] as const),
    soul: pick(['chill', 'hyper', 'sleepy', 'grumpy'] as const),
  }
}

/** Souls: motion personality constants. */
const SOULS = {
  chill: { bobAmp: 4, bobT: 3.1, eyeH: 1, open: 1, blinkEvery: [2.4, 5.2], blinkDur: 0.16, lookEvery: [1.8, 4.6], hop: 'single' },
  hyper: { bobAmp: 7, bobT: 1.5, eyeH: 1.08, open: 1, blinkEvery: [1.1, 2.4], blinkDur: 0.11, lookEvery: [0.6, 1.6], hop: 'double' },
  sleepy: { bobAmp: 2.4, bobT: 4.6, eyeH: 1, open: 0.55, blinkEvery: [3.5, 7], blinkDur: 0.55, lookEvery: [4, 8], hop: 'slow' },
  grumpy: { bobAmp: 2.2, bobT: 3.7, eyeH: 0.68, open: 0.9, blinkEvery: [3, 6], blinkDur: 0.2, lookEvery: [2.5, 6], hop: 'reluctant' },
} as const

// ── Procedural texture maps (one-time canvases → normal maps). ──

/** Height canvas → tangent-space normal map via Sobel. */
function heightToNormal(h: Float32Array, size: number, strength: number): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4)
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)]
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength
      const n = new THREE.Vector3(-dx, -dy, 1).normalize()
      const i = (y * size + x) * 4
      data[i] = (n.x * 0.5 + 0.5) * 255
      data[i + 1] = (n.y * 0.5 + 0.5) * 255
      data[i + 2] = (n.z * 0.5 + 0.5) * 255
      data[i + 3] = 255
    }
  }
  const tex = new THREE.DataTexture(data, size, size)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

function leatherNormal(): THREE.DataTexture {
  const S = 256
  const h = new Float32Array(S * S)
  // Pebble grain: soft random bumps packed tight, plus fine noise.
  const rand = (() => {
    let s = 7
    return () => ((s = (s * 16807) % 2147483647) / 2147483647)
  })()
  const bumps: [number, number, number][] = []
  for (let i = 0; i < 560; i++) bumps.push([rand() * S, rand() * S, 5 + rand() * 9])
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let v = 0
      for (const [bx, by, br] of bumps) {
        let dx = Math.abs(x - bx); dx = Math.min(dx, S - dx)
        let dy = Math.abs(y - by); dy = Math.min(dy, S - dy)
        const d2 = dx * dx + dy * dy
        if (d2 < br * br) {
          const t = 1 - Math.sqrt(d2) / br
          v = Math.max(v, t * t * (3 - 2 * t))
        }
      }
      h[y * S + x] = v + (rand() - 0.5) * 0.06
    }
  }
  return heightToNormal(h, S, 2.4)
}

function quiltNormal(): THREE.DataTexture {
  const S = 256
  const h = new Float32Array(S * S)
  const cells = 4 // diamonds per tile edge
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      // Rotate 45° into diamond space.
      const u = ((x + y) / S) * cells
      const v = ((x - y + S) / S) * cells
      const fu = u - Math.floor(u)
      const fv = v - Math.floor(v)
      // Tuft puff per cell, seam grooves at the borders.
      const puff = Math.sin(Math.PI * fu) * Math.sin(Math.PI * fv)
      const seam = Math.min(fu, 1 - fu, fv, 1 - fv)
      h[y * S + x] = Math.pow(puff, 0.8) - (seam < 0.06 ? (0.06 - seam) * 6 : 0)
    }
  }
  return heightToNormal(h, S, 3.4)
}

// ── The live face (canvas texture). ──

function drawFace(
  ctx: CanvasRenderingContext2D,
  traits: BotTraits,
  blink: number,
  look: [number, number],
) {
  const S = 512
  ctx.clearRect(0, 0, S, S)
  const screen = traits.material === 'chrome' || traits.material === 'neon'

  if (screen) {
    ctx.fillStyle = 'rgba(8, 8, 12, 0.92)'
    ctx.beginPath()
    ctx.roundRect(S * 0.07, S * 0.1, S * 0.86, S * 0.8, 70)
    ctx.fill()
  }

  const ink =
    traits.material === 'neon'
      ? '#eaffe9'
      : traits.material === 'chrome'
        ? '#ef3b44'
        : '#17110d'
  ctx.fillStyle = ink
  ctx.strokeStyle = ink
  ctx.lineCap = 'round'

  const lx = look[0] * 36
  const ly = -look[1] * 26
  const eyeY = S * 0.4 + ly
  const eyeDX = S * 0.175
  const bl = Math.max(blink, 0.08)

  for (const sx of [-1, 1]) {
    const cx = S * 0.5 + sx * eyeDX + lx
    ctx.save()
    ctx.translate(cx, eyeY)
    ctx.scale(1, bl)
    ctx.lineWidth = 17
    if (traits.face === 'dot') {
      ctx.beginPath()
      ctx.ellipse(0, 0, 27, 30, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      ctx.beginPath()
      ctx.ellipse(-8, -9, 7, 8, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = ink
    } else if (traits.face === 'x') {
      ctx.beginPath()
      ctx.moveTo(-24, -24); ctx.lineTo(24, 24)
      ctx.moveTo(-24, 24); ctx.lineTo(24, -24)
      ctx.stroke()
    } else if (traits.face === 'happy') {
      ctx.beginPath()
      ctx.arc(0, 12, 27, Math.PI * 1.15, Math.PI * 1.85)
      ctx.stroke()
    } else if (traits.face === 'angry') {
      ctx.beginPath()
      ctx.moveTo(sx * -26, sx * -16)
      ctx.lineTo(sx * 26, sx * 10)
      ctx.stroke()
    } else {
      ctx.beginPath()
      ctx.ellipse(0, 0, 19, 42, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  const mY = S * 0.67 + ly * 0.6
  const mX = S * 0.5 + lx * 0.7
  ctx.lineWidth = 15
  if (traits.mouth === 'grin') {
    ctx.beginPath()
    ctx.arc(mX, mY - 26, 46, Math.PI * 0.2, Math.PI * 0.8)
    ctx.stroke()
  } else if (traits.mouth === 'stitch') {
    ctx.beginPath()
    ctx.moveTo(mX - 62, mY); ctx.lineTo(mX + 62, mY)
    ctx.stroke()
    ctx.lineWidth = 11
    for (let i = 0; i < 4; i++) {
      const x = mX - 46 + i * 31
      ctx.beginPath()
      ctx.moveTo(x, mY - 15); ctx.lineTo(x, mY + 15)
      ctx.stroke()
    }
  } else if (traits.mouth === 'zig') {
    ctx.beginPath()
    for (let i = 0; i <= 6; i++) {
      const x = mX - 57 + i * 19
      const y = mY + (i % 2 === 0 ? -10 : 10)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

// ── Materials. ──

const MAPS = { leather: null as THREE.DataTexture | null, quilt: null as THREE.DataTexture | null }

function bodyMaterial(traits: BotTraits): THREE.MeshPhysicalMaterial {
  const color = new THREE.Color(traits.color)
  const m = new THREE.MeshPhysicalMaterial({ color })
  switch (traits.material) {
    case 'ceramic':
      m.roughness = 0.22
      m.clearcoat = 1
      m.clearcoatRoughness = 0.16
      break
    case 'leather': {
      if (!MAPS.leather) MAPS.leather = leatherNormal()
      m.roughness = 0.72
      m.normalMap = MAPS.leather
      m.normalScale = new THREE.Vector2(1.5, 1.5)
      m.normalMap.repeat.set(2.4, 2.4)
      m.clearcoat = 0.22
      m.clearcoatRoughness = 0.55
      m.sheen = 0.3
      m.sheenRoughness = 0.6
      m.sheenColor = color.clone().multiplyScalar(0.6)
      break
    }
    case 'quilt': {
      if (!MAPS.quilt) MAPS.quilt = quiltNormal()
      m.roughness = 0.95
      m.normalMap = MAPS.quilt
      m.normalScale = new THREE.Vector2(2.4, 2.4)
      m.normalMap.repeat.set(1.6, 1.6)
      m.sheen = 1
      m.sheenRoughness = 0.42
      m.sheenColor = color.clone().lerp(new THREE.Color('#ffffff'), 0.35)
      break
    }
    case 'chrome':
      m.metalness = 1
      m.roughness = 0.14
      m.clearcoat = 0.6
      m.clearcoatRoughness = 0.1
      break
    case 'neon':
      m.color = new THREE.Color('#0b0f0c')
      m.emissive = color
      m.emissiveIntensity = 2.1
      m.roughness = 0.25
      m.clearcoat = 1
      m.clearcoatRoughness = 0.1
      break
  }
  return m
}

// ── The bot rig (meshes + soul-driven animation). ──

type Live = {
  blinkIn: number
  blinkPhase: number
  blinkCur: number
  look: [number, number]
  lookT: [number, number]
  lookIn: number
  hopAt: number
  t: number
}

function Bot({
  traits,
  dark,
  camYaw,
  live,
}: {
  traits: BotTraits
  dark: boolean
  camYaw: React.MutableRefObject<{ cur: number; tgt: number }>
  live: React.MutableRefObject<Live>
}) {
  const { scene, gl } = useThree()
  const root = useRef<THREE.Group>(null!)
  const bodyGrp = useRef<THREE.Group>(null!)
  const bodyMesh = useRef<THREE.Mesh>(null!)
  const glow = useRef<THREE.Sprite>(null!)

  // Image-based lighting: the classic studio room, PMREM-filtered.
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = env.texture
    return () => {
      scene.environment = null
      env.texture.dispose()
      pmrem.dispose()
    }
  }, [scene, gl])

  // Geometries (unit, scaled per trait) and static materials.
  const geo = useMemo(
    () => ({
      body: new RoundedBoxGeometry(1, 1, 1, 5, 0.17),
      foot: new RoundedBoxGeometry(1, 1, 1, 5, 0.32),
      arm: new RoundedBoxGeometry(1, 1, 1, 4, 0.4),
      stem: new THREE.CylinderGeometry(2.4, 2.4, 30, 12),
      knob: new THREE.SphereGeometry(6, 18, 14),
      horn: new THREE.ConeGeometry(5, 22, 14),
    }),
    [],
  )
  const bodyMat = useMemo(() => bodyMaterial(traits), [traits.material, traits.color]) // eslint-disable-line react-hooks/exhaustive-deps
  const footMat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(traits.foot) })
    m.roughness = 0.55
    m.clearcoat = 0.5
    m.clearcoatRoughness = 0.35
    m.sheen = 0.4
    m.sheenColor = new THREE.Color(traits.foot).lerp(new THREE.Color('#ffffff'), 0.4)
    return m
  }, [traits.foot])
  const darkPart = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#2a2a2f'),
        roughness: 0.4,
        metalness: 0.35,
        clearcoat: 0.6,
      }),
    [],
  )

  // The face: a canvas texture on a sticker plane.
  const face = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 512
    const ctx = canvas.getContext('2d')!
    const tex = new THREE.CanvasTexture(canvas)
    tex.anisotropy = 4
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    return { canvas, ctx, tex, mat }
  }, [])

  const glowTex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,0.9)')
    g.addColorStop(0.35, 'rgba(255,255,255,0.28)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05)
    const L = live.current
    const soul = SOULS[traits.soul]
    L.t += dt

    // Body proportions ease between trait shapes.
    const half =
      traits.body === 'tall' ? [43, 58, 40] : traits.body === 'wide' ? [60, 38, 44] : [52, 46, 42]
    const f = 1 - Math.exp(-12 * dt)
    const bm = bodyMesh.current
    bm.scale.x += (half[0] * 2 - bm.scale.x) * f
    bm.scale.y += (half[1] * 2 - bm.scale.y) * f
    bm.scale.z += (half[2] * 2 - bm.scale.z) * f

    // Soul idle: bob, breath, hop with squash-and-stretch.
    const since = L.t - L.hopAt
    let jump = 0
    let squash = 1
    if (since < 1.1) {
      const dur = soul.hop === 'slow' ? 1.05 : soul.hop === 'double' ? 0.95 : 0.7
      const pr = Math.min(since / dur, 1)
      const amp = soul.hop === 'reluctant' ? 14 : soul.hop === 'slow' ? 26 : 32
      jump = Math.sin(Math.PI * pr) * amp
      if (soul.hop === 'double' && pr > 0.55)
        jump += Math.sin(Math.PI * ((pr - 0.55) / 0.45)) * amp * 0.55
      squash = 1 - 0.18 * Math.sin(Math.PI * Math.min(pr * 3, 1)) + 0.0055 * jump
    }
    const bob = soul.bobAmp * Math.sin((L.t * Math.PI * 2) / soul.bobT) + jump
    const breath = 1 + 0.012 * Math.sin((L.t * Math.PI * 2) / soul.bobT)
    const g = bodyGrp.current
    g.position.y = bob
    g.scale.set(1 / Math.sqrt(squash), squash * breath, 1 / Math.sqrt(squash))

    // Blink + gaze, soul-paced.
    L.blinkIn -= dt
    if (L.blinkIn <= 0 && L.blinkPhase < 0) {
      L.blinkPhase = 0
      L.blinkIn = soul.blinkEvery[0] + Math.random() * (soul.blinkEvery[1] - soul.blinkEvery[0])
    }
    let openness = soul.open
    if (L.blinkPhase >= 0) {
      L.blinkPhase += dt
      const p = L.blinkPhase / soul.blinkDur
      if (p >= 1) L.blinkPhase = -1
      else openness = Math.max(0.1, Math.abs(1 - 2 * p)) * soul.open
    }
    L.blinkCur += (openness - L.blinkCur) * (1 - Math.exp(-26 * dt))
    L.lookIn -= dt
    if (L.lookIn <= 0) {
      L.lookT = [(Math.random() - 0.5) * 0.55, (Math.random() - 0.5) * 0.3]
      L.lookIn = soul.lookEvery[0] + Math.random() * (soul.lookEvery[1] - soul.lookEvery[0])
    }
    const lf = 1 - Math.exp(-10 * dt)
    L.look[0] += (L.lookT[0] - L.look[0]) * lf
    L.look[1] += (L.lookT[1] - L.look[1]) * lf

    drawFace(face.ctx, traits, L.blinkCur * SOULS[traits.soul].eyeH, L.look)
    face.tex.needsUpdate = true

    // Drag yaw + a soft turntable sway; neon halo breathes.
    const c = camYaw.current
    c.cur += (c.tgt - c.cur) * (1 - Math.exp(-10 * dt))
    root.current.rotation.y = c.cur + 0.1 * Math.sin(L.t * 0.4)
    if (glow.current) {
      const on = traits.material === 'neon' ? 1 : 0
      const mat = glow.current.material as THREE.SpriteMaterial
      mat.opacity += (on * (dark ? 0.75 : 0.35) - mat.opacity) * f
      mat.color.set(traits.color)
      const s = 300 + 14 * Math.sin(L.t * 2.2)
      glow.current.scale.set(s, s, 1)
      glow.current.position.y = bob + 10
    }

    // Scene mood.
    scene.environmentIntensity +=
      ((dark ? 0.5 : 1.0) - scene.environmentIntensity) * (1 - Math.exp(-6 * dt))
  })

  const half =
    traits.body === 'tall' ? [43, 58, 40] : traits.body === 'wide' ? [60, 38, 44] : [52, 46, 42]

  return (
    <>
      {/* Studio lights. */}
      <directionalLight
        position={[-170, 300, 240]}
        intensity={dark ? 1.6 : 2.6}
        color="#fff4e4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-radius={16}
        shadow-camera-left={-180}
        shadow-camera-right={180}
        shadow-camera-top={200}
        shadow-camera-bottom={-140}
        shadow-camera-near={50}
        shadow-camera-far={900}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[160, 120, -240]} intensity={dark ? 1.2 : 0.9} color="#ffd9b8" />
      <directionalLight position={[220, 40, 180]} intensity={0.35} color="#bcc8ff" />

      {/* Shadow catcher. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -86, 0]} receiveShadow>
        <planeGeometry args={[900, 900]} />
        <shadowMaterial transparent opacity={dark ? 0.5 : 0.3} />
      </mesh>

      <group ref={root}>
        {/* Rubber foot. */}
        <mesh
          geometry={geo.foot}
          material={footMat}
          position={[0, -64, 0]}
          scale={[half[0] * 1.64, 34, half[2] * 1.5]}
          castShadow
          receiveShadow
        />

        <group ref={bodyGrp} position={[0, 0, 0]}>
          {/* Body. */}
          <mesh ref={bodyMesh} geometry={geo.body} material={bodyMat} position={[0, 4, 0]} castShadow receiveShadow />
          {/* Face sticker, just off the front surface. */}
          <mesh
            material={face.mat}
            position={[0, 6, half[2] + 1.6]}
            scale={[half[0] * 1.78, half[1] * 1.78, 1]}
          >
            <planeGeometry args={[1, 1]} />
          </mesh>
          {/* Arms. */}
          <mesh geometry={geo.arm} material={bodyMat} position={[-(half[0] + 8), -4, 0]} scale={[13, 34, 24]} castShadow />
          <mesh geometry={geo.arm} material={bodyMat} position={[half[0] + 8, -4, 0]} scale={[13, 34, 24]} castShadow />
          {/* Topper. */}
          {traits.topper === 'antenna' && (
            <group position={[0, half[1] + 4, 0]}>
              <mesh geometry={geo.stem} material={darkPart} position={[0, 12, 0]} castShadow />
              <mesh geometry={geo.knob} material={darkPart} position={[0, 30, 0]} castShadow />
            </group>
          )}
          {traits.topper === 'horns' && (
            <group position={[0, half[1] + 2, 0]}>
              <mesh geometry={geo.horn} material={darkPart} position={[-half[0] * 0.55, 8, 0]} rotation={[0, 0, 0.3]} castShadow />
              <mesh geometry={geo.horn} material={darkPart} position={[half[0] * 0.55, 8, 0]} rotation={[0, 0, -0.3]} castShadow />
            </group>
          )}
        </group>

        {/* Neon halo. */}
        <sprite ref={glow} position={[0, 10, -30]}>
          <spriteMaterial
            map={glowTex}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>
    </>
  )
}

// ── Customizer chrome. ──

function Chip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
        on
          ? 'border-transparent bg-[#1c1c1e] text-white'
          : 'border-black/10 bg-white text-[#1c1c1e] hover:border-black/30'
      }`}
    >
      {label}
    </button>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[10px] font-medium tracking-[0.1em] uppercase text-ink-tertiary">
        {title}
      </span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

function Swatches({
  colors,
  value,
  onPick,
}: {
  colors: string[]
  value: string
  onPick: (c: string) => void
}) {
  return (
    <>
      {colors.map((c) => (
        <button
          key={c}
          onClick={() => onPick(c)}
          className={`h-7 w-7 rounded-full border transition-transform ${
            value === c ? 'scale-110 border-[#1c1c1e]' : 'border-black/10 hover:scale-105'
          }`}
          style={{ background: c }}
          aria-label={c}
        />
      ))}
    </>
  )
}

// ── The prototype. ──

export function AtomBotMaker() {
  const [traits, setTraits] = useState<BotTraits>(DEFAULT_TRAITS)
  const [dark, setDark] = useState(false)
  const camYaw = useRef({ cur: 0, tgt: 0 })
  const live = useRef<Live>({
    blinkIn: 1.4,
    blinkPhase: -1,
    blinkCur: 1,
    look: [0, 0],
    lookT: [0, 0],
    lookIn: 1.2,
    hopAt: -10,
    t: 0,
  })
  const drag = useRef<{ x: number; moved: boolean } | null>(null)

  const set = <K extends keyof BotTraits>(k: K, v: BotTraits[K]) =>
    setTraits((t) => ({ ...t, [k]: v }))

  const panel = (
    <aside className="fixed left-10 top-1/2 z-20 hidden w-[280px] -translate-y-1/2 lg:block">
      <div className="flex max-h-[84vh] flex-col gap-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.35)]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-medium tracking-[0.1em] uppercase text-ink-tertiary">
            Bot maker · parts
          </span>
          <button
            onClick={() => setDark((d) => !d)}
            className="rounded-full border border-black/10 px-3 py-1 text-[11px] font-medium text-[#1c1c1e] hover:border-black/30"
          >
            {dark ? 'Light' : 'Dark'}
          </button>
        </div>

        <Section title="Body">
          {(['cube', 'tall', 'wide'] as const).map((b) => (
            <Chip key={b} on={traits.body === b} label={b} onClick={() => set('body', b)} />
          ))}
        </Section>
        <Section title="Material">
          {(['ceramic', 'leather', 'quilt', 'chrome', 'neon'] as const).map((b) => (
            <Chip key={b} on={traits.material === b} label={b} onClick={() => set('material', b)} />
          ))}
        </Section>
        <Section title="Color">
          <Swatches colors={BODY_COLORS} value={traits.color} onPick={(c) => set('color', c)} />
        </Section>
        <Section title="Foot">
          <Swatches colors={FOOT_COLORS} value={traits.foot} onPick={(c) => set('foot', c)} />
        </Section>
        <Section title="Eyes">
          {(['dot', 'x', 'happy', 'angry', 'mime'] as const).map((b) => (
            <Chip key={b} on={traits.face === b} label={b} onClick={() => set('face', b)} />
          ))}
        </Section>
        <Section title="Mouth">
          {(['stitch', 'grin', 'zig', 'none'] as const).map((b) => (
            <Chip key={b} on={traits.mouth === b} label={b} onClick={() => set('mouth', b)} />
          ))}
        </Section>
        <Section title="Topper">
          {(['antenna', 'horns', 'none'] as const).map((b) => (
            <Chip key={b} on={traits.topper === b} label={b} onClick={() => set('topper', b)} />
          ))}
        </Section>
        <Section title="Personality">
          {(['chill', 'hyper', 'sleepy', 'grumpy'] as const).map((b) => (
            <Chip key={b} on={traits.soul === b} label={b} onClick={() => set('soul', b)} />
          ))}
        </Section>

        <button
          onClick={() => setTraits(shuffle())}
          className="mt-1 rounded-full bg-[#1c1c1e] px-4 py-2.5 text-[13px] font-medium text-white transition-transform hover:scale-[1.02] active:scale-95"
        >
          Shuffle
        </button>
        <p className="text-[11px] leading-relaxed text-ink-tertiary">
          Drag the stage to orbit. Tap the bot — its personality decides the
          reaction. Every shuffle is a new adoptable.
        </p>
      </div>
    </aside>
  )

  return (
    <div
      className="absolute inset-0 overflow-hidden transition-colors duration-500"
      style={{ background: dark ? '#0b0b0e' : '#f1ece4' }}
    >
      {/* Studio backdrop falloff. */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: dark
            ? 'radial-gradient(95% 65% at 50% 36%, rgba(72,72,90,0.35) 0%, transparent 72%)'
            : 'radial-gradient(95% 65% at 50% 36%, rgba(255,255,255,0.85) 0%, transparent 72%)',
        }}
      />

      <div
        className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, moved: false }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          const dx = e.clientX - drag.current.x
          if (Math.abs(dx) > 2) drag.current.moved = true
          camYaw.current.tgt += dx * 0.009
          drag.current.x = e.clientX
        }}
        onPointerUp={() => {
          if (drag.current && !drag.current.moved) live.current.hopAt = live.current.t
          drag.current = null
        }}
        onPointerCancel={() => (drag.current = null)}
      >
        <Canvas
          shadows
          camera={{ fov: 24, position: [0, 80, 1180], near: 10, far: 3200 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl, camera }) => {
            gl.setClearColor(0x000000, 0)
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.12
            gl.shadowMap.type = THREE.PCFSoftShadowMap
            camera.lookAt(0, -10, 0)
          }}
          className="absolute inset-0"
          style={{ top: '-8%' }}
        >
          <Bot traits={traits} dark={dark} camYaw={camYaw} live={live} />
        </Canvas>
      </div>

      {/* Name tag. */}
      <div className="pointer-events-none absolute inset-x-0 top-[62%] flex flex-col items-center gap-1.5">
        <span
          className="text-[22px] font-medium tracking-[-0.01em] transition-colors duration-500"
          style={{ color: dark ? 'rgba(243,239,231,0.95)' : '#1c1c1e' }}
        >
          {botName(traits)}
        </span>
        <span
          className="text-[11px] tracking-[0.14em] uppercase transition-colors duration-500"
          style={{ color: dark ? 'rgba(243,239,231,0.35)' : 'rgba(28,28,30,0.4)' }}
        >
          Looking for a cozy home
        </span>
      </div>

      {createPortal(panel, document.body)}
    </div>
  )
}
