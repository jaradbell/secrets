/**
 * AtomGooSplash (11E) — 6D's splash arc, spoken in the character's own
 * organic goo instead of flat ink circles. One continuous raymarched
 * mass carries the whole sequence on the dark field:
 *
 *   1. Birth — the three-mass cluster swells up with a liquid overshoot.
 *   2. Merge — the companions are absorbed; one soft ball at center.
 *   3. Word — the ball buds four masses out to the letter slots, and
 *      each bud resolves into its glyph: A T O M.
 *   4. Gather — the letters dissolve back into buds; the buds pour home.
 *   5. Loader — 6A's beat: two satellites take turns budding out on
 *      golden-angle steps while the app "loads".
 *   6. Death — the buds snap home and the ball collapses to a dot.
 *   7. Reveal — the dot becomes a window: a circular mask grows from it
 *      until the daylight hero owns the frame.
 *
 * The timeline lives in the rig (SPLASH_T / the `goosplash` state);
 * this host only mirrors its envelopes for the DOM letters and owns
 * the reveal mask — same split as 6D.
 */
import { useEffect, useRef, useState } from 'react'
import { SPLASH_T } from './atomRig'
import { AtomView, useAtomRig } from './atomCharacters'
import { AtomHero } from './AtomHero'

const WORD = ['A', 'T', 'O', 'M']
const LETTER_SIZE = 30
const CENTER_Y = 0.44

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const seg = (t: number, a: number, b: number) => {
  const x = clamp01((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const easeInOut = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

function GooSplashOverlay({ onDone }: { onDone: () => void }) {
  const rig = useAtomRig('goosplash')
  const stage = useRef<HTMLDivElement>(null)
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [gone, setGone] = useState(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    const el = stage.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setGone(true)
      onDoneRef.current()
      return
    }

    const S = SPLASH_T
    let raf = 0
    let t0 = 0
    const frame = (now: number) => {
      if (!t0) t0 = now
      const t = (now - t0) / 1000
      const { width: w, height: h } = el.getBoundingClientRect()

      // Letters ride over the buds — same envelopes as the rig's.
      const letterOp = seg(t, S.letterInStart, S.letterInEnd) - seg(t, S.letterOutStart, S.letterOutEnd)
      letterRefs.current.forEach((span, i) => {
        if (!span) return
        span.style.left = `${w / 2 + (i - (WORD.length - 1) / 2) * S.spacing}px`
        span.style.top = `${h * CENTER_Y}px`
        span.style.opacity = `${letterOp}`
        span.style.transform = `translate(-50%, -50%) scale(${lerp(0.6, 1, letterOp)})`
      })

      // The reveal: the death dot becomes the window onto the hero.
      if (t >= S.revealStart) {
        const p = easeInOut(clamp01((t - S.revealStart) / (S.revealEnd - S.revealStart)))
        const maxR = Math.hypot(w, h) / 2 + 60
        const R = lerp(6, maxR, p)
        const mask = `radial-gradient(circle ${R}px at 50% ${CENTER_Y * 100}%, transparent ${Math.max(R - 1, 0)}px, black ${R}px)`
        el.style.webkitMaskImage = mask
        el.style.maskImage = mask
        if (p >= 1) {
          setGone(true)
          onDoneRef.current()
          return
        }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  if (gone) return null

  return (
    <div
      ref={stage}
      className="absolute inset-0 z-50"
      style={{ background: '#050507' }}
      role="status"
      aria-label="Loading Atom"
    >
      {/* The organic surface — every beat is this one mass deforming.
          zoom must stay 1 so the bud slots align with the DOM letters. */}
      <AtomView
        rig={rig}
        dark
        luminous
        zoom={1}
        className="absolute inset-x-0 h-full"
        style={{ top: `${(CENTER_Y - 0.5) * 100}%` }}
      />

      {/* Wordmark — crisp glyphs outside the goo, one per bud slot. */}
      {WORD.map((ch, i) => (
        <span
          key={ch + i}
          ref={(node) => {
            letterRefs.current[i] = node
          }}
          aria-hidden="true"
          className="absolute select-none font-medium"
          style={{
            color: '#f3efe7',
            fontSize: LETTER_SIZE,
            lineHeight: 1,
            opacity: 0,
          }}
        >
          {ch}
        </span>
      ))}
    </div>
  )
}

export function AtomGooSplash() {
  const [generation, setGeneration] = useState(0)
  const [done, setDone] = useState(false)

  return (
    <div className="absolute inset-0">
      <AtomHero showToggle={done} />
      <GooSplashOverlay key={generation} onDone={() => setDone(true)} />
      {done && (
        <button
          type="button"
          onClick={() => {
            setDone(false)
            setGeneration((g) => g + 1)
          }}
          className="absolute bottom-[calc(var(--safe-bottom)+10px)] left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#1c1c1e] px-4 py-2 text-[12px] font-medium text-white transition-transform duration-200 ease-out active:scale-95"
        >
          Replay
        </button>
      )}
    </div>
  )
}
