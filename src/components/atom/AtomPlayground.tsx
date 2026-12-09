/**
 * AtomPlayground (11C) — the motion-design control room. The phone
 * frame is purely the character's stage (drag to orbit, scroll to
 * zoom); every lever of the motion system lives OUTSIDE the device on
 * the desktop canvas, as a floating panel beside the frame — harness
 * chrome, not app chrome (the same move as 6D's replay chip and the
 * prototype switcher). Functional states, expression overlays, the
 * Connected / Separated / Dynamic shape modes, transport, theme, and
 * the tuning sliders (connection strength, orbit speed, elasticity,
 * speed). Switching anything animates — the springs carry the pose,
 * geometry never resets.
 */
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  DEFAULT_PARAMS,
  type AtomExpressionName,
  type AtomShapeMode,
  type AtomStateName,
} from './atomRig'
import { AtomView, useAtomRig } from './atomCharacters'

const STATES: { id: AtomStateName; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'listening', label: 'Listening' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'working', label: 'Working' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'success', label: 'Success' },
  { id: 'transition', label: 'Transition' },
]

const EXPRESSIONS: { id: AtomExpressionName; label: string }[] = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'happy', label: 'Happy' },
  { id: 'curious', label: 'Curious' },
  { id: 'focused', label: 'Focused' },
  { id: 'surprised', label: 'Surprised' },
  { id: 'playful', label: 'Playful' },
  { id: 'calm', label: 'Calm' },
]

const SHAPES: { id: AtomShapeMode; label: string }[] = [
  { id: 'dynamic', label: 'Dynamic' },
  { id: 'connected', label: 'Connected' },
  { id: 'separated', label: 'Separated' },
]

export function AtomPlayground() {
  const rig = useAtomRig('idle')
  const [dark, setDark] = useState(false)
  const [state, setState] = useState<AtomStateName>('idle')
  const [expression, setExpression] = useState<AtomExpressionName>('neutral')
  const [shape, setShape] = useState<AtomShapeMode>('dynamic')
  const [params, setParams] = useState(DEFAULT_PARAMS)
  const [playing, setPlaying] = useState(true)
  const [voiceSim, setVoiceSim] = useState(true)

  // One-shot states (success / transition) resolve back to idle inside
  // the rig — keep the chips honest.
  useEffect(() => {
    const id = setInterval(() => {
      setState((s) => (s === rig.state ? s : (rig.state as AtomStateName)))
    }, 250)
    return () => clearInterval(id)
  }, [rig])

  // The panel is harness chrome — always light, independent of the
  // stage's theme.
  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-[12px] font-medium transition-all duration-200 active:scale-95 ${
      active
        ? 'border-transparent bg-[#1c1c1e] text-white'
        : 'border-black/12 text-[#1c1c1e]/65 hover:border-black/25'
    }`

  const section = (label: string) => (
    <p className="mb-2 text-[11px] font-medium tracking-[0.08em] uppercase text-[#1c1c1e]/45">
      {label}
    </p>
  )

  const slider = (
    label: string,
    value: number,
    min: number,
    max: number,
    set: (v: number) => void,
  ) => (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-baseline justify-between text-[11px] text-[#1c1c1e]/45">
        <span className="font-medium tracking-[0.04em] uppercase">{label}</span>
        <span className="tabular-nums">{value.toFixed(2)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={0.01}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="h-1 w-full cursor-pointer appearance-none rounded-full outline-none"
        style={{
          background: 'rgba(28,28,30,0.14)',
          accentColor: '#1c1c1e',
        }}
      />
    </label>
  )

  const panel = (
    <aside
      aria-label="Atom motion controls"
      className="fixed left-10 top-1/2 z-20 hidden w-[280px] -translate-y-1/2 lg:block"
    >
      <div className="max-h-[84vh] overflow-y-auto rounded-2xl border border-black/10 bg-white/90 p-5 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.35)] backdrop-blur">
        <p className="mb-4 text-[11px] font-medium tracking-[0.08em] uppercase text-[#1c1c1e]/45">
          Atom · Motion Controls
        </p>

        <div className="mb-5 flex flex-wrap gap-1.5">
          <button
            type="button"
            className={chip(false)}
            onClick={() => {
              rig.playing = !rig.playing
              setPlaying(rig.playing)
            }}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            className={chip(false)}
            onClick={() => {
              rig.restart()
              rig.playing = true
              setPlaying(true)
            }}
          >
            Restart
          </button>
          <button type="button" className={chip(dark)} onClick={() => setDark((d) => !d)}>
            Dark
          </button>
        </div>

        {section('State')}
        <div className="flex flex-wrap gap-1.5">
          {STATES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={chip(state === s.id)}
              onClick={() => {
                rig.setState(s.id)
                setState(s.id)
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="mt-5">{section('Expression')}</div>
        <div className="flex flex-wrap gap-1.5">
          {EXPRESSIONS.map((e) => (
            <button
              key={e.id}
              type="button"
              className={chip(expression === e.id)}
              onClick={() => {
                rig.setExpression(e.id)
                setExpression(e.id)
              }}
            >
              {e.label}
            </button>
          ))}
        </div>

        <div className="mt-5">{section('Shape')}</div>
        <div className="flex flex-wrap gap-1.5">
          {SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={chip(shape === s.id)}
              onClick={() => {
                rig.shapeMode = s.id
                setShape(s.id)
              }}
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            className={chip(voiceSim)}
            onClick={() => {
              rig.voiceSim = !rig.voiceSim
              setVoiceSim(rig.voiceSim)
            }}
            title="Fake voice amplitude driving Listening / Speaking"
          >
            Voice sim
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-4">
          {slider('Connection strength', params.connection, 0, 1, (v) => {
            rig.params.connection = v
            setParams({ ...rig.params })
          })}
          {slider('Particle orbit speed', params.orbitSpeed, 0.2, 2.2, (v) => {
            rig.params.orbitSpeed = v
            setParams({ ...rig.params })
          })}
          {slider('Body elasticity', params.elasticity, 0, 1, (v) => {
            rig.params.elasticity = v
            setParams({ ...rig.params })
          })}
          {slider('Animation speed', params.speed, 0.25, 1.75, (v) => {
            rig.params.speed = v
            setParams({ ...rig.params })
          })}
        </div>

        <p className="mt-5 text-[11px] leading-relaxed text-[#1c1c1e]/45">
          Drag the stage to orbit, scroll to zoom. Success and Transition
          are one-shots — they resolve back to Idle.
        </p>
      </div>
    </aside>
  )

  return (
    <div
      className="absolute inset-0 overflow-hidden transition-colors duration-500"
      style={{ background: dark ? '#0a0a0d' : '#f6f3ee' }}
    >
      {/* The stage — just the character, full frame. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2"
        style={{
          top: '55%',
          width: 210,
          height: 42,
          borderRadius: '50%',
          background: dark
            ? 'radial-gradient(50% 50% at 50% 50%, rgba(120,110,170,0.2) 0%, transparent 70%)'
            : 'radial-gradient(50% 50% at 50% 50%, rgba(60,50,45,0.15) 0%, transparent 70%)',
          filter: 'blur(5px)',
        }}
      />
      <AtomView
        rig={rig}
        dark={dark}
        interactive
        zoom={1.18}
        className="absolute inset-x-0 h-full"
        style={{ top: '-6%' }}
      />

      {/* The controls live beside the frame, not in the app. */}
      {createPortal(panel, document.body)}
    </div>
  )
}
