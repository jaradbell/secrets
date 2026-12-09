/**
 * AtomHero (11B) — the character alone on a quiet product-identity
 * stage: Atom resting in its connected idle over a soft contact
 * shadow, the wordmark and tagline beneath, a light/dark toggle in
 * the corner. Drag to orbit, scroll to zoom — the hero doubles as the
 * cleanest look at the material.
 */
import { useState } from 'react'
import { AtomView, useAtomRig } from './atomCharacters'

export function AtomHero({
  initialDark = false,
  showToggle = true,
}: {
  initialDark?: boolean
  showToggle?: boolean
}) {
  const rig = useAtomRig('idle')
  const [dark, setDark] = useState(initialDark)

  return (
    <div
      className="absolute inset-0 overflow-hidden transition-colors duration-500"
      style={{ background: dark ? '#08080b' : '#f7f4ef' }}
    >
      {/* Soft contact shadow — grounded, not floating in a void. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2"
        style={{
          top: '55%',
          width: 220,
          height: 44,
          borderRadius: '50%',
          background: dark
            ? 'radial-gradient(50% 50% at 50% 50%, rgba(120,110,170,0.22) 0%, transparent 70%)'
            : 'radial-gradient(50% 50% at 50% 50%, rgba(60,50,45,0.16) 0%, transparent 70%)',
          filter: 'blur(6px)',
        }}
      />

      {/* The character — full-stage viewport, center lifted off-middle. */}
      <AtomView
        rig={rig}
        dark={dark}
        interactive
        className="absolute inset-x-0 h-full"
        style={{ top: '-6%' }}
        zoom={1.26}
      />

      {/* Identity block. */}
      <div className="pointer-events-none absolute inset-x-0 top-[63%] flex flex-col items-center px-10 text-center">
        <h1
          className="text-[34px] font-semibold tracking-tight transition-colors duration-500"
          style={{ color: dark ? '#f5f2ec' : '#1a1a1c' }}
        >
          Atom
        </h1>
        <p
          className="mt-1.5 text-[15px] leading-snug transition-colors duration-500"
          style={{ color: dark ? 'rgba(235,230,245,0.55)' : 'rgba(26,26,28,0.5)' }}
        >
          A more human way to work with AI.
        </p>
        <p
          className="mt-4 text-[11px] tracking-[0.08em] uppercase transition-colors duration-500"
          style={{ color: dark ? 'rgba(235,230,245,0.3)' : 'rgba(26,26,28,0.3)' }}
        >
          Drag to orbit · scroll to zoom
        </p>
      </div>

      {showToggle && (
        <button
          type="button"
          onClick={() => setDark((d) => !d)}
          className="absolute right-5 z-10 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors duration-300"
          style={{
            top: 'var(--safe-top)',
            color: dark ? '#f5f2ec' : '#1a1a1c',
            borderColor: dark ? 'rgba(245,242,236,0.22)' : 'rgba(26,26,28,0.16)',
            background: dark ? 'rgba(245,242,236,0.06)' : 'rgba(255,255,255,0.6)',
          }}
        >
          {dark ? 'Light' : 'Dark'}
        </button>
      )}
    </div>
  )
}
