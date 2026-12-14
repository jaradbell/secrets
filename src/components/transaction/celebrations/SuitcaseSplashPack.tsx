/**
 * 9N's hero — the Whatnot splash, with the suitcase where the logo is.
 *
 * In that splash a logo sits in the middle of a flat brand color, a
 * collage of cut-out things swirls around it, and when the things have
 * gone the logo is the one element that carries over: it shrinks and
 * rises to the top of the next screen, which forms under it.
 *
 * Here the screen is the provider's color and the bag stands in the
 * middle of it, in the same color. The trip's things come whirling in
 * around it, one after another along one spiral — in from beyond the
 * screen's edge, under the bag, up its side, over its top — and drop
 * into it: turned end-on and drawn in to fit the slot, as in 9J, with
 * nothing of the bag's inside on show. The bag shuts. Then it draws in
 * and rises to the top of the receipt while the color lifts off the
 * screen ahead of it, and it stays there — still the suitcase, a check
 * on its corner — as the receipt's hero.
 *
 * The bag is footage and the packing photographs (suitcaseArt.ts). Only
 * transforms and opacity move, and nothing bounces.
 *
 * Every beat is a delay off the run's clock (suitcaseSplashTimeline.ts).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import type { PackedPiece } from '../suitcaseTrips'
import { CX, CY, HeroStage } from './restaurantBits'
import { CASE, type SuitcaseTripArt } from './suitcaseArt'
import {
  Bag,
  Confetti,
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
import { FLIGHT_EASE, type SuitcaseSplashT } from './suitcaseSplashTimeline'

/** A piece on its way round, against its drawn size. */
const FLY = 2
/** The bag's entrance: how small it starts, and how far below its place. */
const POP_FROM = 0.62
const POP_DROP = 46
/** The bag at rest at the top of the receipt, against its size mid-screen. */
const REST = 0.62
/** How far below the screen the color's trailing edge hangs: its curve. */
const EDGE = 70
/** The check on the bag's corner at rest: its disc's width, and its
    middle off the bag's. */
const MARK = { d: 46, x: 40, y: 48 }
const INK = '#17141b'

const DEG = Math.PI / 180
/**
 * The whirl: one loop about the bag's middle, counter-clockwise,
 * drawing in as it goes. A piece joins it above the top of the screen,
 * comes down the bag's left, goes under it, up its right, and leaves
 * it at the upper right — EXIT — heading up and over the bag. The
 * screen is narrow, so the loop is a tall one: it keeps a piece just
 * clear of the bag at the sides, and on screen all the way round.
 */
const EXIT = -50 * DEG
const SWEEP = 310 * DEG
/** The loop's radii, across and down, where a piece joins and leaves. */
const RX = [142, 120]
const RY = [520, 200]
/** How finely the path is measured: the whirl, the lob over the top,
    and the drop. */
const ORBIT = 120
const LOB = 40
const FALL = 16
const LAST = ORBIT + LOB + FALL

/**
 * One piece's path, in the case box's coordinates, as a function of how
 * far along it the piece is (0…1, by distance — so a steady input is a
 * steady speed, whatever the path's shape): round the bag on the
 * spiral, a lob over the bag's top that comes round to straight down,
 * then a plumb drop into the slot at `ex`.
 */
