/**
 * The pop — the restaurant celebration hero, staged as a LEAD-IN.
 *
 * The bottle is OURS: a lathe profile (glass is a solid of revolution)
 * in near-black plum glass under a RoomEnvironment reflection map — the
 * room's aesthetic, not a product shot. No scene file, no runtime, no
 * fallback path. The choreography is app-owned: the bottle and cork are
 * driven per-frame against WINE_T.
 *
 * The act: the bottle descends onto the table and seats with a weighty
 * glassy settle, its label slowly turning. The tension builds — the
 * bottle TREMBLES, harder and harder, the cork creeping up out of the
 * neck. The POP is the confirmation: a flash and sparks burst from the
 * mouth, the bottle kicks with the recoil — and the cork flies AT YOU,
 * tumbling up through the air, growing from a speck to the badge,
 * resolving face-on. Its muselet plaque — the circular metal medal a
 * champagne cork actually carries — SEATS into the badge's home with a
 * thunk: the evening's token, delivered by the act. The bottle falls
 * out of focus behind it (pushed into the dark and dissolved in-scene,
 * so the flying cork stays crisp), the ring sweeps in around the seated
 * medal, the evening's light leaks around its edge (RingGlow), and 2E's
 * check draws at its center.
 *
 * The badge is not an abstraction that replaces the bottle — it is a
 * piece OF the bottle. The act's survivor is the object's own circle.
 *
 * Layers, back to front: r3f canvas (bottle + cork; the cork hands off
 * to the DOM plaque at landing) → the badge (glow, plaque, ring, check
 * — persists) → the burst (flash, shockwave, sparks).
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { luminous, RingGlow } from './RingGlow'
import {
  bottleFadeP,
  bottleRecedeP,
  bottleY,
  corkCreep,
  corkFlightP,
  driftAngle,
  recoil,
  sceneNow,
  settleRock,
  shiver,
  WINE_EASE as EASE,
  WINE_T as T,
} from './wineTimeline'

/** The hero's px box — full for the act, collapsed once it resolves. */
const W = 340
const ACT_H = 400
const H_END = 224

/** The bottle's center in the act canvas (it renders centered). */
const BOTTLE_CX = W / 2
const BOTTLE_CY = ACT_H / 2

/** The badge: the plaque's home. */
const LINE_R = 88
const LINE_C = 2 * Math.PI * LINE_R
const BADGE = 200
const BADGE_C = BADGE / 2

/** The evening's palette — wine rose, candle amber, dusk plum. */
export const WINE_GLOW = ['#c23a5e', '#e8a05c', '#8b5fd6']

const DEG = Math.PI / 180

/** Bottle metrics in scene units (body radius = 1 before slimming). */
const BOTTLE_H = 5.56
const BASE_Y = -BOTTLE_H / 2
/** The label faces the camera (cylinder u=0 faces +z; the paper is
    drawn around u=0.5). */
const LABEL_FACE = Math.PI

/** The camera, shared by the scene and the burst's px math. */
const CAM_Z = 20
const FOV = 26
/** Pixels per scene unit on the bottle's plane. */
const PXU = ACT_H / (2 * CAM_Z * Math.tan((FOV / 2) * DEG))

/** The mouth of the bottle in act px — where the pop happens. */
const MOUTH_Y = BOTTLE_CY - (BOTTLE_H / 2) * PXU

/** The cork's center height above the bottle's base (scene units). */
const CORK_ARM = 5.8
/** The flight path: a quadratic bezier. The cork leaves an UPRIGHT
    bottle, so it must leave along the bottle's axis — up off the neck,
    over an apex, then down at the lens. The control point carries the
    launch direction (high, barely forward); the end sits on the
    camera's center ray, close enough that the plaque face projects to
    the badge's 176px. */
const CORK_FROM = new THREE.Vector3(0, BASE_Y + CORK_ARM + 0.24, 0)
const CORK_CTRL = new THREE.Vector3(0, 4.5, 4.2)
const CORK_LAND = new THREE.Vector3(0, 0.91, 16.49)

type Clock0 = { t0: number }

// ── The glass: a champagne-sloped profile, lathed ─────────────────────────
/** Slimness: every radius scaled so the bottle reads bottle, not flagon. */
const SLIM = 0.78

