/**
 * The drop — the 9H restaurant celebration hero, staged as a LEAD-IN.
 *
 * The plate is OURS: built in zones (a flat well-floor disc, lathed
 * wall / rim / foot) in PRISTINE ink-plum porcelain — NOT grey china,
 * and no decoration: marks on a dark plate read as residue. Fine
 * china's language instead — a gold filet at the well's edge and a gilt
 * rim. The env map lives on the gold; the porcelain stays matte so the
 * face-on floor can't mirror the room. No scene file, no runtime, no
 * fallback path. The choreography is app-owned: the plate group is
 * driven per-frame against PLATE_T.
 *
 * The act is 8C's, re-cast: the plate DROPS in face-on and bounces to
 * rest — then settles the way a dropped plate actually does, a
 * coin-wobble whose precession quickens as the tilt dies. It winds into
 * a spin while a line draws itself around its silhouette — the plate IS
 * the circle, so the line hugs it the way it hugged the basketball —
 * its head an organic gradient bloom in the evening's colors. The line
 * closing is the release: the plate scales out dramatically through a
 * gaussian blur, and the circle STAYS, becoming the badge — a filled
 * disc inside the drawn line, the evening's mesh-gradient light leaking
 * around its edge (RingGlow), and 2E's check drawing in at its center.
 *
 * Layers, back to front: r3f canvas (the plate, edge-masked; exits on
 * the beat) → the badge (glow, disc, orbit line, check — persists).
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { luminous, RingGlow } from './RingGlow'
import {
  clamp01,
  PLATE_EASE as EASE,
  PLATE_T as T,
  platePrec,
  plateTilt,
  plateY,
  sceneNow,
  spinAngle,
} from './plateTimeline'

/** The hero's px box — full for the act, collapsed once the plate exits. */
const W = 340
const ACT_H = 400
const H_END = 224

/** The plate's center in the act canvas (it renders centered). */
const PLATE_CX = W / 2
const PLATE_CY = ACT_H / 2

/** The badge: the drawn circle that outlives the plate. */
const LINE_R = 88
const LINE_C = 2 * Math.PI * LINE_R
const BADGE = 200
const BADGE_C = BADGE / 2
const TIP = 56

/** The evening's palette — candle amber first: this is the table's hero. */
export const PLATE_GLOW = ['#e8a05c', '#c23a5e', '#8b5fd6']

const DEG = Math.PI / 180

/** The plate's outer radius is 1 scene unit; scaled so its silhouette
    sits just inside the drawn line (78px vs the ring's 88). */
const SCALE = 1.8

/** The resting view angle (degrees): slightly above the face, so the
    well's depth and the rim's ellipse read — a dish, not a disc. */
const PITCH = -11

const CAM_Z = 20
const FOV = 26

type Clock0 = { t0: number }

// ── The porcelain: the plate in explicit zones ────────────────────────────
// Separate meshes per zone — the well wall, the rim, the underside —
// each with its own exact color, plus a true flat disc for the well
// floor. (One lathe for the whole plate shaded the flat floor like a
// cone: its normals blend into the wall's across a single segment.)
const WALL_PTS = [
  new THREE.Vector2(0.55, 0.02),
  new THREE.Vector2(0.6, 0.03),
  new THREE.Vector2(0.64, 0.05),
  new THREE.Vector2(0.69, 0.09),
  new THREE.Vector2(0.74, 0.14),
]
const RIM_PTS = [
  new THREE.Vector2(0.74, 0.14),
  new THREE.Vector2(0.84, 0.175),
  new THREE.Vector2(0.95, 0.19),
  new THREE.Vector2(1, 0.15),
  new THREE.Vector2(0.98, 0.07),
  new THREE.Vector2(0.62, -0.03),
]
const FOOT_PTS = [
  new THREE.Vector2(0.62, -0.03),
  new THREE.Vector2(0.52, -0.1),
  new THREE.Vector2(0.4, -0.1),
  new THREE.Vector2(0.38, -0.04),
  new THREE.Vector2(0.01, -0.04),
]

