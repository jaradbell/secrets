/**
 * Clean Plate — the restaurant celebration as the meal ENJOYED.
 *
 * Photoreal, by construction: the plate, the dish, and the fork are
 * real photographic renders (generated to one palette and one light —
 * public/clean-plate/*), composited and choreographed, the same
 * pipeline as 2I's keycard scene and 9I's city arrivals. No primitive
 * geometry pretending to be food.
 *
 * The act: the plated dish slides in across the table, top-down. Bites
 * are taken QUICKLY — each chomp erases a soft blob of the dish
 * (revealing the matching empty-plate photo beneath) while the plate
 * nudges under the fork's attack. With the plate clean, the fork drops
 * in with a plunk, STIRS a quick celebratory swirl around the plate —
 * and morphs into the check: it spins down into the center, blurring
 * out exactly as 2E's check draws in its place, the plate dissolving
 * beneath while the badge's circle arrives around it.
 *
 * Layers, back to front: empty plate photo (the base — masked into the
 * dark surface) → the dish on a canvas (bites erase it) → the fork
 * (screen-blended off pure black) → the badge.
 */
import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Badge, CX, CY, HeroStage, sceneNow } from './restaurantBits'

export const CLEAN_T = {
  surfaceDelay: 0.65,
  surface: 0.6,
  /** The plated dish slides in across the table. */
  slide: 0.95,
  slideDur: 0.8,
  /** Five quick chomps. */
  bites: [2.0, 2.24, 2.48, 2.72, 2.96] as number[],
  /** The fork drops onto the cleaned plate, bounces, and comes to a
      FULL stop — a beat of rest before anything else happens. */
  fork: 3.25,
  /** Then the celebratory stir: one smooth lap, eased in and out. */
  stir: 4.0,
  stirDur: 0.8,
  /** ...and the morph: fork → check, plate → circle. */
  morph: 4.8,
  ring: 4.77,
  ringDur: 0.45,
  checkIn: 4.94,
  textIn: 5.55,
} as const

export const CLEAN_GLOW = ['#e8a05c', '#c23a5e', '#f0c87a']

/** The plate photo's display size; its gold rim lands just inside the
    badge ring (rim ≈ 35% of the square → ~80px vs the ring's 88). */
const IMG = 230
/** The dish's center and reach inside the photo (fractions of IMG). */
const FOOD_CX = 0.493
const FOOD_CY = 0.503
const FOOD_FEATHER = 0.27

/** Each bite: when it lands, where (angle around the dish's center,
    distance from it), and how big a chomp it takes. The last two clear
    the middle and wipe the plate clean — no scraps may outlive the
    chomps. Fractions of IMG. */
const BITES = [
  { at: 2.0, ang: -55, dist: 0.14, r: 0.15 },
  { at: 2.24, ang: 35, dist: 0.15, r: 0.155 },
  { at: 2.48, ang: 115, dist: 0.14, r: 0.16 },
  { at: 2.72, ang: 200, dist: 0.14, r: 0.165 },
  { at: 2.96, ang: 0, dist: 0, r: 0.2 },
  { at: 3.14, ang: 0, dist: 0, r: 0.34 },
]

const FORK_H = 158

/** The dish layer: the plated photo clipped to the food, bites erased
    on the shared clock via destination-out blobs. */
