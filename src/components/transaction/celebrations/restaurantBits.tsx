/**
 * Shared pieces for the restaurant celebration lab (9G) — the resting
 * stage box and the badge every variant resolves into. The badge is
 * 9H's, extracted and parameterized: the evening's light leaking around
 * a dark disc inside a drawn circle, 2E's check at its center. Each
 * hero DELIVERS it differently — a ding's ripple settling as the ring,
 * a comet drawing it, twin comets from a clink, a pressed wax disc —
 * but the resting state is one grammar, so every option lands on the
 * same home (the 9H receipt).
 */
import { motion } from 'framer-motion'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { luminous, RingGlow } from './RingGlow'

/** The hero's resting layout box — 9H's. The stage holds this size from
    frame one; acts play in absolutely-positioned overflow layers. */
export const HERO_W = 340
export const HERO_H = 224
/** The stage's center — where the badge lives, where acts aim. */
export const CX = HERO_W / 2
export const CY = HERO_H / 2

export const R_EASE = [0.32, 0.72, 0, 1] as const

/** The badge: ring radius, its box, the comet tip. */
export const LINE_R = 88
export const BADGE = 200
const BC = BADGE / 2
const TIP = 56
const DEG = Math.PI / 180

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const sceneNow = (t0: number) => (performance.now() - t0) / 1000

/**
 * A photographic asset shot on pure black, keyed to a true transparent
 * cutout (mix-blend-mode dies under transformed ancestors). The matte
 * is CleanPlate's proven pipeline: a smoothstep luminance key with
 * edge pixels left premultiplied-dark, the largest connected region
 * kept (studio dust keys in as floating specks), then a light feather
 * and centered re-threshold that smooths contour waviness WITHOUT
 * eroding thin features like fork tines.
 *
 * `brightEdges` un-premultiplies the rim pixels instead. Dark edges are
 * right for objects landing on dark scenes — but a WHITE object held
 * over a WHITE one shows them as a dirty halo, so bright assets lift
 * their edge color back to full brightness and let alpha do the work.
 */