// ── The well floor: a clean radial glaze on a true flat disc ──────────────
// PRISTINE — no arcs, no speckles: decoration on a dark plate reads as
// residue. Just the glaze pooling toward center and the wall's
// occlusion baked at the edge. Painted DARK — the face-on floor catches
// every light at full incidence and the tone mapping lifts it ~3x.
function floorTexture() {
  const S = 512
  const R = S / 2
  const c = document.createElement('canvas')
  c.width = S
  c.height = S
  const g = c.getContext('2d')!
  const base = g.createRadialGradient(R, R, 0, R, R, R)
  base.addColorStop(0, '#201434')
  base.addColorStop(0.55, '#180f29')
  base.addColorStop(0.85, '#110a1e')
  base.addColorStop(1, '#0a0614')
  g.fillStyle = base
  g.fillRect(0, 0, S, S)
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

// ── The plate, driven frame by frame against the clock ───────────────────
function Plate({ t0 }: Clock0) {
  const outer = useRef<THREE.Group>(null!)
  const tilt = useRef<THREE.Group>(null!)
  const spin = useRef<THREE.Group>(null!)
  const floor = useMemo(floorTexture, [])

  useFrame(() => {
    const t = sceneNow(t0)
    // The act is over once the exit completes — stop driving.
    if (t > T.beat + T.fadeDur + 0.2) return
    outer.current.position.y = plateY(t) * SCALE
    // The coin-settle: the tilt's direction precesses, quickening as
    // the amplitude dies. PITCH keeps the resting plate viewed slightly
    // from above — the well and rim read as a dish, not a disc.
    const tau = plateTilt(t)
    const phi = platePrec(t) * DEG
    tilt.current.rotation.x = (90 + PITCH + tau * Math.cos(phi)) * DEG
    tilt.current.rotation.z = tau * Math.sin(phi) * DEG
    spin.current.rotation.y = spinAngle(t) * DEG
  })

  return (
    <group ref={outer} scale={SCALE}>
      {/* Face-on: the lathe's +y axis turned to meet the camera. */}
      <group ref={tilt} rotation={[Math.PI / 2, 0, 0]}>
        <group ref={spin}>
          {/* The well floor: a true flat disc (uniform +y normals — a
              single lathe shaded it like a cone), matte to the env so
              it can't mirror the room's light panels face-on. */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
            <circleGeometry args={[0.56, 72]} />
            {/* Rough: a face-on flat disc turns any front light's broad
                specular into a grey wash (specular ignores albedo). */}
            <meshStandardMaterial map={floor} roughness={0.92} metalness={0} envMapIntensity={0} />
          </mesh>
          {/* The well wall — the shadowed slope that makes it a dish. */}
          <mesh>
            <latheGeometry args={[WALL_PTS, 96]} />
            <meshStandardMaterial
              color="#160f28"
              roughness={0.55}
              metalness={0}
              envMapIntensity={0.12}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* The rim band + outer edge + underside shoulder: one glaze
              with the well — glossier on the slope, where the point
              lights can sheen without the face-on mirror. */}
          <mesh>
            <latheGeometry args={[RIM_PTS, 96]} />
            {/* Rough like the floor: face-on, the rim top's slope turns
                any broad specular into a washed annulus. The gold
                carries the gloss. */}
            <meshStandardMaterial
              color="#241a38"
              roughness={0.88}
              metalness={0}
              envMapIntensity={0.08}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* The underside + foot. */}
          <mesh>
            <latheGeometry args={[FOOT_PTS, 96]} />
            <meshStandardMaterial
              color="#1d1529"
              roughness={0.6}
              metalness={0}
              envMapIntensity={0.1}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* The gold filet where the well meets the rim — fine china's
              inner ring. */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
            <torusGeometry args={[0.585, 0.009, 8, 96]} />
            <meshStandardMaterial
              color="#b8894a"
              metalness={0.85}
              roughness={0.35}
              envMapIntensity={1.1}
            />
          </mesh>
          {/* The gilt rim. */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
            <torusGeometry args={[0.985, 0.022, 10, 96]} />
            <meshStandardMaterial
              color="#b8894a"
              metalness={0.85}
              roughness={0.3}
              envMapIntensity={1.3}
            />
          </mesh>
        </group>
      </group>
    </group>
  )
}

// ── The check: 2E's exact check, drawn at the badge's center ─────────────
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

// ── The badge: the drawn circle, its disc, the glow — the act's survivor ──
function Badge({ t0, reduced }: { t0: number; reduced: boolean }) {
  const circle = useRef<SVGCircleElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const [a, b, c] = useMemo(() => {
    const lum = luminous(PLATE_GLOW)
    return [lum[0], lum[1 % lum.length], lum[2 % lum.length]]
  }, [])

  // The line draws around the plate as it spins, closing on the beat;
  // the comet at its head swells and lets go — the circle itself remains.
  useEffect(() => {
    if (reduced) return
    let raf = 0
    const tick = () => {
      const ci = circle.current
      const ti = tip.current
      if (!ci || !ti) return
      const t = sceneNow(t0)
      if (t > T.beat + 0.5) {
        ci.style.strokeDashoffset = '0'
        ti.style.opacity = '0'
        return
      }
      // Draw progress accelerates with the windup, closing on the beat.
      const raw = clamp01((t - T.spin) / (T.beat - T.spin))
      const p = raw * raw
      ci.style.strokeDashoffset = String(LINE_C * (1 - p))
      // The comet at the head of the line (12 o'clock start, clockwise).
      const ang = (-90 + 360 * p) * DEG
      const x = BADGE_C + LINE_R * Math.cos(ang)
      const y = BADGE_C + LINE_R * Math.sin(ang)
      const done = clamp01((t - T.beat) / 0.4)
      ti.style.opacity = String((raw > 0 ? 1 : 0) * (1 - done))
      ti.style.transform = `translate(${x - TIP / 2}px, ${y - TIP / 2}px) scale(${1 + done * 1.3})`
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [t0, reduced])

  // The disc waits a breath past the beat, so the plate's flare-out
  // reads on a clean field before the badge fills in beneath it.
  const discIn = reduced
    ? { opacity: 1 }
    : { opacity: 1, transition: { delay: T.beat + 0.3, duration: 0.45, ease: 'easeOut' as const } }

  return (
    <div className="absolute inset-0">
      {/* The evening's light, leaking around the disc — 2E's mesh motif. */}
      {!reduced && <RingGlow colors={PLATE_GLOW} t0={t0} at={T.beat + 0.25} />}

      {/* The filled disc the check sits on, developing as the plate goes. */}
      <motion.div
        className="absolute rounded-full"
        style={{
          left: BADGE_C - LINE_R,
          top: BADGE_C - LINE_R,
          width: LINE_R * 2,
          height: LINE_R * 2,
          background: 'radial-gradient(circle at 50% 38%, #262230 0%, #17151d 78%)',
        }}
        initial={{ opacity: reduced ? 1 : 0 }}
        animate={discIn}
      />

      {/* The orbit line — drawn during the windup, kept as the frame. */}
      <svg
        className="absolute inset-0 size-full"
        viewBox={`0 0 ${BADGE} ${BADGE}`}
        fill="none"
        aria-hidden
      >
        <circle
          ref={circle}
          cx={BADGE_C}
          cy={BADGE_C}
          r={LINE_R}
          stroke="rgba(255,255,255,0.55)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray={LINE_C}
          strokeDashoffset={reduced ? 0 : LINE_C}
          transform={`rotate(-90 ${BADGE_C} ${BADGE_C})`}
        />
      </svg>

      {/* The head of the line: an organic gradient bloom, always light. */}
      {!reduced && (
        <div
          ref={tip}
          className="absolute left-0 top-0"
          style={{
            width: TIP,
            height: TIP,
            opacity: 0,
            background: [
              `radial-gradient(circle at 38% 40%, ${a}cc 0%, transparent 55%)`,
              `radial-gradient(circle at 64% 52%, ${b}b8 0%, transparent 58%)`,
              `radial-gradient(circle at 48% 68%, ${c}a8 0%, transparent 60%)`,
            ].join(', '),
            filter: 'blur(11px)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      <BigCheck at={reduced ? 0 : T.checkIn} />
    </div>
  )
}

// ── The hero ─────────────────────────────────────────────────────────────
export function PlateDrop() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])

  // Reduced motion: the resting badge, no act.
  if (reduced) {
    return (
      <div className="relative shrink-0" style={{ width: W, height: H_END }}>
        <div
          className="absolute"
          style={{
            left: PLATE_CX - BADGE_C,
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
  // plate act plays in an overflow layer offset so the plate's rest
  // center coincides exactly with the badge's permanent center.
  const actTop = H_END / 2 - PLATE_CY

  return (
    <div className="relative shrink-0" style={{ width: W, height: H_END }}>
      {/* The 3D act. The orbit line closing is the release: the plate
          FLARES and scales out through a gaussian blur. */}
      <motion.div
        className="pointer-events-none absolute left-0"
        style={{ width: W, height: ACT_H, top: actTop, transformOrigin: `50% ${PLATE_CY}px` }}
        initial={{ opacity: 1, filter: 'blur(0px) brightness(1)', scale: 1 }}
        animate={{
          opacity: [1, 1, 0],
          filter: [
            'blur(0px) brightness(1)',
            'blur(14px) brightness(1.9)',
            'blur(40px) brightness(2.4)',
          ],
          scale: 2.6,
          transition: {
            delay: T.beat,
            duration: T.fadeDur,
            scale: { delay: T.beat, duration: T.fadeDur, ease: [0.16, 1, 0.3, 1] },
            opacity: { delay: T.beat, duration: T.fadeDur, times: [0, 0.4, 1], ease: 'easeIn' },
            filter: { delay: T.beat, duration: T.fadeDur, times: [0, 0.5, 1], ease: 'easeOut' },
          },
        }}
      >
        {/* The plate develops in from blur — the cloche's entrance. */}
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
            <directionalLight position={[-4, 6, 6]} intensity={0.9} color="#d8ccf0" />
            <pointLight position={[3, 4, -4]} intensity={30} color="#8b5fd6" />
            <pointLight position={[-2.5, 1.5, 3.5]} intensity={12} color="#d95f80" />
            <Plate t0={t0} />
          </Canvas>
        </motion.div>
      </motion.div>

      {/* The badge: drawn around the plate IN its permanent home — the
          act's survivor never has to move. */}
      <div
        className="pointer-events-none absolute"
        style={{
          left: PLATE_CX - BADGE_C,
          top: H_END / 2 - BADGE_C,
          width: BADGE,
          height: BADGE,
        }}
      >
        <Badge t0={t0} reduced={false} />
      </div>
    </div>
  )
}
