/**
 * AtomCharacterSplash (11A) — the launch moment as the CHARACTER's
 * birth, not a logo treatment. On a near-black field, Atom swells up
 * from a dot (the rig's `birth` one-shot): the body overshoots and
 * settles, the two satellites bud out of it on gooey necks, the eyes
 * arrive with a first blink, and a small happy beat says "I'm here."
 * The wordmark fades in beneath, then the dark field opens as a
 * circular window centered on the character — landing on the 11B hero
 * in daylight, so the splash reads as the same being waking into the
 * product. Replay remounts the arc.
 */
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { AtomView, useAtomRig } from './atomCharacters'
import { AtomHero } from './AtomHero'

/** Splash timeline (s from mount). The rig's birth runs 0 → 3.3. */
const WORD_IN = 2.35
const REVEAL_START = 4.1
const REVEAL_DUR = 0.7

/** Where the character (and so the reveal window) sits vertically. */
const CENTER_Y = 0.44

const easeInOut = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2

function SplashOverlay({ onDone }: { onDone: () => void }) {
  const rig = useAtomRig('birth')
  const stage = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  // The reveal: the field opens as a growing circular hole (6D's
  // dot-becomes-a-window grammar) — driven by rAF mask writes.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setGone(true)
      onDoneRef.current()
      return
    }
    let raf = 0
    let t0 = 0
    const frame = (now: number) => {
      if (!t0) t0 = now
      const s = (now - t0) / 1000
      if (s >= REVEAL_START) {
        const p = easeInOut(Math.min((s - REVEAL_START) / REVEAL_DUR, 1))
        const { width: w, height: h } = el.getBoundingClientRect()
        const maxR = Math.hypot(w, h) / 2 + 60
        const R = p * maxR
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
      aria-label="Atom waking up"
    >
      <AtomView
        rig={rig}
        dark
        zoom={0.96}
        className="absolute inset-x-0 h-full"
        style={{ top: `${(CENTER_Y - 0.5) * 100}%` }}
      />
      <motion.div
        className="pointer-events-none absolute inset-x-0 flex flex-col items-center"
        style={{ top: '62%' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: WORD_IN, duration: 0.6, ease: 'easeOut' }}
      >
        <p className="text-[24px] font-medium tracking-[-0.01em] text-[#f3efe7]/95">
          Atom
        </p>
        <p className="mt-2 text-[11px] tracking-[0.14em] uppercase text-[#f3efe7]/35">
          A more human way to work with AI
        </p>
      </motion.div>
    </div>
  )
}

export function AtomCharacterSplash() {
  const [generation, setGeneration] = useState(0)
  const [done, setDone] = useState(false)

  return (
    <div className="absolute inset-0">
      {/* The destination — the hero in daylight, waiting behind the field. */}
      <AtomHero showToggle={done} />
      <SplashOverlay key={generation} onDone={() => setDone(true)} />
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