function bottleProfile() {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.82 * SLIM, 0),
    new THREE.Vector2(SLIM, 0.16),
    new THREE.Vector2(SLIM, 3.3),
  ]
  // The shoulder: a cosine blend from the body to the neck.
  for (let i = 1; i <= 12; i++) {
    const p = i / 12
    const r = (0.31 + (1 - 0.31) * (0.5 + 0.5 * Math.cos(Math.PI * p))) * SLIM
    pts.push(new THREE.Vector2(r, 3.3 + 1.15 * p))
  }
  pts.push(
    new THREE.Vector2(0.31 * SLIM, 5.35),
    new THREE.Vector2(0.36 * SLIM, 5.38),
    new THREE.Vector2(0.36 * SLIM, 5.54),
    new THREE.Vector2(0.3 * SLIM, 5.56),
    new THREE.Vector2(0.01, 5.56),
  )
  return pts
}

// ── The label: paper drawn on a canvas, wrapped a third of the way ───────
function labelTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const g = c.getContext('2d')!
  // The paper: u 0.32–0.68 — the band's far side stays transparent. Dark
  // plum paper, lifted type: the room's palette, not a product shot.
  const x0 = 1024 * 0.32
  const lw = 1024 * 0.36
  g.fillStyle = '#241c30'
  g.fillRect(x0, 10, lw, 492)
  // A double rule frame.
  g.strokeStyle = '#cfc3e4'
  g.lineWidth = 3
  g.strokeRect(x0 + 26, 34, lw - 52, 444)
  g.lineWidth = 1.5
  g.strokeRect(x0 + 36, 44, lw - 72, 424)
  // The mark — kept well inside the paper; the wrap curves the edges away.
  g.fillStyle = '#cfc3e4'
  g.textAlign = 'center'
  g.font = '600 15px Georgia, serif'
  g.fillText('GRAND VIN DE', x0 + lw / 2, 150)
  g.font = '700 42px Georgia, serif'
  g.fillText('VALETTE', x0 + lw / 2, 256)
  g.font = '600 14px Georgia, serif'
  g.fillText('· 2019 ·', x0 + lw / 2, 324)
  g.fillRect(x0 + lw / 2 - 54, 368, 108, 2)
  const tex = new THREE.CanvasTexture(c)
  tex.anisotropy = 8
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// ── The reflections: RoomEnvironment, the traveling light's source ───────
function Env() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    return () => {
      scene.environment = null
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

// ── The bottle, driven frame by frame against the clock ──────────────────
function Bottle({ t0 }: Clock0) {
  const group = useRef<THREE.Group>(null!)
  const glassMat = useRef<THREE.MeshPhysicalMaterial>(null!)
  const foilMat = useRef<THREE.MeshStandardMaterial>(null!)
  const labelMat = useRef<THREE.MeshStandardMaterial>(null!)
  const spin = useRef<THREE.Group>(null!)
  const label = useMemo(labelTexture, [])
  const profile = useMemo(bottleProfile, [])

  useFrame(() => {
    const t = sceneNow(t0)
    // The act is over once the dissolve completes — hold the last pose.
    if (t > T.land + 0.8) return
    group.current.position.y = BASE_Y + bottleY(t) + recoil(t)
    group.current.rotation.z = (settleRock(t) + shiver(t)) * DEG
    spin.current.rotation.y = LABEL_FACE + driftAngle(t) * DEG
    // The focus pull: pushed into the dark, then dissolved — in-scene,
    // so the flying cork stays crisp above it.
    group.current.position.z = -5 * bottleRecedeP(t)
    const o = 1 - bottleFadeP(t)
    glassMat.current.opacity = o
    foilMat.current.opacity = o
    labelMat.current.opacity = o
  })

  return (
    <group ref={group} position={[0, BASE_Y, 0]}>
      <group ref={spin} rotation={[0, LABEL_FACE, 0]}>
        {/* The glass — near-black plum, the room's own material. */}
        <mesh>
          <latheGeometry args={[profile, 72]} />
          <meshPhysicalMaterial
            ref={glassMat}
            color="#1b1526"
            roughness={0.05}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.07}
            envMapIntensity={1.15}
            transparent
          />
        </mesh>
        {/* The foil collar — plum metal, ending below the lip so the
            cork reads. */}
        <mesh position={[0, 4.9, 0]}>
          <cylinderGeometry args={[0.36 * SLIM, 0.33 * SLIM, 1.2, 48]} />
          <meshStandardMaterial
            ref={foilMat}
            color="#43274a"
            metalness={0.78}
            roughness={0.3}
            envMapIntensity={1.1}
            transparent
          />
        </mesh>
        {/* The label — paper on one side, the far side transparent. */}
        <mesh position={[0, 1.78, 0]}>
          <cylinderGeometry args={[SLIM + 0.025, SLIM + 0.025, 1.55, 72, 1, true]} />
          <meshStandardMaterial
            ref={labelMat}
            map={label}
            transparent
            roughness={0.65}
            metalness={0}
          />
        </mesh>
      </group>
    </group>
  )
}

