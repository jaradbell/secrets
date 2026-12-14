/**
 * 9O's hero — 9N's poster, packed from every side, and the bag itself
 * becomes the check.
 *
 * The screen is the provider's color and the bag stands in the middle
 * of it, in the same color. The trip's things come at it from beyond
 * every edge of the screen at once — top, sides, corners, below — each
 * on its own way round the bag to the one place they can go in: over
 * its top and down into the slot, turned end-on and drawn in to fit,
 * as in 9J, with nothing of the bag's inside on show. They are timed
 * to reach it one after another. The bag shuts.
 *
 * Then there is no badge and no drawn tick. The shut bag melts and
 * folds into a check mark made of its own ribbed shell — footage, like
 * the bag, so it is one object the whole way — in a bloom of light and
 * a scatter of glints, drawing in and rising to the top of the receipt
 * as it changes while the color lifts off the screen ahead of it. It
 * comes to rest as the receipt's hero, and light runs across it.
 *
 * Only transforms, opacity and the footage's frames move, and nothing
 * bounces.
 *
 * Every beat is a delay off the run's clock (suitcaseMorphTimeline.ts).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import type { PackedPiece } from '../suitcaseTrips'
import { CX, CY, HeroStage } from './restaurantBits'
import { CASE, MORPH_AT, MORPH_BOX, MORPH_PX, type SuitcaseMorphArt } from './suitcaseArt'
import {
  Bag,
  DARK,
  DEPTH,
  PLUMB,
  SET,
  SINK,
  SLOT_X,
  SlotDark,
  entry,
  smoothstep,
  type Placement,
} from './SuitcaseFloodPack'
import { FLIGHT_EASE, type SuitcaseMorphT } from './suitcaseMorphTimeline'

/** A piece as it comes onto the screen, and as it comes round the bag,
    against its drawn size: it starts near, and flies away into the bag. */
const FLY = 2.4
const NEAR = 1.75
/** The bag's entrance: how small it starts, and how far below its place. */
const POP_FROM = 0.62
const POP_DROP = 46
/** The check at rest at the top of the receipt, against its size as
    the bag mid-screen. */
const REST = 0.88
/** How far below the screen the color's trailing edge hangs: its curve. */
const EDGE = 70

const DEG = Math.PI / 180
/** Each piece comes from this much further round than the one before:
    the golden angle, so any number of them is spread all the way round. */
const GOLDEN = 137.508 * DEG
/** Where the first comes from: up and to the right. */
const FIRST = -52 * DEG
/** How far beyond the screen's edge a piece starts. */
const OUT = 170
/** The way round the bag, clear of it: how far out at its sides, above
    it and below it. */
const RING = { x: 172, up: 290, down: 236 }
/** Where a piece leaves that for the slot: upper right, or upper left. */
const LEAVE_RIGHT = -55 * DEG
const LEAVE_LEFT = -148 * DEG
/** How far above the plumb point every path turns straight down. */
const COLUMN = 130

export type Screen = { l: number; t: number; r: number; b: number }

/**
 * One piece's path, in the case box's coordinates, as a function of how
 * far along it the piece is (0…1, by distance — so a steady input is a
 * steady speed, whatever the path's shape).
 *
 * It comes from beyond the screen's edge in its own direction, straight
 * at the bag; goes round it, clear of it, by whichever side is nearer;
 * and turns down over the slot at `ex`, so it is going straight down
 * well before it reaches the slot's mouth. The path is one smooth curve
 * through those marks (a quadratic spline, which cuts every corner and
 * never overshoots one).
 */
