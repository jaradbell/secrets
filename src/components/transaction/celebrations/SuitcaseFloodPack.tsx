/**
 * 9M's hero — 9J's packed bag (SuitcasePack), packed for the trip, and
 * ending in a flood of the provider's color.
 *
 * As in 9J: the shut bag rolls in from the right, comes ajar — a dark
 * slot between its halves, nothing of its inside on show — and stuff
 * pours in, each piece turned end-on and drawn in to fit the slot, and
 * lost in the dark as it goes down. What pours in is the trip's, and as
 * much as its length calls for (suitcaseTrips.ts).
 *
 * The ending is one camera move, and the bag never leaves. From the
 * moment the bag comes ajar the camera is creeping in on it. As the
 * last piece goes under the bag shuts, and the creep becomes a rush: in
 * on the bag's front face until its shell is all there is — the screen
 * is the provider's color, edge to edge. The check draws on it, big.
 * Then the camera pulls back the other way: the color draws in to a
 * disc, the check riding its middle, and seats itself at the top of the
 * receipt, which develops in the dark the color leaves behind. There
 * the color drains out of the disc and it is the check badge.
 *
 * The bag is footage and the packing photographs (suitcaseArt.ts).
 * Nothing bounces, and no speed changes abruptly: the camera's whole
 * move is one function of the clock.
 *
 * Every beat is a delay off the run's clock (suitcaseFloodTimeline.ts).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  animate,
  cubicBezier,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { Badge, CX, CY, HeroStage, LINE_R } from './restaurantBits'
import type { PackedPiece } from '../suitcaseTrips'
import { CASE, CASE_SCALE, FRAME_AT, FRAME_PX, type SuitcaseTripArt } from './suitcaseArt'
import { FLIGHT_EASE, type SuitcaseFloodT } from './suitcaseFloodTimeline'

/** The act plays this far below the screen's middle, leaving the air
    above the bag to the packing. */
export const SINK = 36
/** A piece in flight, against its drawn size. */
const FLY = 2.2
/** The widest a piece is as it goes into the slot — it draws in to
    this, so it clears both sides. Never bigger than SUNK of its size. */
const FIT = 35
const SUNK = 0.95
/** How far above the slot's mouth a piece has finished turning and
    drawing in: it goes in already the size and way up it will be. */
export const SET = 36
/** How far down the slot it is dark: a piece is out of sight by here. */
export const DARK = 62
/** How far down the slot a piece goes — all of it below the dark. */
export const DEPTH = 150
/** The slot's middle: where everything goes in. */
export const SLOT_X = (CASE.slot.l + CASE.slot.r) / 2
/** The entrance: how far off to the right the bag starts (beyond the
    edge of the screen), and how far back it leans as it stops, deg. */
const ROLL = 310
const LEAN = 9
/** The badge's disc. */
const DISC = LINE_R * 2
/** The slot's two edges (the dark between the halves), by how far ajar
    the bag is. Footage px, measured, a little inside the dark. */
const SLOT_AT = [0.3083, 0.4009, 0.4996, 0.6042, 0.7236, 0.7874, 0.8556, 0.9263, 1]
const SLOT_LEFT = [338, 333, 326, 314, 302, 286, 284, 274, 270].map((x) => x * CASE_SCALE)
const SLOT_RIGHT = [363, 365, 367, 371, 374, 376, 379, 382, 384].map((x) => x * CASE_SCALE)

export type Placement = {
  id: string
  /** Drawn width, display px, and its height over its width. */
  width: number
  ratio: number
  /** How far off plumb it is as it goes in, deg. */
  tilt: number
  /** Where it is thrown from, off the act's anchor (display px) —
      always beyond the edge of the screen, and above the bag's top. */
  from: [number, number]
}

/** How the stream is thrown, piece after piece, whatever the pieces
    are: most of it comes in over the bag from the right; the rest
    joins from the left and from above. */