// ── The cork: rides the trembling bottle, then flies AT the camera ───────
// Its meshes are centered on the group origin so the flight tumble is
// tight. Pre-pop it tracks the bottle's base-pivot rock in closed form.
function Cork({ t0 }: Clock0) {
  const group = useRef<THREE.Group>(null!)

  useFrame(() => {
    const g = group.current
    const t = sceneNow(t0)
    if (t > T.land + 0.1) {
      g.visible = false
      return
    }
    if (t < T.beat) {
      // Stuck in the neck: swing with the bottle's rock, creep with the
      // pressure, turn with the label.
      const a = (settleRock(t) + shiver(t)) * DEG
      const baseY = BASE_Y + bottleY(t) + recoil(t)
      g.position.set(-Math.sin(a) * CORK_ARM, baseY + Math.cos(a) * CORK_ARM + corkCreep(t), 0)
      g.rotation.set(0, (LABEL_FACE + driftAngle(t)) * DEG, a)
    } else {
      // The flight: the bezier — up along the bottle's axis, over the
      // apex, down at the lens — tumbling exactly to face-on
      // (810° ≡ 90°: +y → +z).
      const p = corkFlightP(t)
      const q = 1 - p
      g.position.set(
        q * q * CORK_FROM.x + 2 * p * q * CORK_CTRL.x + p * p * CORK_LAND.x,
        q * q * CORK_FROM.y + 2 * p * q * CORK_CTRL.y + p * p * CORK_LAND.y,
        q * q * CORK_FROM.z + 2 * p * q * CORK_CTRL.z + p * p * CORK_LAND.z,
      )
      g.rotation.set(810 * p * DEG, 420 * p * DEG, 0)
    }
  })

  return (
    <group ref={group} position={[0, BASE_Y + CORK_ARM, 0]}>
      {/* The shaft, the bulb, the crown — warm cork. */}
      <mesh position={[0, -0.18, 0]}>
        <cylinderGeometry args={[0.3 * SLIM, 0.28 * SLIM, 0.3, 32]} />
        <meshStandardMaterial color="#c9a876" roughness={0.75} metalness={0} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.44 * SLIM, 0.36 * SLIM, 0.3, 32]} />
        <meshStandardMaterial color="#bd9a6b" roughness={0.75} metalness={0} />
      </mesh>
      <mesh position={[0, 0.25, 0]} scale={[1, 0.45, 1]}>
        <sphereGeometry args={[0.44 * SLIM, 32, 16]} />
        <meshStandardMaterial color="#bd9a6b" roughness={0.75} metalness={0} />
      </mesh>
      {/* The muselet plaque riding the crown — the medal that lands. */}
      <mesh position={[0, 0.31, 0]}>
        <cylinderGeometry args={[0.42 * SLIM, 0.42 * SLIM, 0.05, 48]} />
        <meshStandardMaterial
          color="#3a2b4a"
          metalness={0.85}
          roughness={0.32}
          envMapIntensity={1.35}
        />
      </mesh>
      <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.34 * SLIM, 0.016, 10, 48]} />
        <meshStandardMaterial color="#8674a0" metalness={0.9} roughness={0.28} />
      </mesh>
    </group>
  )
}

// ── The burst: the pop's emitted light — flash, shockwave, sparks ────────
/** Deterministic spark fan: mostly upward, the evening's colors. */
const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const ang = (-90 + (i / 13 - 0.5) * 230) * DEG
  const dist = 64 + ((i * 37) % 52)
  return {
    dx: Math.cos(ang) * dist,
    dy: Math.sin(ang) * dist - 26,
    dur: 0.55 + ((i * 13) % 28) / 100,
    size: 4 + ((i * 7) % 3),
    delay: ((i * 11) % 8) / 100,
  }
})

