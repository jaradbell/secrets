/**
 * 9H's hero: home to hotel. A low modern house sits on its round lawn. It
 * turns and sinks through a hole in the floor, and a hotel turns and
 * rises out of the same hole, seats facing front, and a glow in the
 * provider's colors blooms behind it. The check draws above the roof.
 * The hotel stays: it is the resting hero, like Grand Opening's
 * restaurant.
 *
 * The motion is Airbnb's mode-switching splash (60fps shot
 * airbnb-switching-splash). Theirs is seen from a high corner; ours is
 * seen FRONT ON, from slightly above, so the door and the facade face
 * you and each building reads at a glance.
 *
 * Both miniatures are photoreal renders (homeHotelArt.ts). The turn is
 * a real one: a sheet of frames from a turntable clip, shot from the
 * resting hero's own camera, blended between neighbors so it stays
 * smooth where it is slow. The house plays its clip forward as it goes
 * down; the hotel plays its clip backward as it comes up, so it lands
 * exactly on its hero frame.
 *
 * It is all drawn on one 2D canvas. The hole is an ellipse under the
 * model's base; a model below the floor is clipped to the floor above
 * the hole's center line plus the hole itself, so it disappears behind
 * the near rim.
 *
 * Every beat is a delay off HH_T (homeHotelTimeline.ts).
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import { clamp01, sceneNow } from './restaurantBits'
import {
  cellRect,
  HOTEL,
  HOUSE,
  TURN_LAST,
  turnCells,
  type BuildingArt,
  type BuildingSpec,
  type HomeHotelArt,
} from './homeHotelArt'
import { HH_EASE as EASE, HH_T as T } from './homeHotelTimeline'

// ── Layout ───────────────────────────────────────────────────────────
const W = 340
const CHECK = 44
/** The floor: where the near edge of each base rests. */
const FLOOR_Y = Math.round(HOTEL.base.cy + HOTEL.base.ry - HOTEL.top) + CHECK + 14
/** The resting layout box. */
const H = FLOOR_Y + 6
/** The canvas runs a little past the box, for the rim and the whirl. */
const CANVAS_H = H + 18

/** How far each model drops: its own height, and a little more (it
    stands a few px taller mid-turn, when a corner faces the camera). */
const dropOf = (spec: BuildingSpec) => spec.base.cy + spec.base.ry - spec.top + 22
const HOUSE_DROP = dropOf(HOUSE)
const HOTEL_DROP = dropOf(HOTEL)
/** The hole is a hair bigger than the base that plugs it. */
const SLACK = 2

// ── Motion ───────────────────────────────────────────────────────────
const smooth = (p: number) => p * p * (3 - 2 * p)
const lerp = (a: number, b: number, p: number) => a + (b - a) * p
/** Ease-out that runs a little past 1 and comes back. */
const outBack = (p: number, c: number) => 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2

type Pose = {
  /** Px below its resting place. */
  dy: number
  /** Position in the turntable clip, frames. 0 is the resting hero. */
  v: number
}

