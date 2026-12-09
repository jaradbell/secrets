/**
 * 9J's hero — a photoreal ribbed hard-shell carry-on in the provider's
 * color, standing on its wheels, packed and sent off.
 *
 * The shut bag rolls in from the right edge of the screen, leaning back
 * off its own speed, and stands up straight as it stops. It comes ajar
 * — its halves part a hand's width, leaving a dark slot between them
 * and nothing of its inside on show — as the provider's light swells
 * behind it. A trip's worth of stuff arcs in from beyond the edges of
 * the screen, gathers into one stream over the bag, and pours straight
 * down into the slot — each piece turning end-on and drawing in until
 * it fits, so nothing is ever cut off — and is lost in the dark as it
 * goes down. The bag
 * closes on the lot; then it draws down onto a coin, and the coin rises
 * to the top of the receipt, flipping into the check badge — bag on one
 * face, the badge's disc on the other. It arrives disc-up in a
 * shockwave and a burst of confetti, and the check draws.
 *
 * The bag is footage (suitcaseArt.ts): twenty-five frames of one take of
 * it coming ajar, drawn to a canvas and cross-faded from one to the
 * next, so it is the same bag in the same shot from shut to ajar and
 * back. Each piece of packing rides its own curve at one smooth speed.
 * Only transforms and opacity move, and nothing bounces.
 *
 * Every beat is a delay off SUITCASE_T (suitcaseTimeline.ts).
 */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { Badge, CX, CY, HeroStage, LINE_R } from './restaurantBits'
import { CASE, FRAME_AT, FRAME_PX, type PackItem, type SuitcaseArt } from './suitcaseArt'
import { FLIGHT_EASE, SUITCASE_T as T } from './suitcaseTimeline'

/** The act plays this far below the screen's middle, leaving the air
    above the bag to the crescent. */
const SINK = 36
/** A piece in flight, against its drawn size. */
const FLY = 2.2
/** The widest a piece is as it goes into the slot — it draws in to
    this, so it clears both sides. Never bigger than SUNK of its size. */
const FIT = 35
const SUNK = 0.95
/** How far above the slot's mouth a piece has finished turning and
    drawing in: it goes in already the size and way up it will be. */
const SET = 36
/** How far down the slot it is dark: a piece is out of sight by here. */
const DARK = 62
/** How far down the slot a piece goes — all of it below the dark. */
const DEPTH = 150
/** The slot's middle: where everything goes in. */
const SLOT_X = (CASE.slot.l + CASE.slot.r) / 2
/** The entrance: how far off to the right the bag starts (beyond the
    edge of the screen), and how far it leans back as it rolls, deg. */
const ROLL = 310
const LEAN = 9
/** The badge's disc — the coin's other face. */
const DISC = LINE_R * 2
const DISC_FILL = 'radial-gradient(circle at 50% 38%, #232323 0%, #121212 78%)'
/** The coin's thickness. */
const COIN = 10
/** The bag's size on the coin. */
const ON_COIN = 0.4

type Placement = {
  id: PackItem
  /** Drawn width, display px, and its height over its width. */
  width: number
  ratio: number
  /** How far off plumb it is as it goes in, deg. */
  tilt: number
  /** Where it is thrown from, off the act's anchor (display px) —
      always beyond the edge of the screen, and above the bag's top. */
  from: [number, number]
}

/** The packing, in the order it is thrown: the big soft things first,
    then the small ones. Most of it comes in over the bag from the
    right; the rest joins from the left and from above. */
const PACKING: Placement[] = [
  { id: 'clothes', width: 54, ratio: 1.15, tilt: -5, from: [330, -330] },
  { id: 'towel', width: 47, ratio: 0.42, tilt: 6, from: [-330, -260] },
  { id: 'shorts', width: 43, ratio: 0.82, tilt: -6, from: [330, -250] },
  { id: 'hat', width: 49, ratio: 0.92, tilt: 4, from: [200, -640] },
  { id: 'sneakers', width: 38, ratio: 1.32, tilt: 7, from: [330, -400] },
  { id: 'pouch', width: 38, ratio: 0.62, tilt: -7, from: [-330, -380] },
  { id: 'camera', width: 32, ratio: 0.64, tilt: -4, from: [330, -290] },
  { id: 'sandals', width: 38, ratio: 1.23, tilt: 6, from: [60, -640] },
  { id: 'passport', width: 22, ratio: 1.8, tilt: -8, from: [330, -360] },
  { id: 'sunglasses', width: 32, ratio: 0.34, tilt: 5, from: [-330, -220] },
  { id: 'sunscreen', width: 17, ratio: 2.63, tilt: 9, from: [280, -640] },
  { id: 'headphones', width: 38, ratio: 1.14, tilt: 5, from: [330, -220] },
]

