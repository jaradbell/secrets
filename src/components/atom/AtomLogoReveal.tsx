/**
 * AtomLogoReveal (11D) — the character born out of the 2D atom mark.
 *
 * The sequence borrows 6D's logo grammar, then leaves flatland:
 *   1. Birth — the crisp atom mark (the Figma union vector on
 *      /atom-mark.svg, in ink on the light field) swells up with a
 *      liquid overshoot.
 *   2. Melt — a fast crossfade hands the mark to 2D goo circles on the
 *      same geometry (big disc + two companions through a goo filter).
 *   3. Handoff — the 2D circles swap for the raymarched surface
 *      rendered FLAT (uInk = 1): same cluster, same ink, same spot —
 *      no visible jump.
 *   4. Emerge — the rig's `emerge` one-shot inflates the logo into the
 *      character: the cluster grows to full scale, ink gives way to
 *      the soft 3D material, satellites glide to their attached homes,
 *      the eyes arrive with a first blink and a small happy beat —
 *      then Atom settles into its connected idle.
 *
 * The 2D layout constants MUST mirror atomRig's LOGO_* pose (y is
 * flipped between DOM-down and shader-up).
 */
import { useEffect, useRef, useState } from 'react'
import { AtomView, useAtomRig } from './atomCharacters'

const INK = '#0f0f10'
const FIELD = '#f6f3ee'

/** LogoGoo cluster geometry at scale 1 (2D, y down) — the same shapes
    the rig's emerge state starts from (y up). */
const C_BODY = { x: -1, y: -27, r: 40 }
const C_SAT_A = { x: -37, y: 35, r: 29 }
const C_SAT_B = { x: 35, y: 35, r: 29 }

/** The crisp mark's box over the same cluster (6D's constants). */
const MARK_W = 130
const MARK_H = 131
const MARK_OFF = { x: -66, y: -67 }

/** Vertical anchor for the whole act. */
const CENTER_Y = 0.45

/** Timeline, seconds from mount — one continuous motion: the mark
    births, melts straight into the goo, the goo squeezes down as
    anticipation, and the squeeze hands off mid-motion to the 3D pop.
    Nothing ever holds still. */
const T = {
  markIn: 0.4,
  melt: 0.6,
  meltDur: 0.12,
  /** How long the anticipation squeeze runs before the swap. */
  squeeze: 0.15,
  handoff: 0.85,
  settled: 2.6,
}

/** How far the goo squeezes before the pop — the rig's emerge state
    starts from this same scale so the swap lands mid-motion. */
const SQUEEZE_TO = 0.94

