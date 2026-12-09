/**
 * The composer — the studio's prompt bar, floating under the canvas.
 * You describe the experience; the agent re-composes the spec and the
 * canvas follows. Replies land as an ephemeral snippet, not a transcript.
 */
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROVIDER_STAYS, stayFields } from '../components/transaction/staysData'
import { EXAMPLE_PROMPTS, MOMENT_SUGGESTIONS } from './data'
import { planPrompt } from './planner'
import { useStudio } from './store'

const FIELDS = stayFields(PROVIDER_STAYS.airbnb[0])

export function Composer() {
  const { state, dispatch } = useStudio()
  const [value, setValue] = useState('')
  const [snippet, setSnippet] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const snippetTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // The latest agent reply surfaces briefly above the bar, then gets out
  // of the way — the canvas is the real answer.
  const lastAssistant = [...state.messages].reverse().find((m) => m.role === 'assistant')?.text
  const seenRef = useRef(lastAssistant)
  useEffect(() => {
    if (!lastAssistant || lastAssistant === seenRef.current) return
    seenRef.current = lastAssistant
    setSnippet(lastAssistant)
    if (snippetTimer.current) clearTimeout(snippetTimer.current)
    snippetTimer.current = setTimeout(() => setSnippet(null), 5200)
  }, [lastAssistant])

  // A drilled-into field scopes the conversation — "it" means this field.
  const focusField = state.focus ? FIELDS.find((d) => d.key === state.focus) : null

  const submit = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || state.thinking) return
    setValue('')
    setSnippet(null)
    dispatch({ type: 'ADD_MESSAGE', message: { role: 'user', text: trimmed } })
    dispatch({ type: 'SET_THINKING', thinking: true })
    const plan = planPrompt(trimmed, state)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      for (const action of plan.actions) dispatch(action)
      // Spec and card edits land in the changelog and re-compose the surface.
      if (plan.actions.some((a) => a.type === 'SET_SPEC' || a.type === 'SET_CARD')) {
        dispatch({ type: 'LOG_CHANGE', text: plan.log ?? plan.reply.split(/(?<=\.)\s/)[0] })
        dispatch({ type: 'RECOMPOSE' })
      }
      dispatch({ type: 'SET_THINKING', thinking: false })
      dispatch({ type: 'ADD_MESSAGE', message: { role: 'assistant', text: plan.reply } })
    }, 1200)
  }

  const suggestions = MOMENT_SUGGESTIONS[state.surfaceId] ?? EXAMPLE_PROMPTS

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex flex-col items-center gap-2 px-4">
      {/* The agent's reply — ephemeral, above the bar. */}
      <AnimatePresence>
        {snippet && !state.thinking && (
          <motion.button
            type="button"
            onClick={() => setSnippet(null)}
            initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className="pointer-events-auto max-w-[520px] rounded-[14px] border border-black/[0.06] bg-white px-3.5 py-2.5 text-left shadow-[0_20px_50px_-24px_rgba(20,16,24,0.4)]"
          >
            <span className="text-[12px] leading-[1.55] text-ink-secondary">{snippet}</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* What's worth trying on this moment. */}
      {!state.thinking && !snippet && (
        <div className="pointer-events-auto flex flex-wrap justify-center gap-1.5">
          {suggestions.slice(0, 4).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => submit(p)}
              className="rounded-full border border-black/[0.07] bg-white px-3 py-1.5 text-[11px] text-ink-secondary transition-colors hover:border-black/[0.2] hover:text-ink"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* The bar. */}
      <form
        className="pointer-events-auto flex w-full max-w-[600px] items-center gap-2 rounded-[20px] border border-black/[0.06] bg-white py-2 pl-2.5 pr-2 shadow-[0_20px_50px_-24px_rgba(20,16,24,0.4)] transition-colors focus-within:border-black/[0.22]"
        onSubmit={(e) => {
          e.preventDefault()
          submit(value)
        }}
      >
        <button
          type="button"
          aria-label="Add a source"
          onClick={() => dispatch({ type: 'TOAST', message: 'Attach a source — listings, brand, docs (demo)' })}
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-ink-secondary transition-colors hover:bg-black/[0.07] hover:text-ink"
        >
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <path d="M7 2v10M2 7h10" />
          </svg>
        </button>

        {focusField && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-black/[0.05] py-1 pl-2.5 pr-1 text-[11px] font-medium text-ink-secondary">
            {focusField.value}
            <button
              type="button"
              aria-label="Stop editing this field"
              onClick={() => dispatch({ type: 'SET_FOCUS', key: null })}
              className="flex size-4 items-center justify-center rounded-full text-ink-tertiary hover:text-ink"
            >
              <svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M1.5 1.5 8.5 8.5M8.5 1.5 1.5 8.5" />
              </svg>
            </button>
          </span>
        )}

        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={state.thinking ? 'Re-composing the experience…' : 'Describe the experience you want…'}
          disabled={state.thinking}
          aria-label="Describe the experience you want"
          className="min-w-0 flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-tertiary disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={!value.trim() || state.thinking}
          aria-label="Send"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0d0d0d] text-white transition-opacity disabled:opacity-20"
        >
          {state.thinking ? (
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="size-[13px] rounded-full border-[1.5px] border-white/25 border-t-white"
            />
          ) : (
            <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 11.5v-9M3.5 6 7 2.5 10.5 6" />
            </svg>
          )}
        </button>
      </form>
    </div>
  )
}
