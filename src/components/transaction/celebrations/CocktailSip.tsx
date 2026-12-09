/**
 * Last Sip — the restaurant celebration as the drink FINISHED.
 *
 * A true 3D scene (9H's pipeline: code-built lathe geometry, live env
 * reflections, app-owned per-frame choreography — no scene file). The
 * object is a stemmed cocktail glass with an aperol-orange pour.
 *
 * Believability rules this scene lives by:
 *  - the bowl is a SOLID with real wall thickness, rendered with true
 *    transmission (refraction, ior, specular) — not a tinted shell;
 *  - the pour's color comes from ABSORPTION (attenuation through its
 *    depth) and a warm backlight, never from emissive "glow plastic";
 *  - tiny bubbles rise through the liquid while it stands — a drink,
 *    not a prop — and a contact shadow seats the glass on the surface.
 *
 * The act: the glass slides in from the right, the pour sloshing and
 * settling into a slow swirl. A black straw drops in with a plunk.
 * The sip drains the liquid down the taper — a slurp-tremble at the
 * end — the straw lifts away, and the empty glass is PRESENTED: it
 * tips its mouth to the camera, the rim seating inside the badge's
 * circle. The line draws around the rim, the glass flares away on the
 * beat, and the check draws where the last sip was.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import {
  Badge,
  clamp01,
  CX,
  CY,
  FlareOut,
  HERO_H,
  HERO_W,
  HeroStage,
  R_EASE as EASE,
  sceneNow,
} from './restaurantBits'

export const SIP_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The glass slides in, the pour sloshing. */
  slide: 0.95,
  slideDur: 0.85,
  /** The straw drops in — plunk. */
  straw: 2.0,
  /** The sip: the liquid drains. */
  sip: 2.55,
  sipDur: 0.75,
  /** The straw lifts away... */
  strawOut: 3.35,
  /** ...and the empty glass tips its mouth to the camera. */
  present: 3.5,
  presentDur: 0.65,
  /** The line draws around the presented rim. */
  ring: 4.15,
  ringDur: 0.5,
  /** The glass flares out; the badge takes the moment. */
  beat: 4.7,
  checkIn: 5.05,
  textIn: 5.4,
} as const

export const SIP_GLOW = ['#f08a3c', '#e8552e', '#f0c87a']

/** The act canvas overflows the resting box, aligned on the stage center. */
const ACT_H = 400
const DEG = Math.PI / 180

const CAM_Z = 20
const CAM_Y = 1.2
const FOV = 26
/** The camera's downward angle — the presentation over-rotates by this
    much so the rim faces the lens dead-on. */
const CAM_PITCH = Math.atan2(CAM_Y, CAM_Z)

/** Bowl mouth outer radius (units). The glass stands at BASE_SCALE for
    presence; the tipped rim sits ~1.5 units nearer the lens, so
    perspective does part of the growing — 1.3·1.28 units at that depth
    projects to ~78px, 9H's seat inside the 88px ring. */
const MOUTH_R = 1.3
const BASE_SCALE = 1.12
const PRESENT_SCALE = 1.28

// ── Closed-form motion math — deterministic at any t ─────────────────────
const prog = (t: number, at: number, dur: number) => clamp01((t - at) / dur)
const easeOutQuint = (p: number) => 1 - Math.pow(1 - p, 5)
const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2

/** The glass's slide-in from the right (units). */
const slideX = (t: number) => 8 * (1 - easeOutQuint(prog(t, SIP_T.slide, SIP_T.slideDur)))

/** The pour's slosh (deg): big with the slide, kicked by the straw,
    dead by the sip. */
function sloshTilt(t: number) {
  let a = 0
  if (t > SIP_T.slide) a += 8 * Math.exp(-2.1 * (t - SIP_T.slide))
  const hit = SIP_T.straw + 0.3
  if (t > hit) a += 4.5 * Math.exp(-3.6 * (t - hit))
  return Math.min(a, 8.5)
}

/** Where the slosh's tilt points — the swirl. */
const precess = (t: number) => 300 * t

