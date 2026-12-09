/**
 * Generation UI — the compositions the studio proposes. Page variants
 * render as tiny wireframes; card variants render for real with the
 * shipped StayCard. Regenerate deals a new set; applying one rewrites
 * the spec the agent edits.
 */
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROVIDER_STAYS } from '../components/transaction/staysData'
import { StayCard } from '../components/transaction/StayCard'
import {
  dealCardVariants,
  dealPageVariants,
  type CardVariant,
  type PageVariant,
} from './generate'
import { MARK_COLORS } from './surfaces'
import { sectionDef } from './sources'
import { faceFor, useStudio } from './store'

const LEAD = PROVIDER_STAYS.airbnb[0]

/** The sparkle — generation's mark throughout the studio. */
export function Spark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M8 1.5c.3 2.9 2.6 5.2 5.5 5.5-2.9.3-5.2 2.6-5.5 5.5C7.7 9.6 5.4 7.3 2.5 7 5.4 6.7 7.7 4.4 8 1.5Z" />
    </svg>
  )
}

/** Regenerate — deals a new set of compositions. */
export function RegenerateButton({ onClick, busy }: { onClick: () => void; busy: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="flex items-center gap-1.5 rounded-full border border-black/[0.08] px-3 py-1.5 text-[11px] font-medium text-ink-secondary transition-colors hover:border-black/[0.2] hover:text-ink disabled:opacity-40"
    >
      <motion.span
        animate={busy ? { rotate: 360 } : { rotate: 0 }}
        transition={busy ? { repeat: Infinity, duration: 0.9, ease: 'linear' } : { duration: 0.2 }}
        className="flex"
      >
        <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 1.5v3h-3" />
        </svg>
      </motion.span>
      Regenerate
    </button>
  )
}

/** A page composition as a tiny wireframe — hero, section bars, CTA. */
export function PageSchematic({ variant }: { variant: PageVariant }) {
  const sections = (variant.patch.sections ?? []).filter((s) => s.on).slice(0, 7)
  const tall = variant.patch.hero === 'tall'
  const brand = variant.patch.brand ?? 1
  return (
    <span className="flex h-[76px] w-[44px] shrink-0 flex-col gap-[3px] overflow-hidden rounded-[8px] border border-black/[0.08] bg-white p-[4px]">
      <span
        className="w-full shrink-0 rounded-[3px]"
        style={{ height: tall ? 22 : 14, background: tall ? '#d9d4ce' : '#e4e0db' }}
      />
      {sections.map((s) => {
        const def = sectionDef(s.id)
        return (
          <span
            key={s.id}
            className="h-[3.5px] w-full shrink-0 rounded-full"
            style={{ background: `${def ? MARK_COLORS[def.mark] : '#71717a'}55` }}
          />
        )
      })}
      <span
        className="mt-auto h-[6px] w-full shrink-0 rounded-full"
        style={{ background: brand === 0 ? '#141118' : '#FF385C' }}
      />
    </span>
  )
}

/** The deal cycle every variant list shares. */
function useDeal() {
  const [seed, setSeed] = useState(0)
  const [busy, setBusy] = useState(false)
  const [appliedId, setAppliedId] = useState<string | null>(null)
  const regenerate = () => {
    setBusy(true)
    setAppliedId(null)
    setTimeout(() => {
      setSeed((s) => s + 1)
      setBusy(false)
    }, 650)
  }
  return { seed, busy, appliedId, setAppliedId, regenerate }
}