export function inbound(order: number, ex: number, screen: Screen) {
  const bx = CASE.cx
  const by = CASE.cy
  const top = CASE.slot.top - PLUMB
  const end = CASE.slot.top + DEPTH

  // Its direction, from the bag: -90° is straight up. Kept in
  // (-270°, 90°], so the bag's right side runs 90° … -90° and its left
  // -270° … -90°, each from below it to above it.
  let from = (FIRST + order * GOLDEN) % (2 * Math.PI)
  if (from > 90 * DEG) from -= 2 * Math.PI
  const cos = Math.cos(from)
  const sin = Math.sin(from)
  const reach =
    Math.min(
      cos > 1e-6 ? (screen.r - bx) / cos : cos < -1e-6 ? (screen.l - bx) / cos : Infinity,
      sin > 1e-6 ? (screen.b - by) / sin : sin < -1e-6 ? (screen.t - by) / sin : Infinity,
    ) + OUT

  const ring = (phi: number): [number, number] => [
    bx + RING.x * Math.cos(phi),
    by + (Math.sin(phi) < 0 ? RING.up : RING.down) * Math.sin(phi),
  ]
  const marks: [number, number][] = [[bx + cos * reach, by + sin * reach]]
  const right = from > -90 * DEG
  const leave = right ? LEAVE_RIGHT : LEAVE_LEFT
  const round = right ? from - leave : leave - from
  if (round > 14 * DEG) {
    // Round the bag, in steps of 40° or less, to where it leaves.
    const steps = Math.ceil(round / (40 * DEG))
    for (let i = 0; i <= steps; i++) marks.push(ring(from + ((leave - from) * i) / steps))
  }
  marks.push([ex, top - COLUMN], [ex, top], [ex, end])

  // The spline: a straight run to the first mark's near side, a curve
  // past each mark, a straight run to the last.
  const xs: number[] = []
  const ys: number[] = []
  const push = (x: number, y: number) => {
    xs.push(x)
    ys.push(y)
  }
  const mid = (i: number): [number, number] => [
    (marks[i][0] + marks[i + 1][0]) / 2,
    (marks[i][1] + marks[i + 1][1]) / 2,
  ]
  const n = marks.length - 1
  push(marks[0][0], marks[0][1])
  /** Where the last turn — down over the slot — begins, as a sample. */
  let turn = 0
  for (let i = 1; i < n; i++) {
    const [ax, ay] = i === 1 ? marks[0] : mid(i - 1)
    const [cx, cy] = marks[i]
    const [dx, dy] = i === n - 1 ? marks[n] : mid(i)
    if (i === n - 2) turn = xs.length - 1
    for (let k = 1; k <= 28; k++) {
      const u = k / 28
      const v = 1 - u
      push(v * v * ax + 2 * v * u * cx + u * u * dx, v * v * ay + 2 * v * u * cy + u * u * dy)
    }
  }
  const last = xs.length - 1
  const run = new Float32Array(last + 1)
  for (let i = 1; i <= last; i++) {
    run[i] = run[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1])
  }
  const total = run[last]

  const at = (p: number): [number, number] => {
    const want = Math.min(1, Math.max(0, p)) * total
    let lo = 0
    let hi = last
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (run[m] <= want) lo = m
      else hi = m
    }
    const span = run[hi] - run[lo]
    const f = span > 0 ? (want - run[lo]) / span : 0
    return [xs[lo] + (xs[hi] - xs[lo]) * f, ys[lo] + (ys[hi] - ys[lo]) * f]
  }
  // How far along it is at a depth below the slot's mouth, on the drop.
  const atDepth = (d: number) => (total - (DEPTH - d)) / total
  return {
    at,
    /** Its length, px. */
    total,
    /** By the bag: come in from the edge. */
    near: Math.min(0.5, (reach - RING.x) / total),
    /** Turning down over the slot. */
    turn: Math.max(0.4, run[turn] / total),
    /** Set: turned and drawn in, just above the mouth. */
    set: atDepth(-SET),
    /** Gone: all of it under the dark — the slot can close over it. */
    gone: atDepth(DARK + 42),
  }
}
type Path = ReturnType<typeof inbound>

/** A piece's pace along its path: already moving as it comes onto the
    screen, gathering speed round the bag, and slowing into the slot's
    dark. No stops and no jolts while it can be seen. */
