/**
 * The pop, MACRO — Cork Pop reframed as a close-up.
 *
 * Same act, same clock (WINE_T), different lens: the camera sits close
 * with its eye-line at the bottle's neck, so the bottle is HUGE —
 * only its shoulders and neck rise into the bottom half of the frame,
 * the body falling away off-screen. It rises up from below (a bottle
 * this big isn't set down, it's RAISED), seats with the glassy settle,
 * trembles at full width — and the pop happens right under the lens:
 * the cork leaps off the giant neck, over its apex, and lands as the
 * badge exactly where it always lands.
 *
 * All the scene math is re-derived for the close camera; the cork's
 * landing point sits on the camera's center ray at the distance where
 * the muselet plaque projects to the badge's 176px.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { luminous, RingGlow } from './RingGlow'
import { WINE_GLOW } from './WineSpin'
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
/** The act canvas runs TALL — centered on the badge's home (the
    camera's center ray IS the cork's landing point), its bottom edge
    reaching the device frame's bottom (badge center sits ~563px above
    it in the receipt layout; the receipt's overflow clips the rest).
    The bottle GROUNDS at the frame edge instead of fading out. */
const ACT_H = 1150
/** Wide enough for the bottle plus settle sway and spark spread. */
const ACT_W = 400
const H_END = 224

const BOTTLE_CX = W / 2

/** The badge: the plaque's home. */
const LINE_R = 88
const LINE_C = 2 * Math.PI * LINE_R
const BADGE = 200
const BADGE_C = BADGE / 2

const DEG = Math.PI / 180

/** Bottle metrics in scene units (unchanged from WineSpin). */
const BOTTLE_H = 5.56
const BASE_Y = -BOTTLE_H / 2
const LABEL_FACE = Math.PI

/** THE MACRO CAMERA: pulled back and aimed high, so the bottle sits
    in the frame's bottom THIRD — mouth ~290px below the badge's home,
    shoulders running off the device frame's bottom edge. The center
    ray (y = CAM_Y) is where the cork lands — the badge's home. */
const CAM_Z = 17
const CAM_Y = 4.75
const FOV = 26
const TAN = Math.tan((FOV / 2) * DEG)
/** px per scene unit on the bottle's plane (z = 0). */
const PXU = ACT_H / (2 * CAM_Z * TAN)

/** The mouth of the bottle in act px — where the pop happens. */
const MOUTH_Y = ACT_H / 2 + (CAM_Y - (BASE_Y + BOTTLE_H)) * PXU

/** The cork's center height above the bottle's base (scene units). */
const CORK_ARM = 5.8
/** The flight: up off the giant neck, over the apex, down at the lens.
    The land point sits ON the center ray (y = CAM_Y) at the distance
    where the plaque's 0.655u face projects to the badge's 176px:
    D = ACT_H / (2·tan(fov/2)·ppu) with ppu = 176 / 0.655. */
const LAND_D = ACT_H / (2 * TAN * (176 / 0.655))
const CORK_FROM = new THREE.Vector3(0, BASE_Y + CORK_ARM + 0.24, 0)
/** The arc: launched from the low mouth, the apex rises ~180px above
    the badge's home (device top is ~287px above it), then settles
    down onto the center ray. */
const CORK_CTRL = new THREE.Vector3(0, 8.0, 2.0)
const CORK_LAND = new THREE.Vector3(0, CAM_Y, CAM_Z - LAND_D)

type Clock0 = { t0: number }

/** The macro entrance: a bottle this size is RAISED into frame, not
    set down — the same descent curve, mirrored below the seat. */
const riseY = (t: number) => -bottleY(t)

// ── The glass: identical profile to WineSpin, lathed ──────────────────────
const SLIM = 0.78