/** How a piece goes into the slot: end-on — its long side upright — and
    drawn in until it clears both sides. */
function entry(item: Placement) {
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
const PLUMB = 70

/**
 * One piece's path, in the case box's coordinates, as a function of how
 * far along it the piece is (0…1, by distance — so a steady input is a
 * steady speed, whatever the path's shape). It is an arc in over the
 * bag that comes round to straight down, then a plumb drop into the
 * slot — so a piece is going straight down, on the slot's middle, well
 * before it reaches the slot's mouth. Every path ends on the same drop,
 * so the pieces in flight string out into one stream pouring in.
 */
function flightCurve(item: Placement, order: number) {
  const sx = CASE.cx + item.from[0]
  const sy = CASE.cy + item.from[1]
  // A touch side to side, so they do not all go in on one line.
  const ex = SLOT_X + (((order * 3) % 5) - 2) * 1.2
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
  // How far along it is when it is SET above the slot's mouth, on the
  // drop.
  const set = (total - (ey - (CASE.slot.top - SET))) / total
  return { at, set }
}

const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** One piece of packing. Everything about it — where it is, its size,
    its turn — is read off one number, how far along its curve it is,
    so the three can never disagree. */
function Packed({ item, order, src }: { item: Placement; order: number; src: string }) {
  const along = useMotionValue(0)
  const curve = useMemo(() => flightCurve(item, order), [item, order])
  const into = useMemo(() => entry(item), [item])
  const spin = (order % 2 ? -1 : 1) * (70 + (order % 4) * 24)

  useEffect(() => {
    const run = animate(along, 1, {
      delay: T.pack + order * T.packGap,
      duration: T.flight,
      ease: FLIGHT_EASE,
    })
    return () => run.stop()
  }, [along, order])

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
  const opacity = useTransform(along, (p) => (p > 0 && p < 0.995 ? 1 : 0))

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
function Confetti({ colors, at }: { colors: string[]; at: number }) {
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
function Bag({ frames, open }: { frames: ImageBitmap[]; open: MotionValue<number> }) {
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
    shows through it. It only comes on as the bag reaches ajar, where
    the slot is as wide as it is. */
function SlotDark({ open }: { open: MotionValue<number> }) {
  const opacity = useTransform(open, [0.86, 1], [0, 1])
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
        background: `linear-gradient(to bottom, rgba(5,5,6,0) 0px, rgba(5,5,6,0.62) ${DARK * 0.4}px, rgb(5,5,6) ${DARK}px)`,
      }}
    />
  )
}

export function SuitcasePack({
  art,
  shell,
  colors,
}: {
  art: SuitcaseArt
  /** The shell color — paints the coin's rim. */
  shell: string
  /** The provider's palette, for the glow, the confetti and the badge. */
  colors: string[]
}) {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const root = useRef<HTMLDivElement>(null)
  const confetti = useMemo(() => [...colors, shell, '#ffffff'], [colors, shell])

  // The act plays mid-screen, then rises to the badge's seat: `lift` is
  // how far below its seat it plays.
  const lift = useMotionValue(0)
  useLayoutEffect(() => {
    const el = root.current
    const host = el?.offsetParent as HTMLElement | null
    if (!el || !host) return
    lift.set(Math.max(0, host.clientHeight / 2 + SINK - (el.offsetTop + CY)))
  }, [lift])

  // The bag: 0 = zipped shut … 1 = standing ajar.
  const open = useMotionValue(0)

  // The coin: the packed bag on one face, the badge's disc on the other.
  const spin = useMotionValue(0)
  const shrink = useMotionValue(1)
  // The coin shows under the bag once the bag is small enough to sit on it.
  const coin = useTransform(shrink, [0.85, 0.55], [0, 1])
  // Its rim only shows once it is turning.
  const rim = useTransform(spin, [0, 25], [0, 1])

  useEffect(() => {
    if (reduced) return
    const shut = T.close + T.closeDur
    const runs = [
      animate(open, [0, 0, 1, 1, 0], {
        duration: shut,
        times: [0, T.open, T.open + T.openDur, T.close, shut].map((t) => t / shut),
        ease: ['linear', [0.4, 0, 0.2, 1], 'linear', [0.5, 0, 0.3, 1]],
      }),
      // The shut bag draws down onto the coin, whole — it is on the coin
      // before the coin has turned far.
      animate(shrink, ON_COIN, {
        delay: T.launch,
        duration: T.fly - T.launch + 0.12,
        ease: [0.4, 0, 0.2, 1],
      }),
      // Then one long pull up to the seat,
      animate(lift, 0, { delay: T.fly, duration: T.land - T.fly, ease: [0.4, 0, 0.2, 1] }),
      // through a turn and a half: bag, disc, bag, disc.
      animate(spin, 540, { delay: T.fly, duration: T.land - T.fly, ease: [0.45, 0, 0.25, 1] }),
    ]
    return () => runs.forEach((r) => r.stop())
  }, [reduced, lift, open, spin, shrink])

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={colors}
      ring={{ mode: 'ripple', at: T.land, from: 1.5 }}
      glowAt={T.land - 0.05}
      discAt={T.land + 0.06}
      checkAt={T.checkIn}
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

        {/* The act's anchor: mid-screen until the rise, then the badge's
            center. The bag's center sits on it. */}
        <motion.div className="absolute" style={{ left: CX, top: CY, width: 0, height: 0, y: lift }}>
          {/* The provider's light, pooled behind the case. */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{ left: -230, top: -230, width: 460, height: 420 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0.4, 1, 1, 0] }}
            transition={{
              delay: T.caseIn,
              duration: T.fly + 0.3 - T.caseIn,
              // Dim while the bag rolls in; it swells as the bag comes ajar.
              times: [
                0,
                ...[T.caseIn + 0.4, T.open, T.open + T.openDur, T.launch].map(
                  (t) => (t - T.caseIn) / (T.fly + 0.3 - T.caseIn),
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

          {/* The coin's camera. */}
          <div className="absolute left-0 top-0" style={{ perspective: 760 }}>
            <motion.div
              className="absolute left-0 top-0"
              style={{ rotateY: spin, transformStyle: 'preserve-3d' }}
            >
              {/* The coin's rim, in the shell's color. */}
              {[0.25, 0.5, 0.75].map((f) => (
                <div
                  key={f}
                  aria-hidden="true"
                  className="absolute"
                  style={{
                    left: -DISC / 2,
                    top: -DISC / 2,
                    width: DISC,
                    height: DISC,
                    transform: `translateZ(${-COIN * f}px)`,
                  }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{
                      opacity: rim,
                      background: `linear-gradient(rgba(0,0,0,0.25), rgba(0,0,0,0.25)), ${shell}`,
                    }}
                  />
                </div>
              ))}

              {/* Tails: the badge's disc, where the check will draw. */}
              <div
                aria-hidden="true"
                className="absolute rounded-full"
                style={{
                  left: -DISC / 2,
                  top: -DISC / 2,
                  width: DISC,
                  height: DISC,
                  transform: `translateZ(${-COIN}px) rotateY(180deg)`,
                  backfaceVisibility: 'hidden',
                  background: DISC_FILL,
                  boxShadow: `inset 0 0 0 2px ${shell}`,
                }}
              />

              {/* Heads: the bag, and everything that goes into it. */}
              <div
                className="absolute"
                style={{ left: -200, top: -200, width: 400, height: 400, backfaceVisibility: 'hidden' }}
              >
                <motion.div
                  aria-hidden="true"
                  className="absolute rounded-full"
                  style={{
                    left: 200 - DISC / 2,
                    top: 200 - DISC / 2,
                    width: DISC,
                    height: DISC,
                    background: DISC_FILL,
                    boxShadow: `inset 0 0 0 2px ${shell}`,
                    opacity: coin,
                  }}
                />
                {/* The shut bag draws down onto the coin before it rises. */}
                <motion.div className="absolute" style={{ left: 200, top: 200, scale: shrink }}>
                  {/* Entrance: the shut bag rolls in from the right, leaning
                      back off its speed, and stands up as it stops. It
                      leans about its wheels. */}
                  <motion.div
                    className="absolute left-0 top-0"
                    style={{ transformOrigin: `0px ${CASE.floor - CASE.cy}px` }}
                    initial={{ opacity: 0, x: ROLL, rotate: LEAN }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      rotate: 0,
                      transition: {
                        delay: T.caseIn,
                        duration: T.caseInDur,
                        ease: [0.22, 0.68, 0.25, 1],
                        opacity: { delay: T.caseIn, duration: 0.1, ease: 'linear' },
                      },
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
                          background:
                            'radial-gradient(closest-side, rgba(0,0,0,0.6), rgba(0,0,0,0))',
                        }}
                      />
                      <Bag frames={art.frames} open={open} />
                      {/* The packing, going into the slot, and the slot's
                          dark over it. */}
                      <div className="absolute inset-0">
                        {PACKING.map((item, order) => (
                          <Packed key={item.id} item={item} order={order} src={art.items[item.id]} />
                        ))}
                      </div>
                      <SlotDark open={open} />
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </HeroStage>
    </div>
  )
}