export function useBlackKeyCutout(
  src: string,
  opts?: {
    brightEdges?: boolean
    /** Downscale the finished cutout to about this size (px). Animated
        wrappers are GPU-composited and sample the texture WITHOUT
        mipmaps — minifying a 1024px cutout 18:1 on the GPU aliases the
        silhouette into dotted crumbs. Ship it near display size. */
    maxSize?: number
    /** Luminance where the key reaches full alpha (default 84). Lower
        it for subjects with deep shadowed crevices (e.g. the pasta
        render) — otherwise shadowed material keys away and detached
        bright parts get deleted by the component filter. */
    hi?: number
  },
) {
  const brightEdges = opts?.brightEdges ?? false
  const maxSize = opts?.maxSize ?? 0
  const hiStop = opts?.hi ?? 84
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    const img = new Image()
    img.src = src
    img.onload = () => {
      const c = document.createElement('canvas')
      const W = (c.width = img.naturalWidth)
      const H = (c.height = img.naturalHeight)
      const g = c.getContext('2d')!
      g.drawImage(img, 0, 0)
      const data = g.getImageData(0, 0, W, H)
      const px = data.data
      const LO = 8
      const HI = hiStop
      const alpha = new Uint8ClampedArray(W * H)
      for (let i = 0, p = 0; i < px.length; i += 4, p++) {
        const lum = Math.max(px[i], px[i + 1], px[i + 2])
        let x = (lum - LO) / (HI - LO)
        x = Math.max(0, Math.min(1, x))
        alpha[p] = x * x * (3 - 2 * x) * 255
      }
      // Largest connected region only.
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
            const neighbors = [qx > 0 ? q - 1 : -1, qx < W - 1 ? q + 1 : -1, q - W, q + W]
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
      // Feather + centered re-threshold.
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
      // Narrow re-threshold band: the feather smooths the CONTOUR, but
      // the visible alpha ramp itself must stay tight (~1–2px) or the
      // edge reads feathered.
      for (let p = 0; p < W * H; p++) {
        let x = (soft[p] / 255 - 0.44) / (0.56 - 0.44)
        x = Math.max(0, Math.min(1, x))
        px[p * 4 + 3] = x * x * (3 - 2 * x) * 255
      }
      if (brightEdges) {
        // A matte, single-color object (white porcelain): per-pixel
        // color in the rim band is pure JPEG noise — keying it traces
        // speckles along the contour. So sample the object's BODY
        // color from its opaque interior and paint the whole edge
        // band with it; alpha alone shapes the silhouette.
        let r = 0
        let gg = 0
        let bb = 0
        let n = 0
        for (let p = 0; p < W * H; p++) {
          const i = p * 4
          if (px[i + 3] === 255 && Math.max(px[i], px[i + 1], px[i + 2]) > 150) {
            r += px[i]
            gg += px[i + 1]
            bb += px[i + 2]
            n++
          }
        }
        if (n > 0) {
          r /= n
          gg /= n
          bb /= n
          for (let p = 0; p < W * H; p++) {
            const i = p * 4
            const a = px[i + 3]
            if (a > 0 && a < 255) {
              px[i] = r
              px[i + 1] = gg
              px[i + 2] = bb
            }
          }
        }
      }
      g.putImageData(data, 0, 0)
      // Stepped halving to the target size — each 2:1 step is a clean
      // box filter, so the edge stays smooth instead of crumbling.
      let out = c as HTMLCanvasElement
      if (maxSize > 0) {
        while (Math.max(out.width, out.height) / 2 >= maxSize) {
          const half = document.createElement('canvas')
          half.width = Math.round(out.width / 2)
          half.height = Math.round(out.height / 2)
          const hg = half.getContext('2d')!
          hg.imageSmoothingEnabled = true
          hg.imageSmoothingQuality = 'high'
          hg.drawImage(out, 0, 0, half.width, half.height)
          out = half
        }
        // The tight matte edge is sub-pixel at the shipped size, and a
        // sub-pixel edge under rotation moirés into dashed crumbs. One
        // final ~1px soften AT OUTPUT SCALE gives the rasterizer real
        // coverage to sample.
        const fin = document.createElement('canvas')
        fin.width = out.width
        fin.height = out.height
        const fg = fin.getContext('2d')!
        fg.filter = 'blur(0.6px)'
        fg.drawImage(out, 0, 0)
        out = fin
      }
      setUrl(out.toDataURL('image/png'))
    }
  }, [src, brightEdges, maxSize, hiStop])
  return url
}
const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2

/** How the ring arrives. */
export type RingSpec =
  | { mode: 'none' }
  /** Simply develops in place. */
  | { mode: 'fade'; at: number }
  /** Scales into place — a ripple settling (from > 1) or a monogram
      growing (from < 1). */
  | { mode: 'ripple'; at: number; from?: number }
  /** Drawn by a comet, clockwise from `from` (deg; -90 = 12 o'clock).
      `accel` winds up like 9H's spin-draw instead of easing in-out. */
  | { mode: 'draw'; at: number; dur: number; from?: number; accel?: boolean }
  /** Two comets from 12 o'clock, tracing both sides, meeting at 6. */
  | { mode: 'twin'; at: number; dur: number }

function cometStyle(a: string, b: string, c: string): CSSProperties {
  return {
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
  }
}

/** 2E's check, drawn at the badge's center. */
export function BadgeCheck({ at }: { at: number }) {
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
        transition={{ delay: at, duration: 0.55, ease: R_EASE }}
      >
        <motion.path
          d="M5 12.5 10 17.5 19 7"
          stroke="#fff"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: at + 0.05, duration: 0.6, ease: R_EASE }}
        />
      </motion.svg>
    </div>
  )
}

/**
 * The badge — glow, disc, ring, check — sized BADGE×BADGE, centered by
 * HeroStage. Heroes stage their act around it and hand off into it.
 */
