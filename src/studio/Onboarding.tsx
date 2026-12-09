import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ANALYSIS_STEPS } from './data'
import { useStudio } from './store'

type Step = 'input' | 'analyzing' | 'done'

const INPUT_METHODS: { name: string; icon: string }[] = [
  { name: 'Website URL', icon: '🌐' },
  { name: 'Upload screenshots', icon: '🖼' },
  { name: 'Connect Figma', icon: '◧' },
  { name: 'Upload design system', icon: '▦' },
  { name: 'Connect APIs', icon: '⚙' },
  { name: 'Describe your product', icon: '✎' },
]

export function Onboarding() {
  const { state, dispatch } = useStudio()
  const [step, setStep] = useState<Step>('input')
  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('Website URL')
  const [revealed, setRevealed] = useState(0)

  // Reset whenever the overlay opens.
  useEffect(() => {
    if (state.onboarding) {
      setStep('input')
      setUrl('')
      setMethod('Website URL')
      setRevealed(0)
    }
  }, [state.onboarding])

  // Staggered analysis reveal.
  useEffect(() => {
    if (step !== 'analyzing') return
    if (revealed >= ANALYSIS_STEPS.length) {
      const t = setTimeout(() => setStep('done'), 650)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setRevealed((r) => r + 1), revealed === 0 ? 900 : 620)
    return () => clearTimeout(t)
  }, [step, revealed])

  // Transition into the graph.
  useEffect(() => {
    if (step !== 'done') return
    const t = setTimeout(() => {
      dispatch({ type: 'REVEAL_GRAPH' })
    }, 1100)
    return () => clearTimeout(t)
  }, [step, dispatch])

  const start = () => {
    if (!url.trim()) return
    setStep('analyzing')
  }

  return (
    <AnimatePresence>
      {state.onboarding && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#fbfbfa]/95 backdrop-blur-sm"
        >
          {/* subtle grid */}
          <button
            type="button"
            onClick={() => dispatch({ type: 'SET_ONBOARDING', open: false })}
            className="absolute right-5 top-5 rounded-full border border-hairline bg-white p-2 text-ink-tertiary shadow-sm hover:text-ink"
            aria-label="Close onboarding"
          >
            <svg viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 3l8 8M11 3l-8 8" />
            </svg>
          </button>

          <div className="relative w-full max-w-[560px] px-6">
            <AnimatePresence mode="wait">
              {step === 'input' && (
                <motion.div
                  key="input"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.3 }}
                >
                  <h1 className="text-[26px] font-bold tracking-[-0.02em] text-ink">
                    Build your property
                  </h1>
                  <p className="mt-1.5 max-w-[440px] text-[13px] leading-[1.6] text-ink-secondary">
                    Give us your website, app, design system, APIs, or describe your product. We'll
                    generate the surfaces your property needs to live inside the AI OS.
                  </p>

                  <div className="mt-5 grid grid-cols-3 gap-1.5">
                    {INPUT_METHODS.map((m) => {
                      const active = method === m.name
                      return (
                        <button
                          key={m.name}
                          type="button"
                          onClick={() => setMethod(m.name)}
                          className={`flex flex-col items-start gap-1 rounded-[11px] border px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-ink bg-white shadow-sm'
                              : 'border-hairline bg-white/60 hover:bg-white'
                          }`}
                        >
                          <span className="text-[13px]" aria-hidden="true">
                            {m.icon}
                          </span>
                          <span
                            className={`text-[10.5px] font-medium ${active ? 'text-ink' : 'text-ink-secondary'}`}
                          >
                            {m.name}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  <form
                    className="mt-4 flex items-center gap-2 rounded-[13px] border border-hairline bg-white p-1.5 pl-4 shadow-sm focus-within:border-ink/40"
                    onSubmit={(e) => {
                      e.preventDefault()
                      start()
                    }}
                  >
                    <span className="text-[12px] text-ink-tertiary">https://</span>
                    <input
                      autoFocus
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="airbnb.com"
                      className="flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-tertiary"
                      aria-label="Website URL"
                    />
                    <button
                      type="submit"
                      disabled={!url.trim()}
                      className="rounded-[9px] bg-[#0d0d0d] px-4 py-2 text-[12px] font-semibold text-white transition-opacity disabled:opacity-30"
                    >
                      Generate
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => {
                      setUrl('airbnb.com')
                      setTimeout(() => setStep('analyzing'), 250)
                    }}
                    className="mt-2.5 text-[11px] font-medium text-ink-tertiary underline-offset-2 hover:text-ink hover:underline"
                  >
                    Try the demo → airbnb.com
                  </button>
                </motion.div>
              )}

              {(step === 'analyzing' || step === 'done') && (
                <motion.div
                  key="analyzing"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-8 w-8 items-center justify-center">
                      <motion.span
                        animate={step === 'done' ? { rotate: 0 } : { rotate: 360 }}
                        transition={
                          step === 'done'
                            ? { duration: 0.3 }
                            : { repeat: Infinity, duration: 1.6, ease: 'linear' }
                        }
                        className="absolute inset-0 rounded-full border-[2px] border-black/[0.08] border-t-ink"
                      />
                      <img src="/logos/airbnb.svg" alt="" width="16" height="16" />
                    </span>
                    <div>
                      <div className="text-[17px] font-bold text-ink">
                        {step === 'done' ? 'Airbnb understood' : 'Understanding Airbnb…'}
                      </div>
                      <div className="text-[10.5px] text-ink-tertiary">
                        airbnb.com · crawling product, brand, and APIs
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-2.5">
                    {ANALYSIS_STEPS.map((s, i) => {
                      const shown = i < revealed || step === 'done'
                      return (
                        <motion.div
                          key={s.label}
                          initial={false}
                          animate={{ opacity: shown ? 1 : 0.25 }}
                          className="flex gap-2.5"
                        >
                          <span
                            className={`mt-[1px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full ${
                              shown ? 'bg-emerald-500' : 'border border-black/[0.15]'
                            }`}
                          >
                            {shown && (
                              <motion.svg
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                viewBox="0 0 12 12"
                                width="9"
                                height="9"
                                fill="none"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="m2.5 6.2 2.4 2.3 4.6-5" />
                              </motion.svg>
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[12px] font-semibold text-ink">{s.label}</div>
                            {s.items && shown && (
                              <motion.div
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-1 flex flex-wrap gap-1"
                              >
                                {s.items.map((item) => (
                                  <span
                                    key={item}
                                    className="rounded-[5px] bg-black/[0.045] px-1.5 py-[2.5px] text-[9.5px] text-ink-secondary"
                                  >
                                    {item}
                                  </span>
                                ))}
                              </motion.div>
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>

                  {step === 'done' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-5 flex items-center gap-2 rounded-[11px] border border-emerald-200 bg-emerald-50 px-3.5 py-2.5"
                    >
                      <span className="h-[7px] w-[7px] animate-pulse rounded-full bg-emerald-500" />
                      <span className="text-[11.5px] font-medium text-emerald-800">
                        Generating your guest journey…
                      </span>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