function DishCanvas({ t0 }: { t0: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    el.width = IMG * dpr
    el.height = IMG * dpr
    const g = el.getContext('2d')!
    g.scale(dpr, dpr)

    const img = new Image()
    img.src = '/clean-plate/plate-food.jpg'
    let raf = 0
    let eaten = 0

    // The soft clip that seats the dish into the plate (NOT a bite).
    const blob = (x: number, y: number, r: number) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, r)
      grad.addColorStop(0, 'rgba(0,0,0,1)')
      grad.addColorStop(0.72, 'rgba(0,0,0,1)')
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = grad
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }

    // A CHOMP: crisp, scalloped — a core circle ringed by irregular
    // lobes, like tines dragged through. Hard edges, no feather.
    const bite = (x: number, y: number, r: number, seed: number) => {
      g.fillStyle = '#000'
      g.beginPath()
      g.arc(x, y, r * 0.8, 0, Math.PI * 2)
      for (let i = 0; i < 7; i++) {
        const a = seed * 1.7 + (i * Math.PI * 2) / 7
        const rr = r * (0.26 + 0.2 * Math.abs(Math.sin(seed * 7.13 + i * 2.9)))
        const bx = x + Math.cos(a) * r * 0.74
        const by = y + Math.sin(a) * r * 0.74
        g.moveTo(bx + rr, by)
        g.arc(bx, by, rr, 0, Math.PI * 2)
      }
      g.fill()
    }

    img.onload = () => {
      // The dish, clipped out of its photo with a soft edge — the
      // visible plate always comes from the empty photo beneath.
      g.clearRect(0, 0, IMG, IMG)
      g.drawImage(img, 0, 0, IMG, IMG)
      g.globalCompositeOperation = 'destination-in'
      blob(FOOD_CX * IMG, FOOD_CY * IMG, FOOD_FEATHER * IMG)
      g.globalCompositeOperation = 'source-over'

      const tick = () => {
        const t = sceneNow(t0)
        while (eaten < BITES.length && t >= BITES[eaten].at) {
          const b = BITES[eaten]
          const a = (b.ang * Math.PI) / 180
          g.globalCompositeOperation = 'destination-out'
          bite(
            (FOOD_CX + Math.cos(a) * b.dist) * IMG,
            (FOOD_CY + Math.sin(a) * b.dist) * IMG,
            b.r * IMG,
            eaten + 1,
          )
          g.globalCompositeOperation = 'source-over'
          eaten++
        }
        if (eaten < BITES.length) raf = requestAnimationFrame(tick)
      }
      tick()
    }
    return () => cancelAnimationFrame(raf)
  }, [t0])

  return (
    <canvas
      ref={canvas}
      className="absolute left-0 top-0"
      style={{ width: IMG, height: IMG }}
      aria-hidden
    />
  )
}

/**
 * The fork, keyed off its pure-black studio shot. The key must not
 * LOOK like a key: a hard alpha ramp with brightened rim pixels reads
 * "cut out with scissors". So — a wide smoothstep ramp, colors left
 * premultiplied over black (edge pixels stay DARK and melt into the
 * near-black plate instead of fringing light), and one soft blur pass
 * on the alpha channel alone to take the razor off the silhouette.
 */