const PACE = (t: number) => 0.45 * t + 0.55 * FLIGHT_EASE(t)

/** How far off plumb each piece is as it goes in, deg, in turn. */
const TILTS = [-5, 6, -6, 4, 7, -7, -4, 6, 5, 9, 5, -3]

/** One piece of packing. Everything about it — where it is, its size,
    its turn — is read off one number, how far along its path it is,
    so the three can never disagree. */
function Inbound({
  item,
  order,
  src,
  path,
  delay,
  duration,
}: {
  item: Placement
  order: number
  src: string
  path: Path
  delay: number
  duration: number
}) {
  const along = useMotionValue(0)
  const into = useMemo(() => entry(item), [item])
  const spin = (order % 2 ? -1 : 1) * (130 + (order % 4) * 36)

  useEffect(() => {
    const run = animate(along, 1, { delay, duration, ease: PACE })
    return () => run.stop()
  }, [along, delay, duration])

  const x = useTransform(along, (p) => path.at(p)[0])
  const y = useTransform(along, (p) => path.at(p)[1])
  // Near and big as it comes onto the screen, further off by the time
  // it is at the bag; then, over the top and down, drawn in until it
  // fits the slot — that size from just above the slot's mouth, all
  // the way down.
  const scale = useTransform(along, (p) => {
    const flown = FLY + (NEAR - FLY) * smoothstep(0, path.near, p)
    return flown + (into.scale - flown) * smoothstep(path.turn, path.set, p)
  })
  // Tumbling, and coming round end-on by the same point. The turn
  // slows to nothing as it gets there, so there is no snap into line.
  const rotate = useTransform(along, (p) => {
    const left = Math.max(0, 1 - p / path.set)
    return into.angle + spin * left * left
  })
  const opacity = useTransform(along, (p) => (p > 0 && p < path.gone ? 1 : 0))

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

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/** The bag becoming the check, drawn from its footage: `at` runs 0 (the
    shut bag) … 1 (the check). Between two frames it shows both,
    weighted — an exact cross-fade — so it moves every screen frame. */
function Morph({ frames, at }: { frames: ImageBitmap[]; at: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const g = canvas?.getContext('2d')
    if (!canvas || !g) return
    const last = frames.length - 1
    const draw = (raw: number) => {
      const v = clamp01(raw)
      let i = 0
      let hi = last
      while (hi - i > 1) {
        const m = (i + hi) >> 1
        if (MORPH_AT[m] <= v) i = m
        else hi = m
      }
      if (v >= 1) i = last
      const span = i < last ? MORPH_AT[i + 1] - MORPH_AT[i] : 0
      const f = span > 0 ? (v - MORPH_AT[i]) / span : 0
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
    draw(at.get())
    return at.on('change', draw)
  }, [frames, at])
  return (
    <canvas
      ref={ref}
      width={MORPH_PX.w}
      height={MORPH_PX.h}
      aria-hidden="true"
      className="absolute inset-0 size-full"
    />
  )
}

/** A cheap deterministic scatter. */
function scatter(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** A four-pointed glint. */
const STAR =
  'M0 -12C1 -3.4 3.4 -1 12 0C3.4 1 1 3.4 0 12C-1 3.4 -3.4 1 -12 0C-3.4 -1 -1 -3.4 0 -12Z'

/** One glint: it opens, turns a little, and closes. With `every`, it
    comes back that many seconds later, for as long as the receipt is up. */
function Glint({
  x,
  y,
  size,
  delay,
  dur,
  every,
  color = '#ffffff',
}: {
  x: number
  y: number
  size: number
  delay: number
  dur: number
  every?: number
  color?: string
}) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="-12 -12 24 24"
      className="pointer-events-none absolute"
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
      initial={{ opacity: 0, scale: 0, rotate: -20 }}
      animate={{ opacity: [0, 1, 0], scale: [0, 1, 0], rotate: [-20, 25, 70] }}
      transition={{
        delay,
        duration: dur,
        times: [0, 0.42, 1],
        ease: 'easeInOut',
        ...(every ? { repeat: Infinity, repeatDelay: every } : null),
      }}
    >
      <path d={STAR} fill={color} />
    </motion.svg>
  )
}