const THROWS: { tilt: number; from: [number, number] }[] = [
  { tilt: -5, from: [330, -330] },
  { tilt: 6, from: [-330, -260] },
  { tilt: -6, from: [330, -250] },
  { tilt: 4, from: [200, -640] },
  { tilt: 7, from: [330, -400] },
  { tilt: -7, from: [-330, -380] },
  { tilt: -4, from: [330, -290] },
  { tilt: 6, from: [60, -640] },
  { tilt: 5, from: [-330, -220] },
  { tilt: 9, from: [280, -640] },
  { tilt: 5, from: [330, -220] },
  { tilt: -3, from: [-330, -330] },
]

/** How a piece goes into the slot: end-on — its long side upright —
    and drawn in until it clears both sides. */
export function entry(item: Placement) {
  const h = item.width * item.ratio
  const upright = h >= item.width
  // Wider than it is tall: it goes in on its end.
  const angle = (upright ? 0 : 90) + item.tilt
  const narrow = Math.min(item.width, h)
  const long = Math.max(item.width, h)
  const lean = (Math.abs(item.tilt) * Math.PI) / 180
  const across = narrow * Math.cos(lean) + long * Math.sin(lean)
  return { angle, scale: Math.min(SUNK, FIT / across) }
}

/** How finely a curve is measured: its arc, and its drop. */
const STEPS = 96
const FALL = 16
const LAST = STEPS + FALL
/** How far above the slot's mouth a piece is plumb over it: from here
    down it only falls. */
export const PLUMB = 70

/**
 * One piece's path, in the case box's coordinates, as a function of how
 * far along it the piece is (0…1, by distance — so a steady input is a
 * steady speed, whatever the path's shape). It is an arc in over the
 * bag that comes round to straight down, then a plumb drop into the
 * slot at `ex` — so a piece is going straight down, on the slot's
 * middle, well before it reaches the slot's mouth.
 */
function flightCurve(item: Placement, order: number, ex: number) {
  const sx = CASE.cx + item.from[0]
  const sy = CASE.cy + item.from[1]
  const ey = CASE.slot.top + DEPTH
  // Where the arc ends and the drop begins.
  const ay = CASE.slot.top - PLUMB
  // Three lanes, so the stream has some depth to it.
  const lane = ((order % 3) - 1) * 26
  // Straight above that point: the arc comes into the drop plumb.
  const c2x = ex
  const c2y = ay - 110 - lane
  // Thrown from the sides it rises over the bag first; from above the
  // screen it just comes down.
  const c1x = sx + (ex - sx) * 0.5
  const c1y = sy < c2y - 100 ? sy + 60 : Math.min(sy, c2y) - 110

  const xs = new Float32Array(LAST + 1)
  const ys = new Float32Array(LAST + 1)
  const run = new Float32Array(LAST + 1)
  for (let i = 0; i <= LAST; i++) {
    if (i <= STEPS) {
      const u = i / STEPS
      const v = 1 - u
      const a = v * v * v
      const b = 3 * v * v * u
      const c = 3 * v * u * u
      const d = u * u * u
      xs[i] = a * sx + b * c1x + c * c2x + d * ex
      ys[i] = a * sy + b * c1y + c * c2y + d * ay
    } else {
      xs[i] = ex
      ys[i] = ay + ((ey - ay) * (i - STEPS)) / FALL
    }
    run[i] = i === 0 ? 0 : run[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1])
  }
  const total = run[LAST]

  const at = (p: number): [number, number] => {
    const want = Math.min(1, Math.max(0, p)) * total
    let lo = 0
    let hi = LAST
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (run[mid] <= want) lo = mid
      else hi = mid
    }
    const span = run[hi] - run[lo]
    const f = span > 0 ? (want - run[lo]) / span : 0
    return [xs[lo] + (xs[hi] - xs[lo]) * f, ys[lo] + (ys[hi] - ys[lo]) * f]
  }
  // How far along it is at a depth below the slot's mouth, on the drop.
  const atDepth = (d: number) => (total - (DEPTH - d)) / total
  return {
    at,
    /** Set: turned and drawn in, just above the mouth. */
    set: atDepth(-SET),
    /** Gone: all of it under the dark — the slot can close over it. */
    gone: atDepth(DARK + 42),
  }
}