function whirl(order: number, ex: number) {
  const bx = CASE.cx
  const by = CASE.cy
  // Where the lob ends and the drop begins, and the drop's end.
  const px = ex
  const py = CASE.slot.top - PLUMB
  const ey = CASE.slot.top + DEPTH
  // Three lanes and a little lead or lag, so the stream has some width
  // to it. Both are gone by the time a piece leaves the spiral.
  const lane = ((order % 3) - 1) * 24
  const lead = (((order * 5) % 7) - 3) * 4 * DEG
  const orbit = (u: number): [number, number] => {
    const phi = EXIT + (SWEEP + lead) * (1 - u)
    const off = lane * (1 - u)
    // It draws in from above quickly, so it is round the bag's foot
    // with room to spare above the bottom of the screen.
    const rx = RX[0] + (RX[1] - RX[0]) * u + off * 0.5
    const ry = RY[0] + (RY[1] - RY[0]) * (1 - Math.pow(1 - u, 1.6)) + off
    return [bx + rx * Math.cos(phi), by + ry * Math.sin(phi)]
  }
  // The lob leaves the spiral the way the spiral was going, and arrives
  // over the slot going straight down.
  const [qx, qy] = orbit(1)
  const [wx, wy] = orbit(0.99)
  const going = Math.hypot(qx - wx, qy - wy)
  const c1x = qx + ((qx - wx) / going) * 84
  const c1y = qy + ((qy - wy) / going) * 84
  const c2x = px
  const c2y = py - 92

  const xs = new Float32Array(LAST + 1)
  const ys = new Float32Array(LAST + 1)
  const run = new Float32Array(LAST + 1)
  for (let i = 0; i <= LAST; i++) {
    if (i <= ORBIT) {
      ;[xs[i], ys[i]] = orbit(i / ORBIT)
    } else if (i <= ORBIT + LOB) {
      const u = (i - ORBIT) / LOB
      const v = 1 - u
      const a = v * v * v
      const b = 3 * v * v * u
      const c = 3 * v * u * u
      const d = u * u * u
      xs[i] = a * qx + b * c1x + c * c2x + d * px
      ys[i] = a * qy + b * c1y + c * c2y + d * py
    } else {
      xs[i] = px
      ys[i] = py + ((ey - py) * (i - ORBIT - LOB)) / FALL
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
    /** Leaving the spiral for the lob over the top. */
    lob: run[ORBIT] / total,
    /** Set: turned and drawn in, just above the mouth. */
    set: atDepth(-SET),
    /** Gone: all of it under the dark — the slot can close over it. */
    gone: atDepth(DARK + 42),
  }
}

/** A piece's pace along its path: already moving as it comes onto the
    screen, gathering speed round the bag, and slowing into the slot's
    dark. No stops and no jolts while it can be seen. */
const WHIRL_EASE = (t: number) => 0.45 * t + 0.55 * FLIGHT_EASE(t)

/** How far off plumb each piece is as it goes in, deg, in turn. */
const TILTS = [-5, 6, -6, 4, 7, -7, -4, 6, 5, 9, 5, -3]

/** One piece of packing. Everything about it — where it is, its size,
    its turn — is read off one number, how far along its path it is,
    so the three can never disagree. */
function Whirled({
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
  const curve = useMemo(() => whirl(order, ex), [order, ex])
  const into = useMemo(() => entry(item), [item])
  const spin = (order % 2 ? -1 : 1) * (150 + (order % 4) * 40)

  useEffect(() => {
    const run = animate(along, 1, { delay, duration, ease: WHIRL_EASE })
    return () => run.stop()
  }, [along, delay, duration])

  const x = useTransform(along, (p) => curve.at(p)[0])
  const y = useTransform(along, (p) => curve.at(p)[1])
  // Big on its way round the bag; then, over the top and down, drawn
  // in until it fits the slot — that size from just above the slot's
  // mouth, all the way down.
  const scale = useTransform(
    along,
    (p) => FLY + (into.scale - FLY) * smoothstep(curve.lob, curve.set, p),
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

export function SuitcaseSplashPack({
  art,
  packing,
  shell,
  colors,
  t: T,
}: {
  art: SuitcaseTripArt
  /** What goes into the bag, in the order it is thrown. */
  packing: PackedPiece[]
  /** The shell color — the bag's, and the screen's. */
  shell: string
  /** The provider's palette, for the light behind the bag at rest and
      the confetti. */
  colors: string[]
  /** The run's clock, for this many pieces. */
  t: SuitcaseSplashT
}) {
  const reduced = useReducedMotion() ?? false
  const root = useRef<HTMLDivElement>(null)
  const confetti = useMemo(() => [...colors, shell, '#ffffff'], [colors, shell])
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
  // bag's seat at the top of the receipt; and the screen itself, in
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

  // The bag: 0 = zipped shut … 1 = standing ajar.
  const open = useMotionValue(0)
  // Its entrance, and its rise to the top of the receipt, each 0…1.
  const pop = useMotionValue(reduced ? 1 : 0)
  const rise = useMotionValue(reduced ? 1 : 0)
  // The color lifting off the screen, 0…1.
  const wipe = useMotionValue(reduced ? 1 : 0)

  const bagY = useTransform(
    [pop, rise],
    ([p, r]: number[]) => box.stage * (1 - r) + POP_DROP * (1 - p),
  )
  const bagScale = useTransform(
    [pop, rise],
    ([p, r]: number[]) => (POP_FROM + (1 - POP_FROM) * p) * (1 + (REST - 1) * r),
  )
  const bagOpacity = useTransform(pop, [0, 0.4], [0, 1])
  const wipeY = useTransform(wipe, (w) => -w * (box.h + EDGE))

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
      // The one thing that carries over: it draws in and rises, and the
      // color lifts off the screen ahead of it.
      animate(rise, 1, { delay: T.rise, duration: T.riseDur, ease: [0.5, 0, 0.2, 1] }),
      animate(wipe, 1, { delay: T.wipe, duration: T.wipeDur, ease: [0.55, 0, 0.3, 1] }),
    ]
    return () => runs.forEach((r) => r.stop())
  }, [reduced, T, pop, open, rise, wipe])

  const at = (delay: number, duration: number) =>
    reduced ? { duration: 0 } : { delay, duration, ease: [0.16, 1, 0.3, 1] as const }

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

        {/* The provider's light behind the bag, once it is at rest on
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

        {/* The landing: confetti, thrown from the bag. */}
        {!reduced && (
          <div className="absolute" style={{ left: CX, top: CY, width: 0, height: 0 }}>
            <Confetti colors={confetti} at={T.checkIn} />
          </div>
        )}

        {/* The bag: mid-screen for the act, then at the top of the
            receipt. Its center rides the anchor. */}
        <motion.div
          className="absolute"
          style={{
            left: CX,
            top: CY,
            width: 0,
            height: 0,
            y: bagY,
            scale: bagScale,
            opacity: bagOpacity,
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
                background: 'radial-gradient(closest-side, rgba(0,0,0,0.42), rgba(0,0,0,0))',
              }}
            />
            <Bag frames={art.frames} open={open} />
            {/* The packing, whirling round and into the slot, and the
                slot's dark over it. */}
            {!reduced && (
              <div className="absolute inset-0">
                {stream.map((item, order) => (
                  <Whirled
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
            )}
            <SlotDark open={open} />
          </div>
        </motion.div>

        {/* The check, on the bag's corner. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full"
          style={{
            left: CX + MARK.x - MARK.d / 2,
            top: CY + MARK.y - MARK.d / 2,
            width: MARK.d,
            height: MARK.d,
            background: '#ffffff',
            boxShadow: '0 0 0 3px #1c1922, 0 8px 18px rgba(0,0,0,0.4)',
          }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={at(T.checkIn, 0.42)}
        >
          <svg viewBox="0 0 24 24" fill="none" className="absolute inset-0 size-full">
            <motion.path
              d="M6.5 12.5 10.5 16.5 17.5 8.5"
              stroke={INK}
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reduced ? 1 : 0, opacity: reduced ? 1 : 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : {
                      pathLength: { delay: T.checkIn + 0.14, duration: 0.34, ease: [0.4, 0, 0.2, 1] },
                      opacity: { delay: T.checkIn + 0.14, duration: 0.01 },
                    }
              }
            />
          </svg>
        </motion.div>
      </HeroStage>
    </div>
  )
}