function draw(g: CanvasRenderingContext2D, art: HomeHotelArt, t: number) {
  g.clearRect(0, 0, W, CANVAS_H)

  // The house: a small lift, then down, turning faster as it goes.
  const wind = smooth(clamp01((t - T.windup) / (T.sink - T.windup)))
  const sink = clamp01((t - T.sink) / T.sinkDur)
  const house: Pose | null =
    sink < 1 ? { dy: -3 * wind + (HOUSE_DROP + 3) * sink ** 2.2, v: TURN_LAST * sink ** 1.6 } : null

  // The hotel: up out of the same hole, turning, and it seats facing
  // front. The turn lands a beat after the rise.
  const rise = clamp01((t - T.rise) / T.riseDur)
  const turn = clamp01((t - T.rise) / (T.riseDur + T.turnTail))
  const hotel: Pose | null =
    t >= T.rise
      ? { dy: HOTEL_DROP * (1 - outBack(rise, 0.7)), v: TURN_LAST * (1 - turn) ** 3 }
      : null

  // The hole fits the house's base, then tightens to the hotel's.
  const fit = smooth(clamp01((t - (T.sink + T.sinkDur * 0.8)) / 0.26))
  const rx = lerp(HOUSE.base.rx, HOTEL.base.rx, fit) + SLACK
  const ry = lerp(HOUSE.base.ry, HOTEL.base.ry, fit) + SLACK
  const cx = W / 2
  const cy = FLOOR_Y + SLACK - ry

  // Its inside: the far wall catching a little light, then dark.
  const wall = g.createLinearGradient(0, cy - ry, 0, cy + ry)
  wall.addColorStop(0, '#2b2733')
  wall.addColorStop(0.35, '#0e0c11')
  wall.addColorStop(1, '#050506')
  g.fillStyle = wall
  g.beginPath()
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  g.fill()

  // The whirl: two faint arcs circling the stage while it turns. The
  // far halves go behind the model, the near halves in front.
  const swap = clamp01((t - T.sink) / (T.rise + T.riseDur * 0.8 - T.sink))
  const whirl = (near: boolean) => {
    const alpha = 0.3 * Math.sin(Math.PI * swap) ** 1.5
    if (alpha < 0.004) return
    g.save()
    g.beginPath()
    g.rect(0, near ? cy : 0, W, near ? CANVAS_H - cy : cy)
    g.clip()
    g.strokeStyle = `rgba(255,255,255,${alpha})`
    g.lineWidth = 1
    g.lineCap = 'round'
    ;[
      { grow: 14, from: 0.2, sweep: 1.15 },
      { grow: 27, from: 3.5, sweep: 0.8 },
    ].forEach((a) => {
      const at = a.from + t * 7.5
      g.beginPath()
      g.ellipse(cx, cy, rx + a.grow, (ry * (rx + a.grow)) / rx, 0, at, at + a.sweep)
      g.stroke()
    })
    g.restore()
  }
  whirl(false)

  // The rim's far half, behind whatever stands in the hole.
  g.strokeStyle = 'rgba(255,255,255,0.16)'
  g.lineWidth = 1
  g.beginPath()
  g.ellipse(cx, cy, rx, ry, 0, Math.PI, Math.PI * 2)
  g.stroke()

  const place = (spec: BuildingSpec, a: BuildingArt, pose: Pose) => {
    const [w, h] = spec.size
    const x = W / 2 - spec.base.cx
    const y = FLOOR_Y - (spec.base.cy + spec.base.ry) + pose.dy
    g.save()
    if (pose.dy > 0) {
      // Below the floor: only what the hole's mouth lets through.
      g.beginPath()
      g.rect(0, 0, W, cy)
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      g.clip()
    }
    const frame = (index: number, alpha: number) => {
      if (alpha <= 0) return
      g.globalAlpha = alpha
      // Cell 0 is the resting hero itself, at full resolution.
      if (index === 0) g.drawImage(a.rest, x, y, w, h)
      else g.drawImage(a.turn, ...cellRect(spec, index), x, y, w, h)
    }
    const [i, j, f] = turnCells(pose.v)
    frame(i, 1)
    frame(j, f)
    g.restore()
  }
  if (house) place(HOUSE, art.house, house)
  if (hotel) place(HOTEL, art.hotel, hotel)

  // The rim's near half, over the model: the edge it passes behind.
  g.strokeStyle = 'rgba(255,255,255,0.16)'
  g.lineWidth = 1
  g.beginPath()
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI)
  g.stroke()
  whirl(true)
}