export const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** One piece of packing. Everything about it — where it is, its size,
    its turn — is read off one number, how far along its path it is,
    so the three can never disagree. */
function Packed({
  item,
  order,
  src,
  delay,
  duration,
  x: ex,
}: {
  item: Placement
  order: number
  src: string
  delay: number
  duration: number
  /** Where across the slot this piece goes in. */
  x: number
}) {
  const along = useMotionValue(0)
  const curve = useMemo(() => flightCurve(item, order, ex), [item, order, ex])
  const into = useMemo(() => entry(item), [item])
  const spin = (order % 2 ? -1 : 1) * (70 + (order % 4) * 24)

  useEffect(() => {
    const run = animate(along, 1, { delay, duration, ease: FLIGHT_EASE })
    return () => run.stop()
  }, [along, delay, duration])

  const x = useTransform(along, (p) => curve.at(p)[0])
  const y = useTransform(along, (p) => curve.at(p)[1])
  // Big in the air over the bag; then, on the drop, drawn in until it
  // fits the slot — that size from just above the slot's mouth, all
  // the way down.
  const scale = useTransform(
    along,
    (p) => FLY + (into.scale - FLY) * smoothstep(curve.set * 0.7, curve.set, p),
  )
  // Tumbling, and coming round end-on by the same point. The turn
  // slows to nothing as it gets there, so there is no snap into line.
  const rotate = useTransform(along, (p) => {
    const left = Math.max(0, 1 - p / curve.set)
    return into.angle + spin * left * left
  })
  const opacity = useTransform(along, (p) => (p > 0 && p < curve.gone ? 1 : 0))

  return (
    <motion.div
      className="absolute left-0 top-0"
      style={{ width: 0, height: 0, x, y, scale, rotate, opacity, willChange: 'transform' }}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        className="absolute left-0 top-0 h-auto max-w-none select-none"
        style={{ width: item.width, transform: 'translate(-50%, -50%)' }}
      />
    </motion.div>
  )
}

/** A cheap deterministic scatter for the confetti. */
function scatter(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** The landing's burst — paper in the provider's colors, thrown from
    the badge and falling through the receipt as it develops. */
export function Confetti({ colors, at }: { colors: string[]; at: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const angle = (i / 30) * Math.PI * 2 + scatter(i) * 0.5
        const reach = 96 + scatter(i + 40) * 120
        return {
          x: Math.cos(angle) * reach,
          y: Math.sin(angle) * reach - 18,
          fall: 46 + scatter(i + 80) * 70,
          w: 5 + scatter(i + 120) * 5,
          h: i % 3 === 0 ? 5 + scatter(i + 120) * 5 : 3 + scatter(i + 160) * 2,
          round: i % 3 === 0,
          turn: (scatter(i + 200) - 0.5) * 900,
          dur: 1.05 + scatter(i + 240) * 0.5,
          color: colors[i % colors.length],
        }
      }),
    [colors],
  )
  return (
    <>
      {bits.map((b, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: -b.w / 2,
            top: -b.h / 2,
            width: b.w,
            height: b.h,
            borderRadius: b.round ? 999 : 1.5,
            background: b.color,
          }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.3, rotate: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: [0, b.x, b.x * 1.1, b.x * 1.14],
            y: [0, b.y, b.y + b.fall * 0.45, b.y + b.fall],
            scale: [0.3, 1, 1, 0.7],
            rotate: [0, b.turn * 0.5, b.turn * 0.8, b.turn],
            transition: {
              delay: at,
              duration: b.dur,
              times: [0, 0.3, 0.65, 1],
              ease: ['easeOut', 'easeIn', 'linear'],
            },
          }}
        />
      ))}
    </>
  )
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** The bag, drawn from its footage: `open` runs 0 (zipped shut) … 1
    (ajar). Between two frames it shows both, weighted — an exact
    cross-fade — so the halves move every screen frame however the
    footage was sampled. */