export function Badge({
  t0,
  reduced,
  colors,
  glowAt,
  discAt,
  discFrom = 1,
  disc = true,
  discStyle,
  checkAt,
  /** Let a hero BE the check (Atom's morph) by turning 2E's off. */
  check = true,
  ring,
}: {
  t0: number
  reduced: boolean
  /** The act's palette — drives the glow and the comet tips. */
  colors: string[]
  /** When RingGlow breathes in (s from mount). */
  glowAt: number
  /** When the filled disc develops (s from mount). */
  discAt: number
  /** The disc's entrance scale (1 = fade in place). */
  discFrom?: number
  /** Let a hero own its disc (the wax seal) by turning ours off. */
  disc?: boolean
  discStyle?: CSSProperties
  checkAt: number
  check?: boolean
  ring: RingSpec
}) {
  const circle = useRef<SVGCircleElement>(null)
  const halfA = useRef<SVGPathElement>(null)
  const halfB = useRef<SVGPathElement>(null)
  const tipA = useRef<HTMLDivElement>(null)
  const tipB = useRef<HTMLDivElement>(null)
  const [a, b, c] = useMemo(() => {
    const lum = luminous(colors)
    return [lum[0], lum[1 % lum.length], lum[2 % lum.length]]
  }, [colors])

  // Comet-drawn modes run on the shared clock, like 9H's spin-draw.
  useEffect(() => {
    if (reduced || (ring.mode !== 'draw' && ring.mode !== 'twin')) return
    const { at, dur } = ring
    const from = ring.mode === 'draw' ? (ring.from ?? -90) : -90
    let raf = 0
    const tick = () => {
      const t = sceneNow(t0)
      const raw = clamp01((t - at) / dur)
      const p = ring.mode === 'draw' && ring.accel ? raw * raw : easeInOutCubic(raw)
      const done = clamp01((t - (at + dur)) / 0.4)
      const tipOpacity = String((raw > 0 ? 1 : 0) * (1 - done))
      const place = (el: HTMLDivElement | null, deg: number) => {
        if (!el) return
        const x = BC + LINE_R * Math.cos(deg * DEG)
        const y = BC + LINE_R * Math.sin(deg * DEG)
        el.style.opacity = tipOpacity
        el.style.transform = `translate(${x - TIP / 2}px, ${y - TIP / 2}px) scale(${1 + done * 1.3})`
      }
      // An undrawn path must be INVISIBLE, not zero-length: round
      // linecaps render a zero-length dash as a parked dot at the
      // ring's start point.
      const vis = raw > 0 ? '1' : '0'
      if (ring.mode === 'draw') {
        if (circle.current) {
          circle.current.style.opacity = vis
          circle.current.style.strokeDashoffset = String(1 - p)
        }
        place(tipA.current, from + 360 * p)
      } else {
        if (halfA.current) {
          halfA.current.style.opacity = vis
          halfA.current.style.strokeDashoffset = String(1 - p)
        }
        if (halfB.current) {
          halfB.current.style.opacity = vis
          halfB.current.style.strokeDashoffset = String(1 - p)
        }
        place(tipA.current, -90 + 180 * p)
        place(tipB.current, -90 - 180 * p)
      }
      if (t > at + dur + 0.5) return
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [t0, reduced, ring])

  const stroke = 'rgba(255,255,255,0.55)'
  const discIn = reduced
    ? { opacity: 1, scale: 1 }
    : {
        opacity: 1,
        scale: 1,
        transition: { delay: discAt, duration: 0.45, ease: 'easeOut' as const },
      }

  return (
    <div className="absolute inset-0">
      {/* The evening's light, leaking around the disc. */}
      {!reduced && <RingGlow colors={colors} t0={t0} at={glowAt} />}

      {/* The filled disc the check sits on. */}
      {disc && (
        <motion.div
          className="absolute rounded-full"
          style={{
            left: BC - LINE_R,
            top: BC - LINE_R,
            width: LINE_R * 2,
            height: LINE_R * 2,
            background: 'radial-gradient(circle at 50% 38%, #232323 0%, #121212 78%)',
            ...discStyle,
          }}
          initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : discFrom }}
          animate={discIn}
        />
      )}

      {/* The ring, arriving per the spec. */}
      {ring.mode !== 'none' && (
        <svg
          className="absolute inset-0 size-full"
          viewBox={`0 0 ${BADGE} ${BADGE}`}
          fill="none"
          aria-hidden
        >
          {reduced || ring.mode === 'fade' ? (
            <motion.circle
              cx={BC}
              cy={BC}
              r={LINE_R}
              stroke={stroke}
              strokeWidth={2}
              initial={{ opacity: reduced ? 1 : 0 }}
              animate={{
                opacity: 1,
                transition: reduced
                  ? undefined
                  : { delay: (ring as { at: number }).at, duration: 0.5, ease: 'easeOut' },
              }}
            />
          ) : ring.mode === 'ripple' ? (
            <motion.circle
              cx={BC}
              cy={BC}
              r={LINE_R}
              stroke={stroke}
              strokeWidth={2}
              style={{ transformOrigin: `${BC}px ${BC}px` }}
              initial={{ opacity: 0, scale: ring.from ?? 1.35 }}
              animate={{
                opacity: 1,
                scale: 1,
                transition: { delay: ring.at, duration: 0.55, ease: [0.16, 1, 0.3, 1] },
              }}
            />
          ) : ring.mode === 'draw' ? (
            <circle
              ref={circle}
              opacity={0}
              cx={BC}
              cy={BC}
              r={LINE_R}
              pathLength={1}
              stroke={stroke}
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray={1}
              strokeDashoffset={1}
              transform={`rotate(${ring.from ?? -90} ${BC} ${BC})`}
            />
          ) : (
            <>
              {/* Twin: both halves, drawn from 12 o'clock to 6. */}
              <path
                ref={halfA}
                opacity={0}
                d={`M ${BC} ${BC - LINE_R} A ${LINE_R} ${LINE_R} 0 0 1 ${BC} ${BC + LINE_R}`}
                pathLength={1}
                stroke={stroke}
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray={1}
                strokeDashoffset={1}
              />
              <path
                ref={halfB}
                opacity={0}
                d={`M ${BC} ${BC - LINE_R} A ${LINE_R} ${LINE_R} 0 0 0 ${BC} ${BC + LINE_R}`}
                pathLength={1}
                stroke={stroke}
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray={1}
                strokeDashoffset={1}
              />
            </>
          )}
        </svg>
      )}

      {/* The comet(s) at the head of a drawn line. */}
      {!reduced && (ring.mode === 'draw' || ring.mode === 'twin') && (
        <>
          <div ref={tipA} className="absolute left-0 top-0" style={cometStyle(a, b, c)} />
          {ring.mode === 'twin' && (
            <div ref={tipB} className="absolute left-0 top-0" style={cometStyle(c, a, b)} />
          )}
        </>
      )}

      {check && <BadgeCheck at={reduced ? 0 : checkAt} />}
    </div>
  )
}

