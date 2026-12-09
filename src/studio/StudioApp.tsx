/**
 * Provider Experience Studio — a canvas-first AI studio. The guest's
 * device sits on the canvas; a navigator of screens and sources floats
 * left; the inspector's Generate/Design tabs float right; the composer
 * floats below. Publish lives in the top-right, like any editor.
 */
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Canvas, FACTORS, stageFor, type Factor } from './Canvas'
import { Composer } from './Composer'
import { PROVIDERS } from './data'
import { InspectorPanel, type InspectorTab } from './InspectorPanel'
import { Navigator } from './Navigator'
import { Onboarding } from './Onboarding'
import { ACCOUNT } from './sources'
import { StudioProvider, useStudio } from './store'

/* The Secrets mark, recolorable — the SVG ships ink-dark. */
function AtomMark({ className = '', color = '#141118' }: { className?: string; color?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block ${className}`}
      style={{
        background: color,
        maskImage: 'url(/atom-mark.svg)',
        WebkitMaskImage: 'url(/atom-mark.svg)',
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskPosition: 'center',
        WebkitMaskPosition: 'center',
      }}
    />
  )
}

/* One elevation for everything that floats — same as the panels. */
const SHADOW = 'shadow-[0_20px_50px_-24px_rgba(20,16,24,0.4)]'
const CLUSTER = `pointer-events-auto flex items-center rounded-[16px] border border-black/[0.06] bg-white ${SHADOW}`

/* ------------------------------------------------------------------ */
/* Left cluster — the mark and the property                             */
/* ------------------------------------------------------------------ */

function ProjectCluster() {
  const { dispatch } = useStudio()
  const [open, setOpen] = useState(false)
  return (
    <div className={`${CLUSTER} relative gap-1 p-1.5`}>
      <span className="flex items-center pl-2 pr-1.5">
        <AtomMark className="size-[18px]" />
      </span>
      <span className="h-5 w-px bg-black/[0.07]" aria-hidden="true" />
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-[11px] px-2 py-1 transition-colors hover:bg-black/[0.03]"
      >
        <img src="/stays/airbnb.svg" alt="" draggable={false} className="size-[16px]" />
        <span className="flex flex-col items-start leading-tight">
          <span className="text-[12px] font-semibold text-ink">Airbnb</span>
          <span className="text-[9px] text-ink-tertiary">Stay experience</span>
        </span>
        <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="#9a9a9a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className={`absolute left-0 top-[calc(100%+8px)] z-20 w-[240px] rounded-[16px] border border-black/[0.06] bg-white p-1.5 ${SHADOW}`}
            >
              <p className="px-2.5 pb-1 pt-1.5 text-[10.5px] font-medium text-ink-tertiary">
                Properties
              </p>
              {Object.values(PROVIDERS)
                .slice(0, 5)
                .map((p) => {
                  const live = p.id === 'airbnb'
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        if (!live)
                          dispatch({ type: 'TOAST', message: `${p.name} hasn\u2019t been generated yet` })
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left transition-colors hover:bg-black/[0.03] ${live ? '' : 'opacity-60'}`}
                    >
                      <span className="flex size-6 items-center justify-center rounded-full border border-black/[0.06] bg-white text-[10px] font-bold" style={{ color: p.color }}>
                        {p.logo ? <img src={p.logo} alt="" draggable={false} className="size-3.5 object-contain" /> : p.letter}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-medium text-ink">{p.name}</span>
                        <span className="block text-[10px] text-ink-tertiary">{p.domain}</span>
                      </span>
                    </button>
                  )
                })}
              <div className="mx-1 my-1 h-px bg-black/[0.05]" />
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  dispatch({ type: 'SET_ONBOARDING', open: true })
                }}
                className="flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-[12.5px] font-medium text-ink transition-colors hover:bg-black/[0.03]"
              >
                <span className="flex size-6 items-center justify-center rounded-full border border-dashed border-black/[0.2] text-ink-tertiary">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M5 1.5v7M1.5 5h7" />
                  </svg>
                </span>
                New property
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Center cluster — viewport, moment, layers                            */
/* ------------------------------------------------------------------ */