/** The stage: one canvas, redrawn against the clock until it settles. */
function Stage({ art, t0, still }: { art: HomeHotelArt; t0: number; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const g = canvas?.getContext('2d')
    if (!canvas || !g) return
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1))
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(CANVAS_H * dpr)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.imageSmoothingQuality = 'high'
    const END = T.glow + 1
    if (still) {
      draw(g, art, END)
      return
    }
    let raf = 0
    const tick = () => {
      const t = sceneNow(t0)
      draw(g, art, Math.min(t, END))
      if (t < END) raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [art, t0, still])
  return <canvas ref={ref} className="block" style={{ width: W, height: CANVAS_H }} />
}

// ── The check, above the roof ────────────────────────────────────────
function RoofCheck({ at, reduced, glow }: { at: number; reduced: boolean; glow: string }) {
  return (
    <motion.svg
      width={CHECK}
      height={CHECK}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        left: W / 2 - CHECK / 2,
        top: 4,
        filter: `drop-shadow(0 0 5px ${glow}) drop-shadow(0 0 16px ${glow}99)`,
      }}
      initial={reduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
      animate={{
        opacity: 1,
        scale: 1,
        transition: reduced ? { duration: 0 } : { delay: at, duration: 0.45, ease: EASE },
      }}
    >
      <circle cx="22" cy="22" r="18" stroke="#fff" strokeOpacity="0.9" strokeWidth="2" />
      <motion.path
        d="M14.2 22.6 19.6 28 30 16.6"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={reduced ? { duration: 0 } : { delay: at + 0.12, duration: 0.45, ease: EASE }}
      />
    </motion.svg>
  )
}

// ── The hero ─────────────────────────────────────────────────────────
export function HomeHotelSwitch({
  art,
  colors,
}: {
  /** The renders, decoded before the clock starts. */
  art: HomeHotelArt
  /** The provider's palette, for the light behind the hotel. */
  colors: string[]
}) {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])

  /** Light pooled behind a model, around `mid` px above the floor. */
  const pool = (stops: string[], size: number, mid: number) => (
    <>
      {stops.map((c, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: W / 2 - size / 2 + (i - 1) * 56,
            top: FLOOR_Y - mid - size / 2 + (i === 1 ? -26 : 24),
            width: size,
            height: size,
            opacity: i === 1 ? 0.3 : 0.24,
            background: `radial-gradient(circle, ${c} 0%, transparent 64%)`,
            filter: 'blur(30px)',
          }}
        />
      ))}
    </>
  )

  return (
    <div className="relative shrink-0" style={{ width: W, height: H }}>
      {/* Home's light: warm, and it leaves with the house. */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{
            delay: T.homeIn,
            duration: T.sink + T.sinkDur - T.homeIn,
            times: [0, 0.3, (T.sink - T.homeIn) / (T.sink + T.sinkDur - T.homeIn), 1],
            ease: 'easeOut',
          }}
        >
          {pool(['#f0a55c', '#ffc27a', '#d9805f'], 210, 64)}
        </motion.div>
      )}
      {/* The hotel's glow, in the provider's colors, once it has landed. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        initial={{ opacity: reduced ? 1 : 0 }}
        animate={{
          opacity: 1,
          transition: reduced ? { duration: 0 } : { delay: T.glow, duration: 0.9, ease: 'easeOut' },
        }}
      >
        {pool(colors, 240, 124)}
      </motion.div>

      {/* The stage. It develops in from blur, the house already on it. */}
      <motion.div
        className="pointer-events-none absolute left-0 top-0"
        initial={reduced ? { opacity: 1 } : { opacity: 0, filter: 'blur(12px)', y: 10 }}
        animate={{
          opacity: 1,
          filter: 'blur(0px)',
          y: 0,
          transition: reduced ? { duration: 0 } : { delay: T.homeIn, duration: T.homeInDur, ease: EASE },
        }}
      >
        <Stage art={art} t0={t0} still={reduced} />
      </motion.div>

      <RoofCheck at={reduced ? 0 : T.check} reduced={reduced} glow={colors[0]} />
    </div>
  )
}