/**
 * The hero's stage: the resting 9H layout box, the act's overflow
 * layers behind, the badge seated in its permanent home on top.
 */
export function HeroStage({ children, badge }: { children?: ReactNode; badge: ReactNode }) {
  return (
    <div className="relative shrink-0" style={{ width: HERO_W, height: HERO_H }}>
      {children}
      <div
        className="pointer-events-none absolute"
        style={{ left: CX - BADGE / 2, top: CY - BADGE / 2, width: BADGE, height: BADGE }}
      >
        {badge}
      </div>
    </div>
  )
}

/**
 * 9H's exit grammar — the act's object flares away through a gaussian
 * blur on the beat, handing the moment to the badge.
 */
export function FlareOut({
  at,
  dur = 0.7,
  scale = 2.4,
  origin = '50% 50%',
  bright = [1.8, 2.2],
  children,
}: {
  at: number
  dur?: number
  scale?: number
  origin?: string
  /** The flare's brightness ramp — soften for already-light objects. */
  bright?: [number, number]
  children: ReactNode
}) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{ transformOrigin: origin }}
      initial={{ opacity: 1, filter: 'blur(0px) brightness(1)', scale: 1 }}
      animate={{
        opacity: [1, 1, 0],
        filter: [
          'blur(0px) brightness(1)',
          `blur(12px) brightness(${bright[0]})`,
          `blur(30px) brightness(${bright[1]})`,
        ],
        scale,
        transition: {
          delay: at,
          duration: dur,
          scale: { delay: at, duration: dur, ease: [0.16, 1, 0.3, 1] },
          opacity: { delay: at, duration: dur, times: [0, 0.4, 1], ease: 'easeIn' },
          filter: { delay: at, duration: dur, times: [0, 0.5, 1], ease: 'easeOut' },
        },
      }}
    >
      {children}
    </motion.div>
  )
}