function useForkCutout() {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    const img = new Image()
    img.src = '/clean-plate/fork.jpg'
    img.onload = () => {
      const c = document.createElement('canvas')
      const W = (c.width = img.naturalWidth)
      const H = (c.height = img.naturalHeight)
      const g = c.getContext('2d')!
      g.drawImage(img, 0, 0)
      const data = g.getImageData(0, 0, W, H)
      const px = data.data
      // Wide smoothstep: backdrop out by 8, solid metal from 84 up.
      const LO = 8
      const HI = 84
      const alpha = new Uint8ClampedArray(W * H)
      for (let i = 0, p = 0; i < px.length; i += 4, p++) {
        const lum = Math.max(px[i], px[i + 1], px[i + 2])
        let x = (lum - LO) / (HI - LO)
        x = Math.max(0, Math.min(1, x))
        alpha[p] = x * x * (3 - 2 * x) * 255
      }
      // Keep only the largest connected region — studio dust and stray
      // glints key in as floating specks otherwise.
      {
        const label = new Int32Array(W * H).fill(-1)
        let best = -1
        let bestSize = 0
        let cur = 0
        const stack: number[] = []
        for (let p = 0; p < W * H; p++) {
          if (alpha[p] < 8 || label[p] !== -1) continue
          let size = 0
          stack.push(p)
          label[p] = cur
          while (stack.length) {
            const q = stack.pop()!
            size++
            const qx = q % W
            const neighbors = [
              qx > 0 ? q - 1 : -1,
              qx < W - 1 ? q + 1 : -1,
              q - W,
              q + W,
            ]
            for (const n of neighbors) {
              if (n < 0 || n >= W * H || alpha[n] < 8 || label[n] !== -1) continue
              label[n] = cur
              stack.push(n)
            }
          }
          if (size > bestSize) {
            bestSize = size
            best = cur
          }
          cur++
        }
        for (let p = 0; p < W * H; p++) {
          if (label[p] !== best) alpha[p] = 0
        }
      }
      // Feather, then re-threshold: blur the matte and pull the smoothed
      // edge back to a clean anti-aliased silhouette. (Tracing the raw
      // key verbatim is what produced the wavy, pixelated edge.) The
      // radius must stay SMALL and the threshold centered — a wide
      // blur with a high threshold erodes thin features, which chopped
      // the tapering tine tips flat.
      const R = 3
      const tmp = new Float32Array(W * H)
      for (let y = 0; y < H; y++) {
        let sum = 0
        for (let x = -R; x <= R; x++) sum += alpha[y * W + Math.max(0, Math.min(W - 1, x))]
        for (let x = 0; x < W; x++) {
          tmp[y * W + x] = sum / (2 * R + 1)
          const add = Math.min(W - 1, x + R + 1)
          const sub = Math.max(0, x - R)
          sum += alpha[y * W + add] - alpha[y * W + sub]
        }
      }
      const soft = new Float32Array(W * H)
      for (let x = 0; x < W; x++) {
        let sum = 0
        for (let y = -R; y <= R; y++) sum += tmp[Math.max(0, Math.min(H - 1, y)) * W + x]
        for (let y = 0; y < H; y++) {
          soft[y * W + x] = sum / (2 * R + 1)
          const add = Math.min(H - 1, y + R + 1)
          const sub = Math.max(0, y - R)
          sum += tmp[add * W + x] - tmp[sub * W + x]
        }
      }
      for (let p = 0; p < W * H; p++) {
        let x = (soft[p] / 255 - 0.35) / (0.65 - 0.35)
        x = Math.max(0, Math.min(1, x))
        px[p * 4 + 3] = x * x * (3 - 2 * x) * 255
      }
      g.putImageData(data, 0, 0)
      setUrl(c.toDataURL('image/png'))
    }
  }, [])
  return url
}

/** The bite nudges: for each chomp the plate dips and recovers. */
function nudgeKeyframes() {
  const start = CLEAN_T.bites[0] - 0.06
  const end = CLEAN_T.bites[CLEAN_T.bites.length - 1] + 0.26
  const dur = end - start
  const scale: number[] = [1]
  const rotate: number[] = [0]
  const times: number[] = [0]
  CLEAN_T.bites.forEach((at, i) => {
    const t = (at - start) / dur
    const side = i % 2 === 0 ? 1 : -1
    times.push(t, t + 0.07 / dur, t + 0.16 / dur)
    scale.push(0.965, 1.012, 1)
    rotate.push(side * -1.8, side * 1.1, 0)
  })
  return { scale, rotate, times, start, dur }
}
const NUDGE = nudgeKeyframes()