function ViewCluster({ factor, onFactor }: { factor: Factor; onFactor: (f: Factor) => void }) {
  const { state, dispatch } = useStudio()

  return (
    <div className={`${CLUSTER} gap-1 p-1.5`}>
      {/* Viewport. */}
      <div className="flex gap-0.5 rounded-full border border-black/[0.07] bg-[#f6f6f4] p-[3px]">
        {(Object.keys(FACTORS) as Factor[]).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={factor === f}
            onClick={() => {
              onFactor(f)
              dispatch({ type: 'RUN' })
            }}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
              factor === f ? 'bg-[#0d0d0d] text-white' : 'text-ink-tertiary hover:text-ink'
            }`}
          >
            {FACTORS[f].label}
          </button>
        ))}
      </div>

      {/* Restart the walkthrough. */}
      <button
        type="button"
        aria-label="Start again"
        onClick={() => dispatch({ type: 'RUN' })}
        className="flex size-7 items-center justify-center rounded-[9px] text-ink-tertiary transition-colors hover:bg-black/[0.04] hover:text-ink"
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 1.5v3h-3" />
        </svg>
      </button>

      <span className="h-5 w-px bg-black/[0.07]" aria-hidden="true" />

      {/* Ownership overlay. */}
      <button
        type="button"
        aria-pressed={state.layers}
        onClick={() => dispatch({ type: 'SET_LAYERS', on: !state.layers })}
        className={`rounded-[11px] px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
          state.layers ? 'bg-[#0d0d0d] text-white' : 'text-ink-secondary hover:bg-black/[0.03]'
        }`}
      >
        Layers
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Right cluster — draft state, publish, account                        */
/* ------------------------------------------------------------------ */

function PublishCluster({ onAccount }: { onAccount: () => void }) {
  const { state, dispatch } = useStudio()
  const [draft, setDraft] = useState(false)
  const pending = state.changes.length - state.publishedChangeCount
  const drafts = state.changes.slice(state.publishedChangeCount)

  return (
    <div className={`${CLUSTER} relative gap-1.5 p-1.5`}>
      {pending > 0 ? (
        <button
          type="button"
          aria-expanded={draft}
          onClick={() => setDraft((v) => !v)}
          className="rounded-full px-2.5 py-1.5 text-[11px] font-medium text-ink-secondary transition-colors hover:bg-black/[0.03] hover:text-ink"
        >
          {pending} {pending === 1 ? 'edit' : 'edits'} since publish
        </button>
      ) : (
        <span className="px-2.5 text-[11px] text-ink-tertiary">Live · {state.publishedAt}</span>
      )}

      <button
        type="button"
        onClick={() => {
          setDraft(false)
          if (pending > 0) dispatch({ type: 'PUBLISH' })
          else dispatch({ type: 'TOAST', message: 'Everything is already live' })
        }}
        className="rounded-[11px] bg-[#0d0d0d] px-3.5 py-1.5 text-[12px] font-semibold text-white transition-transform active:scale-[0.97]"
      >
        Publish
      </button>

      <button
        type="button"
        aria-label={`Account — ${ACCOUNT.name}`}
        onClick={onAccount}
        className="flex size-8 items-center justify-center rounded-full bg-[#141118] text-[10.5px] font-semibold text-white transition-transform active:scale-95"
      >
        {ACCOUNT.initials}
      </button>

      <AnimatePresence>
        {draft && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setDraft(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className={`absolute right-0 top-[calc(100%+8px)] z-20 w-[280px] rounded-[16px] border border-black/[0.06] bg-white p-3 ${SHADOW}`}
            >
              <p className="px-1 pb-2 text-[10.5px] font-medium text-ink-tertiary">
                Since your last publish — guests still see the live version
              </p>
              <div className="flex max-h-[220px] flex-col gap-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
                {drafts.map((c, i) => (
                  <div key={i} className="flex items-baseline gap-2 rounded-[8px] px-1 py-1">
                    <span className="shrink-0 font-mono text-[9.5px] text-ink-tertiary">{c.at}</span>
                    <span className="text-[11.5px] leading-[1.5] text-ink">{c.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Account menu + settings — kept from before, moved top-right          */
/* ------------------------------------------------------------------ */

type SettingsTab = 'profile' | 'workspace' | 'keys'

function AccountMenu({
  onClose,
  onOpenSettings,
  onGuidelines,
}: {
  onClose: () => void
  onOpenSettings: (tab: SettingsTab) => void
  onGuidelines: () => void
}) {
  const { dispatch } = useStudio()
  const items: { label: string; tab?: SettingsTab; guidelines?: boolean; danger?: boolean }[] = [
    { label: 'Profile', tab: 'profile' },
    { label: 'Workspace settings', tab: 'workspace' },
    { label: 'API keys', tab: 'keys' },
    { label: 'Guidelines', guidelines: true },
    { label: 'Sign out', danger: true },
  ]
  return (
    <>
      <div className="fixed inset-0 z-[70]" onClick={onClose} />
      <motion.div
        role="menu"
        initial={{ opacity: 0, y: -6, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6, scale: 0.98 }}
        transition={{ duration: 0.16 }}
        className={`fixed right-4 top-[62px] z-[71] w-[236px] rounded-[16px] border border-black/[0.06] bg-white p-1.5 ${SHADOW}`}
      >
        <div className="flex items-center gap-2.5 px-2.5 pb-2 pt-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-[#141118] text-[11px] font-semibold text-white">
            {ACCOUNT.initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12.5px] font-semibold text-ink">{ACCOUNT.name}</span>
            <span className="block truncate text-[10.5px] text-ink-tertiary">{ACCOUNT.email}</span>
          </span>
        </div>
        <div className="mx-2.5 mb-1 flex items-center justify-between rounded-[9px] bg-black/[0.03] px-2.5 py-1.5">
          <span className="text-[10.5px] text-ink-tertiary">Workspace</span>
          <span className="text-[11px] font-medium text-ink">{ACCOUNT.workspace}</span>
        </div>
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            onClick={() => {
              onClose()
              if (item.tab) onOpenSettings(item.tab)
              else if (item.guidelines) onGuidelines()
              else dispatch({ type: 'TOAST', message: 'Signed out — see you next time (demo)' })
            }}
            className={`block w-full rounded-[9px] px-2.5 py-2 text-left text-[12.5px] transition-colors hover:bg-black/[0.03] ${
              item.danger ? 'text-[#c23b45]' : 'text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </motion.div>
    </>
  )
}