function ApplyPill({ applied }: { applied: boolean }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-[3px] text-[9.5px] font-semibold transition-colors ${
        applied ? 'bg-[#141118] text-white' : 'bg-black/[0.05] text-ink-tertiary'
      }`}
    >
      {applied ? 'Applied' : 'Apply'}
    </span>
  )
}

function Skeletons({ heights, note }: { heights: number[]; note: string }) {
  return (
    <motion.div
      key="skeleton"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col gap-1.5"
    >
      {heights.map((h, i) => (
        <div
          key={i}
          className="animate-pulse rounded-[14px] bg-black/[0.045]"
          style={{ height: h, animationDelay: `${i * 120}ms` }}
        />
      ))}
      <p className="px-1 pt-0.5 text-[10.5px] text-ink-tertiary">{note}</p>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Page compositions — the loved block, verbatim                        */
/* ------------------------------------------------------------------ */

export function PageCompositions() {
  const { dispatch } = useStudio()
  const { seed, busy, appliedId, setAppliedId, regenerate } = useDeal()

  const apply = (v: PageVariant) => {
    setAppliedId(v.id)
    dispatch({ type: 'SET_SPEC', patch: v.patch })
    dispatch({ type: 'OPEN_SURFACE', id: 'stay-detail' })
    dispatch({ type: 'RECOMPOSE' })
    dispatch({ type: 'LOG_CHANGE', text: `Re-composed the stay page as \u201C${v.name}\u201D` })
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
          <Spark className="size-[10px]" />
          Compositions
        </span>
        <RegenerateButton onClick={regenerate} busy={busy} />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {busy ? (
          <Skeletons heights={[64, 64, 64]} note="Re-composing from 14 fields…" />
        ) : (
          <motion.div key={`deal-${seed}`} className="flex flex-col gap-1.5">
            {dealPageVariants(seed).map((v, i) => {
              const applied = appliedId === v.id
              return (
                <motion.button
                  key={v.id}
                  type="button"
                  onClick={() => apply(v)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                  className={`flex w-full items-center gap-3 rounded-[14px] border p-2.5 text-left transition-all ${
                    applied
                      ? 'border-ink shadow-[0_0_0_1px_#141118]'
                      : 'border-black/[0.07] hover:border-black/[0.2]'
                  }`}
                >
                  <PageSchematic variant={v} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-semibold leading-tight text-ink">
                      {v.name}
                    </span>
                    <span className="mt-0.5 block text-[10.5px] leading-[1.45] text-ink-tertiary">
                      {v.blurb}
                    </span>
                  </span>
                  <ApplyPill applied={applied} />
                </motion.button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Card compositions — real mini StayCards                              */
/* ------------------------------------------------------------------ */

export function CardCompositions() {
  const { dispatch } = useStudio()
  const { seed, busy, appliedId, setAppliedId, regenerate } = useDeal()

  const apply = (v: CardVariant) => {
    setAppliedId(v.id)
    dispatch({ type: 'SET_CARD', patch: v.card })
    dispatch({ type: 'OPEN_SURFACE', id: 'shared-results' })
    dispatch({ type: 'RECOMPOSE' })
    dispatch({ type: 'LOG_CHANGE', text: `Applied the \u201C${v.name}\u201D card composition` })
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
          <Spark className="size-[10px]" />
          Compositions
        </span>
        <RegenerateButton onClick={regenerate} busy={busy} />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {busy ? (
          <Skeletons heights={[104, 136, 92]} note="Re-composing from 14 fields…" />
        ) : (
          <motion.div key={`deal-${seed}`} className="flex flex-col gap-2">
            {dealCardVariants(seed).map((v, i) => {
              const applied = appliedId === v.id
              return (
                <motion.button
                  key={v.id}
                  type="button"
                  onClick={() => apply(v)}
                  initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ delay: i * 0.08, duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
                  className={`group flex w-full flex-col gap-2 rounded-[16px] border p-2.5 text-left transition-all ${
                    applied
                      ? 'border-ink bg-black/[0.02] shadow-[0_0_0_1px_#141118]'
                      : 'border-black/[0.07] hover:border-black/[0.2]'
                  }`}
                >
                  <div className="pointer-events-none mx-auto" style={{ zoom: 0.6, width: 351 }}>
                    <StayCard stay={LEAD} face={faceFor(v.card)} />
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-semibold leading-tight text-ink">
                        {v.name}
                      </span>
                      <span className="mt-0.5 block text-[10.5px] leading-[1.45] text-ink-tertiary">
                        {v.blurb}
                      </span>
                    </span>
                    <ApplyPill applied={applied} />
                  </div>
                </motion.button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