const backOut = (p: number) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2)
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const seg = (t: number, a: number, b: number) => {
  const x = clamp01((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}

function LogoRevealScene({ onSettled }: { onSettled: () => void }) {
  // The rig waits, posed as the flat ink cluster, until the handoff.
  const rig = useAtomRig('emerge', (r) => {
    r.playing = false
  })
  const mark = useRef<HTMLDivElement>(null)
  const gooLayer = useRef<HTMLDivElement>(null)
  const canvasWrap = useRef<HTMLDivElement>(null)
  const onSettledRef = useRef(onSettled)
  onSettledRef.current = onSettled

  useEffect(() => {
    const markEl = mark.current
    const gooEl = gooLayer.current
    const canvasEl = canvasWrap.current
    if (!markEl || !gooEl || !canvasEl) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      markEl.style.opacity = '0'
      gooEl.style.opacity = '0'
      canvasEl.style.opacity = '1'
      rig.setState('idle')
      rig.playing = true
      onSettledRef.current()
      return
    }

    let raf = 0
    let t0 = 0
    let released = false
    let settled = false
    const frame = (now: number) => {
      if (!t0) t0 = now
      const t = (now - t0) / 1000

      // 1. The mark's liquid birth, and 2. its melt into the circles —
      //    which immediately squeeze down (anticipation for the pop).
      const birth = backOut(clamp01(t / T.markIn))
      markEl.style.transform = `scale(${Math.max(birth, 0)})`
      markEl.style.opacity = `${Math.min(birth * 1.5, 1) * (1 - seg(t, T.melt, T.melt + T.meltDur))}`
      const squeeze = 1 - (1 - SQUEEZE_TO) * seg(t, T.handoff - T.squeeze, T.handoff)
      gooEl.style.transform = `scale(${squeeze})`

      // 3. Handoff: a HARD same-frame swap — the flat shader cluster is
      //    posed on the 2D goo's exact silhouette, so the cut is
      //    invisible and the organic pop starts instantly. No crossfade
      //    (overlapping the two layers reads as a double exposure).
      const live = t >= T.handoff
      gooEl.style.opacity = live ? '0' : `${seg(t, T.melt, T.melt + T.meltDur)}`
      canvasEl.style.opacity = live ? '1' : '0'
      if (live && !released) {
        released = true
        rig.playing = true
      }
      if (t >= T.settled && !settled) {
        settled = true
        onSettledRef.current()
      }
      if (t < T.settled + 0.5) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [rig])

  const circle = (c: { x: number; y: number; r: number }) => (
    <span
      className="absolute rounded-full"
      style={{
        left: c.x - c.r,
        top: c.y - c.r,
        width: c.r * 2,
        height: c.r * 2,
        background: INK,
      }}
    />
  )

  return (
    <>
      {/* The raymarched surface — posed flat on the logo until released. */}
      <div ref={canvasWrap} className="absolute inset-0" style={{ opacity: 0 }}>
        <AtomView
          rig={rig}
          zoom={1}
          interactive
          className="absolute inset-x-0 h-full"
          style={{ top: `${(CENTER_Y - 0.5) * 100}%` }}
        />
      </div>

      {/* The 2D act, anchored on the same cluster center. */}
      <div
        className="pointer-events-none absolute left-1/2"
        style={{ top: `${CENTER_Y * 100}%` }}
        aria-hidden="true"
      >
        <svg width="0" height="0" className="absolute">
          <defs>
            <filter id="atom-logo-reveal-goo">
              <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8"
              />
            </filter>
          </defs>
        </svg>

        {/* The crisp mark — ink via mask so the asset ships untouched. */}
        <div
          ref={mark}
          className="absolute"
          style={{
            left: MARK_OFF.x,
            top: MARK_OFF.y,
            width: MARK_W,
            height: MARK_H,
            background: INK,
            opacity: 0,
            maskImage: 'url(/atom-mark.svg)',
            WebkitMaskImage: 'url(/atom-mark.svg)',
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        />

        {/* The goo circles on the mark's geometry. */}
        <div
          ref={gooLayer}
          className="absolute"
          style={{ opacity: 0, filter: 'url(#atom-logo-reveal-goo)' }}
        >
          {circle(C_BODY)}
          {circle(C_SAT_A)}
          {circle(C_SAT_B)}
        </div>
      </div>
    </>
  )
}

export function AtomLogoReveal() {
  const [generation, setGeneration] = useState(0)
  const [settled, setSettled] = useState(false)

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: FIELD }}>
      <LogoRevealScene key={generation} onSettled={() => setSettled(true)} />
      {settled && (
        <>
          <p className="pointer-events-none absolute inset-x-0 top-[66%] text-center text-[13px] text-[#1c1c1e]/45">
            The mark, awake.
          </p>
          <button
            type="button"
            onClick={() => {
              setSettled(false)
              setGeneration((g) => g + 1)
            }}
            className="absolute bottom-[calc(var(--safe-bottom)+10px)] left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#1c1c1e] px-4 py-2 text-[12px] font-medium text-white transition-transform duration-200 ease-out active:scale-95"
          >
            Replay
          </button>
        </>
      )}
    </div>
  )
}