export function Bag({ frames, open }: { frames: ImageBitmap[]; open: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const g = canvas?.getContext('2d')
    if (!canvas || !g) return
    const last = frames.length - 1
    const draw = (raw: number) => {
      // The two frames either side of this much open, and the mix.
      const v = clamp01(raw)
      let i = 0
      let hi = last
      while (hi - i > 1) {
        const mid = (i + hi) >> 1
        if (FRAME_AT[mid] <= v) i = mid
        else hi = mid
      }
      if (v >= 1) i = last
      const span = i < last ? FRAME_AT[i + 1] - FRAME_AT[i] : 0
      const f = span > 0 ? (v - FRAME_AT[i]) / span : 0
      g.clearRect(0, 0, canvas.width, canvas.height)
      if (f < 0.01 || i === last) {
        g.globalCompositeOperation = 'source-over'
        g.globalAlpha = 1
        g.drawImage(frames[i], 0, 0)
        return
      }
      // 'lighter' adds the two weighted frames: a true mix, edges too.
      g.globalCompositeOperation = 'lighter'
      g.globalAlpha = 1 - f
      g.drawImage(frames[i], 0, 0)
      g.globalAlpha = f
      g.drawImage(frames[i + 1], 0, 0)
    }
    draw(open.get())
    return open.on('change', draw)
  }, [frames, open])
  return (
    <canvas
      ref={ref}
      width={FRAME_PX.w}
      height={FRAME_PX.h}
      aria-hidden="true"
      className="absolute inset-0 size-full"
    />
  )
}

/** The dark of the slot, over the packing: clear at its mouth, black a
    little way down. Each piece goes into it whole and is lost from its
    leading end up — never cut off, and nothing of the bag's inside
    shows through it. Its edges follow the two halves, so it is only
    ever as wide as the slot is. */
export function SlotDark({ open }: { open: MotionValue<number> }) {
  const opacity = useTransform(open, [0.3, 0.45], [0, 1])
  const left = useTransform(open, SLOT_AT, SLOT_LEFT)
  const right = useTransform(open, SLOT_AT, SLOT_RIGHT)
  const clipPath = useTransform(
    [left, right],
    ([l, r]: number[]) => `inset(0px ${CASE.slot.r - r}px 0px ${l - CASE.slot.l}px)`,
  )
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        left: CASE.slot.l,
        top: CASE.slot.top,
        width: CASE.slot.r - CASE.slot.l,
        height: CASE.slot.bottom - CASE.slot.top,
        opacity,
        clipPath,
        background: `linear-gradient(to bottom, rgba(5,5,6,0) 0px, rgba(5,5,6,0.62) ${DARK * 0.4}px, rgb(5,5,6) ${DARK}px)`,
      }}
    />
  )
}

/**
 * The camera. It looks at the middle of the bag's front face (off the
 * act's anchor, display px), and its move is a zoom about that point:
 * a slow creep while the bag is being packed, then a rush in until the
 * face is all there is. Zoom is worked in logs, so a steady input is a
 * steady-looking move.
 */
const FACE = { x: (588 - 552) * CASE_SCALE, y: (350 - 409) * CASE_SCALE }
/** How far in it has crept by the time the bag shuts, and how long the
    creep takes to get going, s. */
const CREEP = 1.08
const CREEP_IN = 0.4
/** How far in it ends: the face covers the screen from about 4.2. */
const FLOOD = 5.6
/** The rush's shape: slow off the creep, then all at once. */
const RUSH = 2.6
/** The shell's ribs give way to its flat color between these zooms. */
const FLAT_FROM = Math.log(3.3)
const FLAT_BY = Math.log(4.7)
/** The pull back: the color draws in to the badge's disc. */
const IRIS_EASE = cubicBezier(0.6, 0, 0.15, 1)

/** The check: the badge's own, and how much bigger it is drawn on the
    flood. */
const CHECK = 96
const BIG = 3.4
const CHECK_D = 'M5 12.5 10 17.5 19 7'
const INK = '#17141b'

/** What the check is drawn in on a shell this color: ink on a light
    one (Expedia's yellow), white on the rest. */