export function CleanPlate() {
  const reduced = useReducedMotion() ?? false
  const t0 = useMemo(() => performance.now(), [])
  const fork = useForkCutout()
  const T = CLEAN_T

  const badge = (
    <Badge
      t0={t0}
      reduced={reduced}
      colors={CLEAN_GLOW}
      ring={{ mode: 'draw', at: T.ring, dur: T.ringDur }}
      glowAt={T.morph + 0.3}
      discAt={T.morph + 0.35}
      checkAt={T.checkIn}
    />
  )

  if (reduced) return <HeroStage badge={badge} />

  return (
    <HeroStage badge={badge}>
      {/* The plate: slides in plated, gets eaten, dissolves under the
          arriving circle. The photo feathers into the dark surface. */}
      <motion.div
        className="absolute"
        style={{
          left: CX - IMG / 2,
          top: CY - IMG / 2,
          width: IMG,
          height: IMG,
          // closest-side: fully transparent BY the square's edge — the
          // photo may never print its frame on the surface.
          maskImage:
            'radial-gradient(circle closest-side at 50% 50%, black 76%, transparent 99%)',
          WebkitMaskImage:
            'radial-gradient(circle closest-side at 50% 50%, black 76%, transparent 99%)',
        }}
        initial={{ x: 380, rotate: 6, opacity: 0 }}
        animate={{
          x: [380, 0, 0, 0],
          rotate: [6, 0, 0, 0],
          opacity: [0, 1, 1, 0],
          filter: ['blur(2px)', 'blur(0px)', 'blur(0px)', 'blur(9px)'],
          scale: [1, 1, 1, 1.06],
          transition: {
            duration: T.morph + 0.55 - T.slide,
            delay: T.slide,
            times: [
              0,
              T.slideDur / (T.morph + 0.55 - T.slide),
              (T.morph - T.slide) / (T.morph + 0.55 - T.slide),
              1,
            ],
            ease: [[0.16, 1, 0.3, 1], 'linear', 'easeIn'],
          },
        }}
      >
        {/* The chomp nudges ride inside the slide. */}
        <motion.div
          className="relative size-full"
          animate={{
            scale: NUDGE.scale,
            rotate: NUDGE.rotate,
            transition: {
              delay: NUDGE.start,
              duration: NUDGE.dur,
              times: NUDGE.times,
              ease: 'easeOut',
            },
          }}
        >
          <img
            src="/clean-plate/plate-empty.jpg"
            alt=""
            draggable={false}
            className="absolute left-0 top-0 select-none"
            style={{ width: IMG, height: IMG }}
          />
          <DishCanvas t0={t0} />
        </motion.div>
      </motion.div>

      {/* The fork — its black studio shot keyed to a true cutout, so
          only the metal lands. The beats, in order and NOT overlapping:
          fall, bounce, a full stop on the plate, one smooth stirring
          lap, then the morph into the check. */}
      {fork && (
        <ForkAct fork={fork} />
      )}
    </HeroStage>
  )
}

function ForkAct({ fork }: { fork: string }) {
  const T = CLEAN_T
  // The fork's whole life in one clock: from the fall to the morph's end.
  const D = T.morph + 0.3 - T.fork
  const at = (s: number) => (s - T.fork) / D
  // Beats: land 0.3s after release, bounce peak, settled, rest, spin.
  const LAND = T.fork + 0.3
  const PEAK = T.fork + 0.42
  const SETTLE = T.fork + 0.56

  return (
    <motion.div
      className="absolute"
      style={{ left: CX - 40, top: CY - FORK_H / 2 - 6, width: 80, height: FORK_H + 12 }}
      initial={{ y: -280, opacity: 0, rotate: -24 }}
      animate={{
        y: [-280, 0, -11, 0, 0, 0, 0],
        opacity: [0, 1, 1, 1, 1, 1, 0],
        // The spin: a TWIRL about the fork's own center, like spinning a
        // fork flat on the plate — launched hard, decayed by friction
        // (~1.4 turns), and the morph catches it just as it's dying.
        rotate: [-24, -30, -28, -30, -30, 480, 540],
        scale: [1, 1, 1, 1, 1, 1, 0.3],
        filter: [
          'blur(3px)',
          'blur(0px)',
          'blur(0px)',
          'blur(0px)',
          'blur(0px)',
          'blur(0px)',
          'blur(10px)',
        ],
        transition: {
          delay: T.fork,
          duration: D,
          times: [0, at(LAND), at(PEAK), at(SETTLE), at(T.stir), at(T.morph), 1],
          ease: ['easeIn', 'easeOut', 'easeIn', 'linear', [0.12, 0.68, 0.34, 0.98], 'easeIn'],
        },
      }}
    >
      {/* The cast shadow: the fork's OWN silhouette, blurred dark and
          nudged with the light — it rotates with the twirl like a real
          shadow would, and arrives only when the fork lands. */}
      <motion.img
        src={fork}
        alt=""
        aria-hidden
        draggable={false}
        className="absolute select-none"
        style={{
          left: 4,
          top: 7,
          width: 80,
          height: FORK_H,
          objectFit: 'cover',
          filter: 'brightness(0) blur(3px)',
        }}
        initial={{ opacity: 0 }}
        animate={{
          opacity: [0, 0, 0.5],
          transition: { delay: T.fork, duration: 0.34, times: [0, 0.8, 1] },
        }}
      />
      <img
        src={fork}
        alt=""
        draggable={false}
        className="absolute left-0 top-0 select-none"
        style={{ width: 80, height: FORK_H, objectFit: 'cover' }}
      />
    </motion.div>
  )
}