function bottleProfile() {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.82 * SLIM, 0),
    new THREE.Vector2(SLIM, 0.16),
    new THREE.Vector2(SLIM, 3.3),
  ]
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
  const spin = useRef<THREE.Group>(null!)
  const profile = useMemo(bottleProfile, [])

  useFrame(() => {
    const t = sceneNow(t0)
    if (t > T.land + 0.8) return
    group.current.position.y = BASE_Y + riseY(t) + recoil(t)
    group.current.rotation.z = (settleRock(t) + shiver(t)) * DEG
    spin.current.rotation.y = LABEL_FACE + driftAngle(t) * DEG
    group.current.position.z = -5 * bottleRecedeP(t)
    const o = 1 - bottleFadeP(t)
    glassMat.current.opacity = o
    foilMat.current.opacity = o
  })

  return (
    <group ref={group} position={[0, BASE_Y, 0]}>
      <group ref={spin} rotation={[0, LABEL_FACE, 0]}>
        {/* The glass — near-black plum. This close, the glass IS the
            set; no label (it lives below the frame anyway). */}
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
        {/* The foil collar — plum metal, huge in this frame. */}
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
      </group>
    </group>
  )
}

// ── The cork: rides the trembling giant, then flies AT the camera ────────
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
      const a = (settleRock(t) + shiver(t)) * DEG
      const baseY = BASE_Y + riseY(t) + recoil(t)
      g.position.set(-Math.sin(a) * CORK_ARM, baseY + Math.cos(a) * CORK_ARM + corkCreep(t), 0)
      g.rotation.set(0, (LABEL_FACE + driftAngle(t)) * DEG, a)
    } else {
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

// ── The burst: scaled up — the mouth is 3× bigger in this frame ──────────
const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const ang = (-90 + (i / 13 - 0.5) * 230) * DEG
  const dist = (64 + ((i * 37) % 52)) * 1.6
  return {
    dx: Math.cos(ang) * dist,
    dy: Math.sin(ang) * dist - 42,
    dur: 0.55 + ((i * 13) % 28) / 100,
    size: 5 + ((i * 7) % 4),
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
      {/* The flash at the mouth — macro-sized. */}
      <motion.div
        className="absolute"
        style={{
          left: -80,
          top: -80,
          width: 160,
          height: 160,
          borderRadius: '50%',
          background: `radial-gradient(circle, #fff 0%, ${b}cc 34%, transparent 70%)`,
          mixBlendMode: 'screen',
          filter: 'blur(3px)',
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
          left: -38,
          top: -38,
          width: 76,
          height: 76,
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
      {/* The sparks — ballistic, sagging under gravity. */}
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
            y: [0, s.dy * 0.75, s.dy + 40],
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
      {!reduced && <RingGlow colors={WINE_GLOW} t0={t0} at={T.land} />}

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
export function WineSpinMacro() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])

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

  // The act layer is centered on the badge's home (the camera's center
  // ray IS the landing point), running tall below it so the giant
  // bottle can rise through the receipt's lower half.
  const actTop = H_END / 2 - ACT_H / 2

  return (
    <div className="relative shrink-0" style={{ width: W, height: H_END }}>
      <div
        className="pointer-events-none absolute"
        style={{ left: (W - ACT_W) / 2, width: ACT_W, height: ACT_H, top: actTop }}
      >
        {/* Develop in from blur. No fade-out mask: the bottle runs to
            the canvas bottom, which sits at the device frame's edge —
            the frame itself grounds it. */}
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, filter: 'blur(12px)' }}
          animate={{
            opacity: 1,
            filter: 'blur(0px)',
            transition: { delay: T.surfaceDelay + 0.05, duration: 0.4, ease: EASE },
          }}
        >
          <Canvas
            className="size-full"
            camera={{ position: [0, CAM_Y, CAM_Z], fov: FOV }}
            gl={{ antialias: true, alpha: true }}
            dpr={[1.5, 2]}
            onCreated={({ camera }) => camera.lookAt(0, CAM_Y, 0)}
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

      <div className="pointer-events-none absolute left-0" style={{ top: actTop }}>
        <Burst />
      </div>
    </div>
  )
}