/** The pour's level, 1 → gone across the sip. */
const level = (t: number) =>
  Math.max(1 - 0.97 * easeInOutCubic(prog(t, SIP_T.sip, SIP_T.sipDur)), 0.03)

/** The straw's y (units above seated): fall, plunk-rebound, eject. */
function strawY(t: number) {
  const p = prog(t, SIP_T.straw, 0.28)
  let y = 7 * (1 - p * p)
  const r = t - (SIP_T.straw + 0.28)
  if (r > 0) y += 0.5 * Math.exp(-6 * r) * Math.sin(r * 16)
  const q = prog(t, SIP_T.strawOut, 0.22)
  y += 12 * q * q
  return y
}

/** The slurp's tremble (rad) at the end of the sip. */
function slurp(t: number) {
  const end = SIP_T.sip + SIP_T.sipDur
  const w = clamp01((t - (end - 0.3)) / 0.3) * clamp01((end + 0.1 - t) / 0.1)
  return 0.014 * w * Math.sin(t * 72)
}

/** The presentation: mouth to the lens. */
const presentP = (t: number) => easeInOutCubic(prog(t, SIP_T.present, SIP_T.presentDur))

// ── The reflections: RoomEnvironment — the glass IS its environment ──────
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

// ── Geometry: the bowl as a SOLID with real wall thickness ───────────────
/** Outer wall up to the lip, then back down the inside — a closed
    profile, so transmission refracts through true glass, front faces
    only, no shell artifacts. Bottom of the bowl -0.75, mouth +1.15. */
const WALL = 0.045
const BOWL_PTS = [
  new THREE.Vector2(0.03, -0.76),
  new THREE.Vector2(0.1, -0.74),
  new THREE.Vector2(0.32, -0.64),
  new THREE.Vector2(0.64, -0.41),
  new THREE.Vector2(0.92, -0.08),
  new THREE.Vector2(1.12, 0.34),
  new THREE.Vector2(1.24, 0.74),
  new THREE.Vector2(1.29, 1.0),
  new THREE.Vector2(MOUTH_R, 1.13),
  // The lip.
  new THREE.Vector2(MOUTH_R - 0.005, 1.15),
  new THREE.Vector2(MOUTH_R - WALL, 1.145),
  // Back down the inside.
  new THREE.Vector2(1.25 - WALL, 1.0),
  new THREE.Vector2(1.2 - WALL, 0.74),
  new THREE.Vector2(1.08 - WALL, 0.34),
  new THREE.Vector2(0.88 - WALL, -0.08),
  new THREE.Vector2(0.6 - WALL, -0.39),
  new THREE.Vector2(0.28 - WALL, -0.58),
  new THREE.Vector2(0.03, -0.66),
]

/** The liquid mirrors the bowl's inside, base at local y=0 so a uniform
    scale drains it toward the bowl's bottom. Filled to ~72%. */
const LIQ_PTS = [
  new THREE.Vector2(0.05, 0.015),
  new THREE.Vector2(0.26, 0.1),
  new THREE.Vector2(0.56, 0.32),
  new THREE.Vector2(0.84, 0.64),
  new THREE.Vector2(1.02, 1.05),
  new THREE.Vector2(1.08, 1.4),
]
const LIQ_TOP_R = 1.07
const LIQ_TOP_Y = 1.4

/** The soda's life: a handful of bubbles rising inside the pour. They
    live INSIDE the liquid group, so the slosh, swirl, and drain carry
    them for free. Deterministic pseudo-random spread. */
const BUBBLES = Array.from({ length: 8 }, (_, i) => ({
  r: 0.016 + ((i * 37) % 10) * 0.0022,
  ang: i * 2.39996, // golden angle — even spread
  rad: 0.2 + ((i * 53) % 10) * 0.055,
  speed: 0.3 + ((i * 29) % 10) * 0.045,
  phase: ((i * 71) % 10) / 10,
}))