function SettingsModal({ tab, onTab, onClose }: { tab: SettingsTab; onTab: (t: SettingsTab) => void; onClose: () => void }) {
  const { dispatch } = useStudio()
  const tabs: { id: SettingsTab; label: string }[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'workspace', label: 'Workspace' },
    { id: 'keys', label: 'API keys' },
  ]
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/25 p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-label="Settings"
        className="flex h-[400px] w-full max-w-[600px] overflow-hidden rounded-[22px] bg-white shadow-[0_40px_90px_-30px_rgba(0,0,0,0.4)]"
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex w-[160px] shrink-0 flex-col gap-0.5 border-r border-black/[0.05] bg-[#fafaf9] p-3">
          <p className="px-2.5 pb-2 pt-1 text-[13px] font-semibold text-ink">Settings</p>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTab(t.id)}
              className={`rounded-[9px] px-2.5 py-1.5 text-left text-[12.5px] transition-colors ${
                tab === t.id ? 'bg-black/[0.05] font-medium text-ink' : 'text-ink-secondary hover:bg-black/[0.03]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'profile' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-full bg-[#141118] text-[15px] font-semibold text-white">
                  {ACCOUNT.initials}
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">{ACCOUNT.name}</p>
                  <p className="text-[11.5px] text-ink-tertiary">{ACCOUNT.role} · {ACCOUNT.workspace}</p>
                </div>
              </div>
              {[
                ['Name', ACCOUNT.name],
                ['Email', ACCOUNT.email],
                ['Role', ACCOUNT.role],
              ].map(([k, v]) => (
                <label key={k} className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-ink-tertiary">{k}</span>
                  <input
                    defaultValue={v}
                    className="rounded-[10px] border border-black/[0.08] bg-[#fafafa] px-3 py-2 text-[13px] text-ink outline-none focus:border-black/25 focus:bg-white"
                  />
                </label>
              ))}
            </div>
          )}
          {tab === 'workspace' && (
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-ink-tertiary">Workspace name</span>
                <input
                  defaultValue={ACCOUNT.workspace}
                  className="rounded-[10px] border border-black/[0.08] bg-[#fafafa] px-3 py-2 text-[13px] text-ink outline-none focus:border-black/25 focus:bg-white"
                />
              </label>
              <div>
                <span className="text-[11px] font-medium text-ink-tertiary">Plan</span>
                <p className="mt-1 text-[13px] text-ink">{ACCOUNT.plan}</p>
              </div>
              <div>
                <span className="text-[11px] font-medium text-ink-tertiary">Members</span>
                <div className="mt-1.5 flex flex-col">
                  {[
                    ['Jarad Bell', 'Owner'],
                    ['Devon Reyes', 'Host'],
                  ].map(([name, role], i) => (
                    <div key={name} className={`flex items-center justify-between py-2 ${i > 0 ? 'border-t border-black/[0.05]' : ''}`}>
                      <span className="text-[13px] text-ink">{name}</span>
                      <span className="text-[11px] text-ink-tertiary">{role}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {tab === 'keys' && (
            <div className="flex flex-col gap-3">
              <p className="text-[12px] leading-[1.6] text-ink-tertiary">
                Keys let your systems push source updates — listings, pricing, availability — straight into the studio.
              </p>
              <div className="flex items-center justify-between gap-3 rounded-[12px] border border-black/[0.07] px-3.5 py-3">
                <span className="min-w-0">
                  <span className="block font-mono text-[12px] text-ink">sk_live_••••••••7f2a</span>
                  <span className="block text-[10.5px] text-ink-tertiary">Created April 18 · full access</span>
                </span>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'TOAST', message: 'Key copied' })}
                  className="rounded-full border border-black/[0.08] px-3 py-1.5 text-[11px] font-medium text-ink-secondary transition-colors hover:text-ink"
                >
                  Copy
                </button>
              </div>
              <button
                type="button"
                onClick={() => dispatch({ type: 'TOAST', message: 'New key issued (demo)' })}
                className="self-start rounded-full bg-[#0d0d0d] px-4 py-2 text-[12px] font-medium text-white transition-transform active:scale-[0.98]"
              >
                Issue new key
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Guidelines — the three-layer framework                               */
/* ------------------------------------------------------------------ */

const LAYERS: { name: string; owner: string; body: string }[] = [
  {
    name: 'The OS',
    owner: 'Fixed',
    body: 'The thread, the composer, navigation, payment, and the confirmation frame. The composer is present on every surface — including yours — so guests can always just ask. Identical for every provider, so guests always know where they are.',
  },
  {
    name: 'Shared moments',
    owner: 'Yours, inside ours',
    body: 'Results: your card rides in the OS thread. The card — its layout, content, and size — is yours. The deck physics, your attribution, and View More are the OS.',
  },
  {
    name: 'Your surfaces',
    owner: 'Yours',
    body: 'The stay page and the booking celebration. Layout, imagery, copy, and brand are yours end to end — under the OS composer. Your primary action docks above it, never in its place.',
  },
]

function Guidelines({ onClose, onShowLayers }: { onClose: () => void; onShowLayers: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/25 p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-label="Guidelines"
        className="w-full max-w-[480px] rounded-[22px] bg-white p-7 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.4)]"
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-ink">
          The experience framework
        </h2>
        <p className="mt-1 text-[12.5px] leading-[1.6] text-ink-tertiary">
          Three layers, like the App Store: the platform&rsquo;s chrome, a shared slot, your app.
        </p>
        <div className="mt-5 flex flex-col gap-5">
          {LAYERS.map((layer) => (
            <div key={layer.name}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[14px] font-semibold text-ink">{layer.name}</span>
                <span className="text-[11.5px] text-ink-tertiary">{layer.owner}</span>
              </div>
              <p className="mt-1 text-[13px] leading-[1.6] text-ink-secondary">{layer.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={() => {
              onShowLayers()
              onClose()
            }}
            className="flex-1 rounded-full border border-black/[0.1] py-2.5 text-[13px] font-medium text-ink transition-colors hover:bg-black/[0.02]"
          >
            See it on the experience
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full bg-[#0d0d0d] py-2.5 text-[13px] font-medium text-white transition-transform active:scale-[0.99]"
          >
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Toast                                                                */
/* ------------------------------------------------------------------ */

function Toast() {
  const { state, dispatch } = useStudio()
  useEffect(() => {
    if (!state.toast) return
    const t = setTimeout(() => dispatch({ type: 'TOAST', message: null }), 2600)
    return () => clearTimeout(t)
  }, [state.toast, dispatch])
  return (
    <AnimatePresence>
      {state.toast && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className={`fixed bottom-24 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-[#141118] px-4 py-2.5 text-[12.5px] font-medium text-white ${SHADOW}`}
        >
          {state.toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ */
/* Shell                                                                */
/* ------------------------------------------------------------------ */

function Shell() {
  const { state, dispatch } = useStudio()
  const [factor, setFactor] = useState<Factor>('phone')
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('generate')
  const [guidelines, setGuidelines] = useState(false)
  const [account, setAccount] = useState(false)
  const [settings, setSettings] = useState<SettingsTab | null>(null)
  const stage = stageFor(state.surfaceId)

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#eeedeb] text-ink">
      <Canvas factor={factor} />

      {/* Floating toolbar clusters. */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-40 flex items-start justify-between gap-3">
        <ProjectCluster />
        <ViewCluster factor={factor} onFactor={setFactor} />
        <PublishCluster onAccount={() => setAccount((v) => !v)} />
      </div>

      {/* Floating panels. */}
      <div className="pointer-events-none absolute bottom-24 left-4 top-[76px] z-30 flex items-start">
        <Navigator
          onGenerate={() => setInspectorTab('generate')}
          onDesign={() => setInspectorTab('design')}
        />
      </div>
      <div className="pointer-events-none absolute bottom-24 right-4 top-[76px] z-30 flex items-start justify-end">
        <InspectorPanel stage={stage} tab={inspectorTab} onTab={setInspectorTab} />
      </div>

      <Composer />

      <Onboarding />
      <Toast />
      <AnimatePresence>
        {account && (
          <AccountMenu
            onClose={() => setAccount(false)}
            onOpenSettings={(tab) => setSettings(tab)}
            onGuidelines={() => setGuidelines(true)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {settings && (
          <SettingsModal tab={settings} onTab={setSettings} onClose={() => setSettings(null)} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {guidelines && (
          <Guidelines
            onClose={() => setGuidelines(false)}
            onShowLayers={() => dispatch({ type: 'SET_LAYERS', on: true })}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export function StudioApp() {
  return (
    <StudioProvider>
      <Shell />
    </StudioProvider>
  )
}