/** Where the check's light catches once it is at rest, off its middle
    (display px, at rest), and how often. */
const CATCH = [
  { x: 74, y: -62, size: 22, after: 0.5, every: 3.4 },
  { x: -80, y: -6, size: 14, after: 1.3, every: 4.3 },
  { x: 14, y: 62, size: 12, after: 2.2, every: 5.1 },
]

export function SuitcaseMorphPack({
  art,
  packing,
  shell,
  colors,
  t: T,
}: {
  art: SuitcaseMorphArt
  /** What goes into the bag, in the order it lands. */
  packing: PackedPiece[]
  /** The shell color — the bag's, the check's, and the screen's. */
  shell: string
  /** The provider's palette, for the light behind the check at rest. */
  colors: string[]
  /** The run's clock, for this many pieces. */
  t: SuitcaseMorphT
}) {
  const reduced = useReducedMotion() ?? false
  const root = useRef<HTMLDivElement>(null)
  const stream = useMemo<Placement[]>(
    () =>
      packing.map((piece, i) => ({
        ...piece,
        tilt: TILTS[i % TILTS.length],
        from: [0, 0],
        ratio: art.pieces[piece.id].ratio,
      })),
    [packing, art],
  )

  // Where things are: the act plays mid-screen, `stage` below the
  // hero's seat at the top of the receipt; and the screen itself, in
  // this stage's coordinates — what the color has to cover.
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

  // Every piece's way in, and when it sets off: the long ways round
  // take longer and start sooner, so the landings come one after
  // another, `packGap` apart.
  const flights = useMemo(() => {
    if (!box.w) return []
    const screen: Screen = {
      l: -box.left - CX + CASE.cx,
      t: -box.top - (CY + box.stage) + CASE.cy,
      r: -box.left - CX + CASE.cx + box.w,
      b: -box.top - (CY + box.stage) + CASE.cy + box.h,
    }
    const paths = stream.map((_, order) =>
      inbound(order, SLOT_X + (((order * 3) % 5) - 2) * 1.2, screen),
    )
    const longest = Math.max(...paths.map((p) => p.total))
    return paths.map((path, order) => {
      const duration = T.flight * (0.7 + 0.3 * (path.total / longest))
      return { path, duration, delay: T.pack + order * T.packGap + (T.flight - duration) }
    })
  }, [box, stream, T])

  // The bag: 0 = zipped shut … 1 = standing ajar.
  const open = useMotionValue(0)
  // Its entrance, and its rise to the top of the receipt, each 0…1.
  const pop = useMotionValue(reduced ? 1 : 0)
  const rise = useMotionValue(reduced ? 1 : 0)
  // The color lifting off the screen, 0…1.
  const wipe = useMotionValue(reduced ? 1 : 0)
  // The bag becoming the check, 0…1; and the footage of that taking
  // over from the footage of the bag, 0…1.
  const morph = useMotionValue(reduced ? 1 : 0)
  const swap = useMotionValue(reduced ? 1 : 0)

  const heroY = useTransform(
    [pop, rise],
    ([p, r]: number[]) => box.stage * (1 - r) + POP_DROP * (1 - p),
  )
  const heroScale = useTransform(
    [pop, rise],
    ([p, r]: number[]) => (POP_FROM + (1 - POP_FROM) * p) * (1 + (REST - 1) * r),
  )
  const heroOpacity = useTransform(pop, [0, 0.4], [0, 1])
  const wipeY = useTransform(wipe, (w) => -w * (box.h + EDGE))
  const bagOpacity = useTransform(swap, (s) => (s >= 1 ? 0 : 1))
  // The floor goes with the wheels.
  const shadow = useTransform(morph, [0, 0.3], [1, 0])
  // It brightens as it changes, as if lit from inside.
  const lit = useTransform(morph, (m) => `brightness(${1 + 0.22 * Math.sin(Math.PI * clamp01(m))})`)

  useEffect(() => {
    if (reduced) return
    const shut = T.close + T.closeDur
    const runs = [
      animate(pop, 1, { delay: T.bagIn, duration: T.bagInDur, ease: [0.16, 1, 0.3, 1] }),
      // Ajar while the packing goes in, then shut on the lot.
      animate(open, [0, 0, 1, 1, 0], {
        duration: shut,
        times: [0, T.open, T.open + T.openDur, T.close, shut].map((v) => v / shut),
        ease: ['linear', [0.4, 0, 0.2, 1], 'linear', [0.5, 0, 0.25, 1]],
      }),
      // One take of footage hands over to the other on the shut bag,
      // which is the same frame in both.
      animate(swap, 1, { delay: T.morph - 0.1, duration: 0.1, ease: 'linear' }),
      // The footage has its own gathering and settling, so it is
      // played all but straight through: under way at once, and eased
      // only into its end.
      animate(morph, 1, { delay: T.morph, duration: T.morphDur, ease: [0.25, 0.25, 0.5, 1] }),
      // It draws in and rises as it changes, and the color lifts off
      // the screen ahead of it.
      animate(rise, 1, { delay: T.rise, duration: T.riseDur, ease: [0.5, 0, 0.2, 1] }),
      animate(wipe, 1, { delay: T.wipe, duration: T.wipeDur, ease: [0.55, 0, 0.3, 1] }),
    ]
    return () => runs.forEach((r) => r.stop())
  }, [reduced, T, pop, open, swap, morph, rise, wipe])

  // The glints thrown off as it changes: round it, in the hero's own
  // space, so they travel with it.
  const sparks = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2 + scatter(i) * 0.6
        const far = 92 + scatter(i + 30) * 78
        return {
          x: Math.cos(angle) * far,
          y: Math.sin(angle) * far * 1.05 - 6,
          size: 9 + scatter(i + 60) * 17,
          // Spread over the change, whatever its length.
          delay: T.morph + T.morphDur * (0.14 + ((i * 5) % 14) * 0.058),
          dur: 0.45 + scatter(i + 90) * 0.3,
        }
      }),
    [T],
  )

  return (
    <div ref={root}>
      <HeroStage badge={null}>
        {/* The screen: the provider's color, flat, a little lifted
            behind the bag. It hangs below the screen's foot by its
            curved edge, and lifts off upward. */}
        {!reduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              left: -box.left,
              top: -box.top,
              width: box.w,
              height: box.h + EDGE,
              y: wipeY,
              borderRadius: `0 0 50% 50% / 0 0 ${EDGE}px ${EDGE}px`,
              background: `radial-gradient(75% 46% at 50% 50%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 100%), ${shell}`,
            }}
          />
        )}

        {/* The provider's light behind the check, once it is at rest on
            the receipt's dark. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{ left: CX - 150, top: CY - 140, width: 300, height: 280 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={reduced ? { duration: 0 } : { delay: T.land - 0.3, duration: 0.7, ease: 'easeOut' }}
        >
          {[
            { left: 14, top: 16, size: 170, c: colors[0], o: 0.5 },
            { left: 128, top: 84, size: 164, c: colors[1 % colors.length], o: 0.38 },
            { left: 66, top: 122, size: 150, c: colors[2 % colors.length], o: 0.3 },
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
                filter: 'blur(26px)',
              }}
            />
          ))}
        </motion.div>

        {/* The hero: the bag mid-screen for the act, then — the check
            by now — at the top of the receipt. Its center rides the
            anchor. */}
        <motion.div
          className="absolute"
          style={{
            left: CX,
            top: CY,
            width: 0,
            height: 0,
            y: heroY,
            scale: heroScale,
            opacity: heroOpacity,
          }}
        >
          {/* The bloom: light behind it as it changes. */}
          {!reduced && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full"
              style={{
                left: -190,
                top: -190,
                width: 380,
                height: 380,
                background: `radial-gradient(closest-side, color-mix(in srgb, ${shell} 45%, white) 0%, color-mix(in srgb, ${shell} 60%, transparent) 36%, color-mix(in srgb, ${shell} 0%, transparent) 100%)`,
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 0.8, 0], scale: [0.5, 1, 1.2] }}
              transition={{
                delay: T.morph + 0.05,
                duration: T.morphDur,
                times: [0, 0.45, 1],
                ease: 'easeInOut',
              }}
            />
          )}

          {/* The case's box, the shut bag's center on the anchor. */}
          <div
            className="absolute"
            style={{ left: -CASE.cx, top: -CASE.cy, width: CASE.w, height: CASE.h }}
          >
            {/* Its shadow on the floor, under the wheels. */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute rounded-[50%]"
              style={{
                left: CASE.cx - 90,
                top: CASE.floor - 13,
                width: 180,
                height: 24,
                opacity: shadow,
                background: 'radial-gradient(closest-side, rgba(0,0,0,0.42), rgba(0,0,0,0))',
              }}
            />
            <motion.div className="absolute inset-0" style={{ opacity: bagOpacity }}>
              <Bag frames={art.frames} open={open} />
            </motion.div>
            {/* The packing, coming in from every side and into the
                slot, and the slot's dark over it. */}
            {!reduced && (
              <div className="absolute inset-0">
                {flights.map((flight, order) => (
                  <Inbound
                    key={stream[order].id}
                    item={stream[order]}
                    order={order}
                    src={art.pieces[stream[order].id].src}
                    path={flight.path}
                    delay={flight.delay}
                    duration={flight.duration}
                  />
                ))}
              </div>
            )}
            <SlotDark open={open} />

            {/* The bag becoming the check: the same shot, taken over
                from the bag's footage on the shut frame. */}
            <motion.div
              className="absolute"
              style={{
                left: MORPH_BOX.left,
                top: MORPH_BOX.top,
                width: MORPH_BOX.w,
                height: MORPH_BOX.h,
                opacity: swap,
                filter: reduced ? undefined : lit,
              }}
            >
              <Morph frames={art.morph.frames} at={morph} />
              {/* Light running across the check, in its shape, once it
                  is whole — and again, now and then. */}
              {!reduced && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  style={{
                    WebkitMaskImage: `url(${art.morph.check})`,
                    maskImage: `url(${art.morph.check})`,
                    WebkitMaskSize: '100% 100%',
                    maskSize: '100% 100%',
                  }}
                >
                  <motion.div
                    className="absolute inset-y-[-20%] left-0 w-[46%]"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.62) 50%, rgba(255,255,255,0) 100%)',
                      skewX: -22,
                    }}
                    initial={{ x: '-130%' }}
                    animate={{ x: '260%' }}
                    transition={{
                      delay: T.done - 0.12,
                      duration: 0.85,
                      ease: [0.4, 0, 0.3, 1],
                      repeat: Infinity,
                      repeatDelay: 4.2,
                    }}
                  />
                </div>
              )}
            </motion.div>
          </div>

          {/* The glints thrown off as it changes. */}
          {!reduced && sparks.map((s, i) => <Glint key={i} {...s} />)}
        </motion.div>

        {/* Where the light catches on the check at rest, now and then. */}
        {!reduced &&
          CATCH.map((c, i) => (
            <Glint
              key={i}
              x={CX + c.x}
              y={CY + c.y}
              size={c.size}
              delay={T.done + c.after}
              dur={0.9}
              every={c.every}
            />
          ))}
      </HeroStage>
    </div>
  )
}