function Burst() {
  const [a, b, c] = useMemo(() => {
    const lum = luminous(WINE_GLOW)
    return [lum[0], lum[1 % lum.length], lum[2 % lum.length]]
  }, [])
  const colors = ['#ffffff', a, b, c]

  return (
    <div
      className="pointer-events-none absolute"
      style={{ left: BOTTLE_CX, top: MOUTH_Y, width: 0, height: 0 }}
    >
      {/* The flash at the mouth. */}
      <motion.div
        className="absolute"
        style={{
          left: -44,
          top: -44,
          width: 88,
          height: 88,
          borderRadius: '50%',
          background: `radial-gradient(circle, #fff 0%, ${b}cc 34%, transparent 70%)`,
          mixBlendMode: 'screen',
          filter: 'blur(2px)',
        }}
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{
          opacity: [0, 1, 0],
          scale: [0.3, 1.7, 2.1],
          transition: { delay: T.beat, duration: 0.45, times: [0, 0.25, 1], ease: 'easeOut' },
        }}
      />
      {/* The shockwave ring. */}
      <motion.div
        className="absolute rounded-full"
        style={{
          left: -22,
          top: -22,
          width: 44,
          height: 44,
          border: '2px solid rgba(255,255,255,0.8)',
          mixBlendMode: 'screen',
        }}
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{
          opacity: [0, 0.9, 0],
          scale: [0.3, 2.6, 3.4],
          transition: { delay: T.beat, duration: 0.55, times: [0, 0.3, 1], ease: 'easeOut' },
        }}
      />
      {/* The sparks — ballistic, sagging under gravity, gone in a breath. */}
      {SPARKS.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: -s.size / 2,
            top: -s.size / 2,
            width: s.size,
            height: s.size,
            background: colors[i % colors.length],
            boxShadow: `0 0 10px 2px ${colors[i % colors.length]}66`,
            mixBlendMode: 'screen',
          }}
          initial={{ opacity: 0, x: 0, y: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: [0, s.dx * 0.7, s.dx],
            y: [0, s.dy * 0.75, s.dy + 30],
            scale: [1, 1, 0.5],
            transition: {
              delay: T.beat + s.delay,
              duration: s.dur,
              times: [0, 0.15, 0.6, 1],
              ease: 'easeOut',
            },
          }}
        />
      ))}
    </div>
  )
}

// ── The check: 2E's exact check, drawn at the medal's center ─────────────
function BigCheck({ at }: { at: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <motion.svg
        width="96"
        height="96"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ filter: 'drop-shadow(0 0 14px rgba(255,255,255,0.3))' }}
        initial={{ opacity: 0, scale: 0.86 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: at, duration: 0.55, ease: EASE }}
      >
        <motion.path
          d="M5 12.5 10 17.5 19 7"
          stroke="#fff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: at + 0.05, duration: 0.6, ease: EASE }}
        />
      </motion.svg>
    </div>
  )
}

// ── The badge: the seated plaque, its ring, the glow ─────────────────────
function Badge({ t0, reduced }: { t0: number; reduced: boolean }) {
  // The medal seats with a thunk: overshoot, dip, rest.
  const plaqueIn = reduced
    ? { opacity: 1, scale: 1 }
    : {
        opacity: 1,
        scale: [1.08, 0.97, 1],
        transition: {
          delay: T.land,
          duration: 0.35,
          times: [0, 0.6, 1],
          ease: 'easeOut' as const,
          opacity: { delay: T.land, duration: 0.08 },
        },
      }

  return (
    <div className="absolute inset-0">
      {/* The evening's light, leaking around the medal — 2E's mesh motif. */}
      {!reduced && <RingGlow colors={WINE_GLOW} t0={t0} at={T.land} />}

      {/* The plaque — plum metal, embossed rim: the cork's own face,
          seated in the badge's home. */}
      <motion.div
        className="absolute rounded-full"
        style={{
          left: BADGE_C - LINE_R,
          top: BADGE_C - LINE_R,
          width: LINE_R * 2,
          height: LINE_R * 2,
          background: 'radial-gradient(circle at 50% 38%, #232323 0%, #121212 78%)',
          boxShadow: '0 0 0 1px rgba(255,255,255,0.16)',
        }}
        initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 1.08 }}
        animate={plaqueIn}
      />

      {/* The impact ripple — the landing's shockwave. */}
      {!reduced && (
        <motion.div
          className="absolute rounded-full"
          style={{
            left: BADGE_C - LINE_R - 4,
            top: BADGE_C - LINE_R - 4,
            width: (LINE_R + 4) * 2,
            height: (LINE_R + 4) * 2,
            border: '2px solid rgba(255,255,255,0.5)',
            mixBlendMode: 'screen',
          }}
          initial={{ opacity: 0, scale: 1 }}
          animate={{
            opacity: [0, 0.7, 0],
            scale: [1, 1.3, 1.5],
            transition: { delay: T.land, duration: 0.5, times: [0, 0.25, 1], ease: 'easeOut' },
          }}
        />
      )}

      {/* The ring — swept in around the seated medal. */}
      <svg
        className="absolute inset-0 size-full"
        viewBox={`0 0 ${BADGE} ${BADGE}`}
        fill="none"
        aria-hidden
      >
        <motion.circle
          cx={BADGE_C}
          cy={BADGE_C}
          r={LINE_R}
          stroke="rgba(255,255,255,0.55)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray={LINE_C}
          transform={`rotate(-90 ${BADGE_C} ${BADGE_C})`}
          initial={{ strokeDashoffset: reduced ? 0 : LINE_C }}
          animate={{ strokeDashoffset: 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : { delay: T.land + 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }
          }
        />
      </svg>

      <BigCheck at={reduced ? 0 : T.checkIn} />
    </div>
  )
}