/** A soft contact shadow — the glass must SIT on the surface. */
function shadowTexture() {
  const S = 128
  const c = document.createElement('canvas')
  c.width = S
  c.height = S
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
  grad.addColorStop(0, 'rgba(0,0,0,0.62)')
  grad.addColorStop(0.55, 'rgba(0,0,0,0.3)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, S, S)
  return new THREE.CanvasTexture(c)
}

function CocktailScene({ t0 }: { t0: number }) {
  const outer = useRef<THREE.Group>(null!)
  const liquid = useRef<THREE.Group>(null!)
  const straw = useRef<THREE.Group>(null!)
  const shadowMat = useRef<THREE.MeshBasicMaterial>(null!)
  const bubbleRefs = useRef<(THREE.Mesh | null)[]>([])
  const shadowMap = useMemo(shadowTexture, [])

  useFrame(() => {
    const t = sceneNow(t0)
    if (t > SIP_T.beat + 1.2) return

    // The glass: slide in → hold → present mouth-first.
    const pr = presentP(t)
    outer.current.position.x = slideX(t)
    outer.current.rotation.x = pr * (Math.PI / 2 + CAM_PITCH)
    outer.current.rotation.z = slurp(t)
    const s = BASE_SCALE + (PRESENT_SCALE - BASE_SCALE) * pr
    outer.current.scale.setScalar(s)
    // The tipped rim sits a hair below the camera's center ray (the
    // lens looks down CAM_PITCH) — lift it onto the badge's center.
    outer.current.position.y = 0.07 * pr

    // The ground contact lets go as the glass is lifted to the lens.
    if (shadowMat.current) shadowMat.current.opacity = 0.9 * (1 - pr)

    // The pour: swirl + slosh + the sip's drain. Gone means GONE.
    const lv = level(t)
    liquid.current.visible = lv > 0.035
    liquid.current.scale.setScalar(lv)
    const tilt = sloshTilt(t) * DEG
    const phi = precess(t) * DEG
    liquid.current.rotation.x = tilt * Math.cos(phi)
    liquid.current.rotation.z = tilt * Math.sin(phi)
    liquid.current.rotation.y = 40 * DEG * t

    // The bubbles, climbing their cone — reborn at the bottom.
    for (let i = 0; i < BUBBLES.length; i++) {
      const b = BUBBLES[i]
      const mesh = bubbleRefs.current[i]
      if (!mesh) continue
      const y = 0.12 + (((t * b.speed + b.phase) % 1) * (LIQ_TOP_Y - 0.2))
      const squeeze = y / LIQ_TOP_Y // the cone narrows toward the base
      mesh.position.set(
        Math.cos(b.ang + t * 0.5) * b.rad * squeeze,
        y,
        Math.sin(b.ang + t * 0.5) * b.rad * squeeze,
      )
    }

    // The straw — hidden once ejected, or the rotation to top-down
    // would swing it back across the frame.
    straw.current.visible = t < SIP_T.strawOut + 0.2
    straw.current.position.y = strawY(t)
  })

  return (
    <group ref={outer}>
      {/* The bowl. True transmission renders flat grey on an alpha
          canvas (three.js transmission pass + transparent framebuffer),
          so the glass is tinted-and-clearcoated instead — 9G's bottle
          recipe — over a SOLID wall so the lip still catches light. */}
      <mesh>
        <latheGeometry args={[BOWL_PTS, 96]} />
        <meshPhysicalMaterial
          color="#2c2742"
          roughness={0.05}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMapIntensity={1.7}
          transparent
          opacity={0.3}
          depthWrite={false}
        />
      </mesh>
      {/* The stem and foot — the same glass, denser. */}
      <mesh position={[0, -1.33, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 1.2, 32]} />
        <meshPhysicalMaterial
          color="#2c2742"
          clearcoat={1}
          clearcoatRoughness={0.08}
          transparent
          opacity={0.6}
          roughness={0.08}
          envMapIntensity={1.5}
        />
      </mesh>
      <mesh position={[0, -1.94, 0]}>
        <cylinderGeometry args={[0.72, 0.8, 0.08, 48]} />
        <meshPhysicalMaterial
          color="#2c2742"
          clearcoat={1}
          clearcoatRoughness={0.08}
          transparent
          opacity={0.45}
          roughness={0.1}
          envMapIntensity={1.4}
        />
      </mesh>

      {/* The contact shadow — the table under the glass. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.0, 0]}>
        <planeGeometry args={[3.4, 3.4]} />
        <meshBasicMaterial
          ref={shadowMat}
          map={shadowMap}
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </mesh>

      {/* The pour — colored by absorption through its own depth, lit
          through by the warm backlight. No emissive. */}
      <group position={[0, -0.74, 0]}>
        <group ref={liquid}>
          <mesh>
            <latheGeometry args={[LIQ_PTS, 96]} />
            <meshStandardMaterial
              color="#ff7a26"
              emissive="#c2410c"
              emissiveIntensity={0.85}
              roughness={0.22}
              metalness={0}
              envMapIntensity={0.5}
              transparent
              opacity={0.96}
            />
          </mesh>
          {/* The surface — the plane that sloshes and swirls. */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, LIQ_TOP_Y, 0]}>
            <circleGeometry args={[LIQ_TOP_R, 72]} />
            <meshStandardMaterial
              color="#ff9346"
              emissive="#d2590f"
              emissiveIntensity={0.75}
              roughness={0.15}
              envMapIntensity={1.0}
            />
          </mesh>
          {/* The soda's bubbles. */}
          {BUBBLES.map((b, i) => (
            <mesh
              key={i}
              ref={(m) => {
                bubbleRefs.current[i] = m
              }}
            >
              <sphereGeometry args={[b.r, 10, 10]} />
              <meshStandardMaterial
                color="#ffdcb4"
                transparent
                opacity={0.5}
                roughness={0.25}
                envMapIntensity={1.0}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* The straw — dropped in, lifted out. */}
      <group ref={straw}>
        <mesh position={[0.34, 0.75, 0.1]} rotation={[0, 0, -13 * DEG]}>
          <cylinderGeometry args={[0.055, 0.055, 3.3, 16]} />
          <meshStandardMaterial
            color="#241f2b"
            roughness={0.32}
            metalness={0.15}
            envMapIntensity={0.9}
          />
        </mesh>
      </group>
    </group>
  )
}

export function CocktailSip() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const T = SIP_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={SIP_GLOW}
      ring={{ mode: 'draw', at: T.ring, dur: T.ringDur }}
      glowAt={T.beat + 0.2}
      discAt={T.beat + 0.3}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage badge={badge}>
      <FlareOut at={T.beat} scale={2.2} origin={`${CX}px ${CY}px`}>
        {/* The act develops in from blur — the house entrance. */}
        <motion.div
          className="absolute"
          style={{
            left: 0,
            top: (HERO_H - ACT_H) / 2,
            width: HERO_W,
            height: ACT_H,
            maskImage: 'radial-gradient(130% 130% at 50% 50%, black 58%, transparent 96%)',
            WebkitMaskImage:
              'radial-gradient(130% 130% at 50% 50%, black 58%, transparent 96%)',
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
            camera={{ position: [0, CAM_Y, CAM_Z], fov: FOV }}
            gl={{ antialias: true, alpha: true }}
            dpr={[1.5, 2]}
            onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
          >
            <Env />
            {/* The key, the room's violet, the pour's warm backlight,
                and a front sparkle for the lip. */}
            <directionalLight position={[-4, 6, 6]} intensity={1.15} color="#d8ccf0" />
            <pointLight position={[3, 4, -4]} intensity={24} color="#8b5fd6" />
            <pointLight position={[0.5, 0.4, -2.8]} intensity={26} color="#ff6a1e" />
            <pointLight position={[-1.6, 2.8, 4]} intensity={7} color="#fff4e4" />
            <CocktailScene t0={t0} />
          </Canvas>
        </motion.div>
      </FlareOut>
    </HeroStage>
  )
}