function inkOn(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const lum =
    (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
  return lum > 0.6 ? INK : '#ffffff'
}

export function SuitcaseFloodPack({
  art,
  packing,
  shell,
  colors,
  t: T,
}: {
  art: SuitcaseTripArt
  /** What goes into the bag, in the order it is thrown. */
  packing: PackedPiece[]
  /** The shell color — what the screen floods with. */
  shell: string
  /** The provider's palette, for the glow, the confetti and the badge. */
  colors: string[]
  /** The run's clock, for this many pieces. */
  t: SuitcaseFloodT
}) {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const root = useRef<HTMLDivElement>(null)
  const confetti = useMemo(() => [...colors, shell, '#ffffff'], [colors, shell])
  const ink = useMemo(() => inkOn(shell), [shell])
  const stream = useMemo<Placement[]>(
    () =>
      packing.map((piece, i) => ({
        ...piece,
        ...THROWS[i % THROWS.length],
        ratio: art.pieces[piece.id].ratio,
      })),
    [packing, art],
  )

  // Where things are: the act plays mid-screen, `stage` below the
  // badge's seat; and the screen itself, in this stage's coordinates —
  // what the flood has to cover.
  const [box, setBox] = useState({ stage: 0, left: 0, top: 0, w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = root.current
    const host = el?.offsetParent as HTMLElement | null
    if (!el || !host) return
    setBox({
      stage: Math.max(0, host.clientHeight / 2 + SINK - (el.offsetTop + CY)),
      left: el.offsetLeft,
      top: el.offsetTop,
      w: host.clientWidth,
      h: host.clientHeight,
    })
  }, [])

  // The run's clock, s. The camera and the flood are functions of it.
  const clock = useMotionValue(0)
  // The bag: 0 = zipped shut … 1 = standing ajar.
  const open = useMotionValue(0)
  // Its roll in, and its lean off its speed.
  const roll = useMotionValue(ROLL)
  const lean = useMotionValue(LEAN)
  const there = useMotionValue(0)
  // The check's stroke, 0…1.
  const draw = useMotionValue(0)

  /** The camera's zoom at a moment, in logs. */
  const logZoom = (t: number) => {
    const slope = Math.log(CREEP) / (T.close - T.open)
    const d = Math.max(0, Math.min(t, T.flood) - T.open)
    const span = T.flood - T.open - CREEP_IN / 2
    // The creep eases off a standstill, then holds its pace — right
    // through the rush, which is added on top, so the two join without
    // a seam.
    const creep = slope * (d < CREEP_IN ? (d * d) / (2 * CREEP_IN) : d - CREEP_IN / 2)
    const u = clamp01((t - T.push) / (T.flood - T.push))
    return creep + (Math.log(FLOOD) - slope * span) * Math.pow(u, RUSH)
  }
  const zoom = useTransform(clock, (t) => Math.exp(logZoom(t)))
  const bagShown = useTransform([there, clock], ([v, t]: number[]) => (t < T.flood + 0.04 ? v : 0))

  // The flood: where the camera is looking, and how far that is from
  // the screen's furthest corner — the disc that just covers it.
  const px = CX + FACE.x
  const py = CY + box.stage + FACE.y
  const r0 =
    Math.hypot(
      Math.max(px + box.left, box.w - px - box.left),
      Math.max(py + box.top, box.h - py - box.top),
    ) + 6
  const kEnd = LINE_R / r0
  /** The pull back at a moment: 0 = the flood, 1 = the badge's disc. */
  const pull = (t: number) => IRIS_EASE(clamp01((t - T.iris) / T.irisDur))
  /** The disc's middle as it draws in: one zoom out, about a fixed
      point, that ends with it on the badge's seat. */
  const middle = (q: number): [number, number] => {
    const f = (Math.pow(kEnd, q) - kEnd) / (1 - kEnd)
    return [CX + (px - CX) * f, CY + (py - CY) * f]
  }
  const floodClip = useTransform(clock, (t) => {
    const q = pull(t)
    const [x, y] = middle(q)
    return `circle(${(r0 * Math.pow(kEnd, q)).toFixed(2)}px at ${(x + box.left).toFixed(2)}px ${(y + box.top).toFixed(2)}px)`
  })
  // The shell's ribs give way to flat color as the face fills the
  // screen; at the seat, the color drains away to the badge under it.
  const floodOpacity = useTransform(clock, (t) =>
    t < T.iris
      ? smoothstep(FLAT_FROM, FLAT_BY, logZoom(t))
      : 1 - clamp01((t - (T.land - 0.04)) / 0.3),
  )
  // The check rides the disc's middle, and draws in with it.
  const checkX = useTransform(clock, (t) => middle(pull(t))[0])
  const checkY = useTransform(clock, (t) => middle(pull(t))[1])
  const checkScale = useTransform(clock, (t) => Math.pow(BIG, -pull(t)))
  // Seated, it gives way to the badge's own check — once that one is
  // fully there over it, so the check never dims.
  const checkOpacity = useTransform(clock, (t) =>
    t < T.checkIn ? 0 : 1 - clamp01((t - (T.land + 0.16)) / 0.15),
  )

  useEffect(() => {
    if (reduced) return
    const shut = T.close + T.closeDur
    const arrive = { delay: T.caseIn, duration: T.caseInDur, ease: [0.22, 0.68, 0.25, 1] as const }
    const runs = [
      animate(clock, T.end, { duration: T.end, ease: 'linear' }),
      // Ajar while the packing goes in, then shut on the lot.
      animate(open, [0, 0, 1, 1, 0], {
        duration: shut,
        times: [0, T.open, T.open + T.openDur, T.close, shut].map((v) => v / shut),
        ease: ['linear', [0.4, 0, 0.2, 1], 'linear', [0.5, 0, 0.25, 1]],
      }),
      // In from the right, standing up as it stops.
      animate(there, 1, { delay: T.caseIn, duration: 0.1, ease: 'linear' }),
      animate(roll, 0, arrive),
      animate(lean, 0, arrive),
      // The check, on the flood.
      animate(draw, 1, { delay: T.checkIn, duration: T.checkDur, ease: [0.4, 0, 0.2, 1] }),
    ]
    return () => runs.forEach((r) => r.stop())
  }, [reduced, T, clock, open, there, roll, lean, draw])

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={colors}
      ring={{ mode: 'ripple', at: T.land, from: 1.5 }}
      glowAt={T.land - 0.05}
      discAt={T.land - 0.06}
      checkAt={T.land}
      // The flood's check is the badge's: it rides in on the color.
      check={reduced}
    />
  )

  if (reduced) {
    return (
      <div ref={root}>
        <HeroStage badge={badge} />
      </div>
    )
  }

  return (
    <div ref={root}>
      <HeroStage badge={badge}>
        {/* The arrival, at the badge's seat: a shockwave and confetti. */}
        <div className="absolute" style={{ left: CX, top: CY, width: 0, height: 0 }}>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full"
            style={{
              left: -DISC / 2,
              top: -DISC / 2,
              width: DISC,
              height: DISC,
              border: `2px solid ${colors[0]}`,
              boxShadow: `0 0 20px ${colors[0]}`,
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: [0, 0.8, 0],
              scale: [0.9, 1.5, 2.3],
              transition: { delay: T.land, duration: 0.8, times: [0, 0.2, 1], ease: 'easeOut' },
            }}
          />
          <Confetti colors={confetti} at={T.land} />
        </div>

        {/* The bag's stage: mid-screen. The bag's center sits on it. */}
        <motion.div
          className="absolute"
          style={{ left: CX, top: CY, width: 0, height: 0, y: box.stage }}
        >
          {/* The provider's light, pooled behind the case. */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{ left: -230, top: -230, width: 460, height: 420 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0.4, 1, 1, 0] }}
            transition={{
              delay: T.caseIn,
              duration: T.flood - T.caseIn,
              // Dim while the bag rolls in; it swells as the bag comes
              // ajar, and is lost behind the bag as the camera goes in.
              times: [
                0,
                ...[T.caseIn + 0.4, T.open, T.open + T.openDur, T.push + 0.2].map(
                  (t) => (t - T.caseIn) / (T.flood - T.caseIn),
                ),
                1,
              ],
              ease: 'easeInOut',
            }}
          >
            {[
              { left: 10, top: 30, size: 250, c: colors[0], o: 0.46 },
              { left: 210, top: 150, size: 240, c: colors[1 % colors.length], o: 0.36 },
              { left: 110, top: 210, size: 220, c: colors[2 % colors.length], o: 0.28 },
            ].map((s, i) => (
              <span
                key={i}
                className="absolute rounded-full"
                style={{
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  opacity: s.o,
                  background: `radial-gradient(circle, ${s.c} 0%, transparent 64%)`,
                  filter: 'blur(34px)',
                }}
              />
            ))}
          </motion.div>

          {/* The camera: everything of the bag's, zoomed about its face. */}
          <motion.div
            className="absolute left-0 top-0"
            style={{
              width: 0,
              height: 0,
              transformOrigin: `${FACE.x}px ${FACE.y}px`,
              scale: zoom,
              opacity: bagShown,
            }}
          >
            {/* The bag rolls in, leaning about its wheels. */}
            <motion.div
              className="absolute left-0 top-0"
              style={{
                transformOrigin: `0px ${CASE.floor - CASE.cy}px`,
                x: roll,
                rotate: lean,
              }}
            >
              {/* The case's box, the shut bag's center on the anchor. */}
              <div
                className="absolute"
                style={{ left: -CASE.cx, top: -CASE.cy, width: CASE.w, height: CASE.h }}
              >
                {/* Its shadow on the floor, under the wheels. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute rounded-[50%]"
                  style={{
                    left: CASE.cx - 90,
                    top: CASE.floor - 13,
                    width: 180,
                    height: 24,
                    background: 'radial-gradient(closest-side, rgba(0,0,0,0.6), rgba(0,0,0,0))',
                  }}
                />
                <Bag frames={art.frames} open={open} />
                {/* The packing, going into the slot, and the slot's dark
                    over it. */}
                <div className="absolute inset-0">
                  {stream.map((item, order) => (
                    <Packed
                      key={item.id}
                      item={item}
                      order={order}
                      src={art.pieces[item.id].src}
                      delay={T.pack + order * T.packGap}
                      duration={T.flight}
                      x={SLOT_X + (((order * 3) % 5) - 2) * 1.2}
                    />
                  ))}
                </div>
                <SlotDark open={open} />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* The flood: the shell's color, over the whole screen, then
            drawn in to a disc on the badge's seat. Over the receipt's
            rows, which develop in the dark it leaves. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: -box.left,
            top: -box.top,
            width: box.w,
            height: box.h,
            zIndex: 20,
            background: shell,
            opacity: floodOpacity,
            clipPath: floodClip,
          }}
        />

        {/* The check: drawn big on the flood, riding the disc in. It is
            drawn at its big size and scaled down, so it is sharp at both. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0"
          style={{
            width: 0,
            height: 0,
            zIndex: 21,
            x: checkX,
            y: checkY,
            scale: checkScale,
            opacity: checkOpacity,
          }}
        >
          <svg
            width={CHECK * BIG}
            height={CHECK * BIG}
            viewBox="0 0 24 24"
            fill="none"
            className="absolute"
            style={{ left: (-CHECK * BIG) / 2, top: (-CHECK * BIG) / 2 }}
          >
            <motion.path
              d={CHECK_D}
              stroke={ink}
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ pathLength: draw }}
            />
          </svg>
        </motion.div>
        {/* Seated, it is the badge's check: white, in its own light. */}
        <motion.svg
          aria-hidden="true"
          width={CHECK}
          height={CHECK}
          viewBox="0 0 24 24"
          fill="none"
          className="pointer-events-none absolute"
          style={{
            left: CX - CHECK / 2,
            top: CY - CHECK / 2,
            zIndex: 22,
            filter: 'drop-shadow(0 0 14px rgba(255,255,255,0.3))',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: T.land - 0.06, duration: 0.2, ease: 'linear' } }}
        >
          <path
            d={CHECK_D}
            stroke="#fff"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </HeroStage>
    </div>
  )
}