// ── The hero ─────────────────────────────────────────────────────────────
export function WineSpin() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])

  // Reduced motion: the resting medal, no act.
  if (reduced) {
    return (
      <div className="relative shrink-0" style={{ width: W, height: H_END }}>
        <div
          className="absolute"
          style={{
            left: BOTTLE_CX - BADGE_C,
            top: H_END / 2 - BADGE_C,
            width: BADGE,
            height: BADGE,
          }}
        >
          <Badge t0={t0} reduced />
        </div>
      </div>
    )
  }

  // The hero's layout box holds its RESTING height from frame one — the
  // act plays in an overflow layer offset so the cork's landing point
  // coincides exactly with the badge's permanent center. Nothing in the
  // receipt's layout ever moves; the act happens, the layout was always
  // already true.
  const actTop = H_END / 2 - BOTTLE_CY

  return (
    <div className="relative shrink-0" style={{ width: W, height: H_END }}>
      {/* The 3D act — persists through the landing; the bottle recedes
          and dissolves in-scene, the cork hands off to the DOM plaque. */}
      <div
        className="pointer-events-none absolute left-0"
        style={{ width: W, height: ACT_H, top: actTop }}
      >
        {/* The bottle develops in from blur — the cloche's entrance. */}
        <motion.div
          className="absolute inset-0"
          style={{
            maskImage: 'radial-gradient(130% 130% at 50% 50%, black 58%, transparent 96%)',
            WebkitMaskImage: 'radial-gradient(130% 130% at 50% 50%, black 58%, transparent 96%)',
          }}
          initial={{ opacity: 0, filter: 'blur(12px)' }}
          animate={{
            opacity: 1,
            filter: 'blur(0px)',
            transition: { delay: T.surfaceDelay + 0.05, duration: 0.4, ease: EASE },
          }}
        >
          <Canvas
            className="size-full"
            camera={{ position: [0, 1.1, CAM_Z], fov: FOV }}
            gl={{ antialias: true, alpha: true }}
            dpr={[1.5, 2]}
            onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
          >
            <Env />
            <directionalLight position={[-4, 6, 6]} intensity={1.7} color="#cdd6ff" />
            <pointLight position={[3, 4, -4]} intensity={30} color="#8b5fd6" />
            <pointLight position={[-2.5, 1.5, 3.5]} intensity={8} color="#d95f80" />
            <Bottle t0={t0} />
            <Cork t0={t0} />
          </Canvas>
        </motion.div>
      </div>

      {/* The badge: the cork's plaque seated IN its permanent home — the
          act's survivor never has to move. */}
      <div
        className="pointer-events-none absolute"
        style={{
          left: BOTTLE_CX - BADGE_C,
          top: H_END / 2 - BADGE_C,
          width: BADGE,
          height: BADGE,
        }}
      >
        <Badge t0={t0} reduced={false} />
      </div>

      {/* The burst — the pop's emitted light, above everything. */}
      <div className="pointer-events-none absolute left-0" style={{ top: actTop }}>
        <Burst />
      </div>
    </div>
  )
}
