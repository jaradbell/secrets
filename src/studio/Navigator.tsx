/**
 * The navigator — the left panel of the canvas studio. Screens is the
 * guest journey as a layer tree: moments, and inside your stay page,
 * the generated sections as layers (eye to show, drag to reorder,
 * sparkle to generate). Sources is what everything binds to.
 */
import { useState } from 'react'
import { motion, Reorder, useDragControls } from 'framer-motion'
import { stageFor } from './Canvas'
import { JOURNEY } from './data'
import { MARK_COLORS } from './surfaces'
import { CONNECTED_SOURCES, SECTION_LIBRARY, sectionDef, STAY_SCHEMA } from './sources'
import { cardLineReading, useStudio, type CardLine, type ListingCard } from './store'
import { Spark } from './Variations'
import type { StaySection } from './types'

const OWNER_DOT: Record<string, string> = {
  you: '#e8505b',
  os: '#8e8e93',
  shared: '#6366f1',
}

export function EyeButton({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Show ${label}`}
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className={`flex size-6 shrink-0 items-center justify-center rounded-[7px] transition-colors hover:bg-black/[0.05] ${
        on ? 'text-ink-secondary' : 'text-black/20'
      }`}
    >
      {on ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 4.5 20 19.5M9.5 6.1A9.4 9.4 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.6 16.6 0 0 1-3 3.7M6 7.6A16.4 16.4 0 0 0 2.5 12S6 18.5 12 18.5c1 0 2-.2 2.8-.5" />
        </svg>
      )}
    </button>
  )
}

/** One generated section — a layer under "Your stay page". */
function SectionLayer({
  section,
  onToggle,
}: {
  section: StaySection
  onToggle: () => void
}) {
  const controls = useDragControls()
  const def = sectionDef(section.id)
  if (!def) return null
  return (
    <Reorder.Item
      value={section}
      dragListener={false}
      dragControls={controls}
      className="rounded-[8px] bg-white"
    >
      <div className="group flex h-[30px] items-center gap-1.5 rounded-[8px] pl-1 pr-0.5 transition-colors hover:bg-black/[0.03]">
        <span
          onPointerDown={(e) => {
            e.preventDefault()
            controls.start(e)
          }}
          aria-label={`Reorder ${def.name}`}
          className="shrink-0 cursor-grab touch-none text-black/0 transition-colors group-hover:text-black/25 active:cursor-grabbing"
        >
          <svg width="8" height="12" viewBox="0 0 10 14" fill="none" aria-hidden="true">
            <circle cx="3" cy="3" r="1.2" fill="currentColor" />
            <circle cx="7" cy="3" r="1.2" fill="currentColor" />
            <circle cx="3" cy="7" r="1.2" fill="currentColor" />
            <circle cx="7" cy="7" r="1.2" fill="currentColor" />
            <circle cx="3" cy="11" r="1.2" fill="currentColor" />
            <circle cx="7" cy="11" r="1.2" fill="currentColor" />
          </svg>
        </span>
        <span
          aria-hidden="true"
          className="size-[6px] shrink-0 rounded-full"
          style={{ background: MARK_COLORS[def.mark] }}
        />
        <span
          className={`min-w-0 flex-1 truncate text-[12px] ${
            section.on ? 'text-ink' : 'text-ink-tertiary line-through decoration-black/20'
          }`}
        >
          {def.name}
        </span>
        <EyeButton on={section.on} label={def.name} onToggle={onToggle} />
      </div>
    </Reorder.Item>
  )
}

/** One card line — a layer under "Results". Click selects it; its
    properties open in the inspector's Design tab. */
function CardLineLayer({
  line,
  card,
  selected,
  onSelect,
  onToggle,
}: {
  line: CardLine
  card: ListingCard
  selected: boolean
  onSelect: () => void
  onToggle: () => void
}) {
  const controls = useDragControls()
  const reading = cardLineReading(line, card)
  return (
    <Reorder.Item
      value={line}
      dragListener={false}
      dragControls={controls}
      className="rounded-[8px] bg-white"
    >
      <div
        className={`group flex h-[30px] items-center gap-1.5 rounded-[8px] pl-1 pr-0.5 transition-colors ${
          selected ? 'bg-black/[0.05]' : 'hover:bg-black/[0.03]'
        }`}
      >
        <span
          onPointerDown={(e) => {
            e.preventDefault()
            controls.start(e)
          }}
          aria-label={`Reorder ${reading}`}
          className="shrink-0 cursor-grab touch-none text-black/0 transition-colors group-hover:text-black/25 active:cursor-grabbing"
        >
          <svg width="8" height="12" viewBox="0 0 10 14" fill="none" aria-hidden="true">
            <circle cx="3" cy="3" r="1.2" fill="currentColor" />
            <circle cx="7" cy="3" r="1.2" fill="currentColor" />
            <circle cx="3" cy="7" r="1.2" fill="currentColor" />
            <circle cx="7" cy="7" r="1.2" fill="currentColor" />
            <circle cx="3" cy="11" r="1.2" fill="currentColor" />
            <circle cx="7" cy="11" r="1.2" fill="currentColor" />
          </svg>
        </span>
        <span
          aria-hidden="true"
          className="size-[6px] shrink-0 rounded-full"
          style={{ background: MARK_COLORS.provider }}
        />
        <button
          type="button"
          onClick={onSelect}
          className={`min-w-0 flex-1 truncate text-left text-[12px] ${
            line.size === 'lead' ? 'font-medium' : ''
          } ${line.on ? 'text-ink' : 'text-ink-tertiary line-through decoration-black/20'}`}
        >
          {reading}
        </button>
        <EyeButton on={line.on} label={reading} onToggle={onToggle} />
      </div>
    </Reorder.Item>
  )
}

function ScreensTab({ onGenerate, onDesign }: { onGenerate: () => void; onDesign: () => void }) {
  const { state, dispatch } = useStudio()
  const stage = stageFor(state.surfaceId)
  const spec = state.staySpec
  const card = state.listingCard

  const go = (id: string) => {
    if (id === 'user-intent' || id === 'shared-results') dispatch({ type: 'RUN' })
    else dispatch({ type: 'OPEN_SURFACE', id })
  }

  const activeId =
    JOURNEY.find((s) => stageFor(s.id) === stage && s.id !== 'user-intent')?.id ?? 'shared-results'

  const placedIds = new Set(spec.sections.map((s) => s.id))
  const library = SECTION_LIBRARY.filter((d) => !placedIds.has(d.id))

  return (
    <div className="flex flex-col gap-0.5">
      {JOURNEY.map((step) => {
        const active = step.id === activeId
        const generable = step.id === 'shared-results' || step.id === 'stay-detail'
        return (
          <div key={step.id}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => go(step.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') go(step.id)
              }}
              className={`group flex h-[32px] cursor-pointer items-center gap-2 rounded-[9px] px-2 transition-colors ${
                active ? 'bg-black/[0.05]' : 'hover:bg-black/[0.03]'
              }`}
            >
              <span
                aria-hidden="true"
                className="size-[6px] shrink-0 rounded-full"
                style={{ background: OWNER_DOT[step.owner] }}
              />
              <span
                className={`min-w-0 flex-1 truncate text-[12.5px] ${
                  active ? 'font-semibold text-ink' : 'text-ink-secondary'
                }`}
              >
                {step.title}
              </span>
              {generable && (
                <button
                  type="button"
                  aria-label={`Generate ${step.title} variations`}
                  onClick={(e) => {
                    e.stopPropagation()
                    go(step.id)
                    onGenerate()
                  }}
                  className={`flex size-6 shrink-0 items-center justify-center rounded-[7px] text-ink-tertiary transition-all hover:bg-black/[0.06] hover:text-ink ${
                    active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <Spark className="size-[11px]" />
                </button>
              )}
            </div>

            {/* Results opens into the card's lines — same layers the
                Design tab edits, placed from here. */}
            {step.id === 'shared-results' && (
              <motion.div
                initial={false}
                animate={{ height: active ? 'auto' : 0, opacity: active ? 1 : 0 }}
                transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="ml-[10px] border-l border-black/[0.07] py-1 pl-2">
                  <Reorder.Group
                    axis="y"
                    values={card.lines}
                    onReorder={(lines) => dispatch({ type: 'SET_CARD', patch: { lines } })}
                    className="flex flex-col"
                  >
                    {card.lines.map((line) => (
                      <CardLineLayer
                        key={line.key}
                        line={line}
                        card={card}
                        selected={state.selectedLine === line.key}
                        onSelect={() => {
                          const next = state.selectedLine === line.key ? null : line.key
                          dispatch({ type: 'SELECT_LINE', key: next })
                          if (next) onDesign()
                        }}
                        onToggle={() =>
                          dispatch({
                            type: 'SET_CARD',
                            patch: {
                              lines: card.lines.map((l) =>
                                l.key === line.key ? { ...l, on: !l.on } : l,
                              ),
                            },
                          })
                        }
                      />
                    ))}
                  </Reorder.Group>
                </div>
              </motion.div>
            )}

            {/* The stay page opens into its generated sections. */}
            {step.id === 'stay-detail' && (
              <motion.div
                initial={false}
                animate={{ height: active ? 'auto' : 0, opacity: active ? 1 : 0 }}
                transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="ml-[10px] border-l border-black/[0.07] py-1 pl-2">
                  <Reorder.Group
                    axis="y"
                    values={spec.sections}
                    onReorder={(sections) => dispatch({ type: 'SET_SPEC', patch: { sections } })}
                    className="flex flex-col"
                  >
                    {spec.sections.map((section) => (
                      <SectionLayer
                        key={section.id}
                        section={section}
                        onToggle={() =>
                          dispatch({
                            type: 'SET_SPEC',
                            patch: {
                              sections: spec.sections.map((s) =>
                                s.id === section.id ? { ...s, on: !s.on } : s,
                              ),
                            },
                          })
                        }
                      />
                    ))}
                  </Reorder.Group>
                  {library.map((def) => (
                    <button
                      key={def.id}
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'SET_SPEC',
                          patch: { sections: [...spec.sections, { id: def.id, on: true }] },
                        })
                      }
                      className="group/add flex h-[28px] w-full items-center gap-1.5 rounded-[8px] pl-1 pr-2 text-left transition-colors hover:bg-black/[0.03]"
                    >
                      <span className="flex size-[16px] shrink-0 items-center justify-center rounded-full border border-dashed border-black/[0.2] text-ink-tertiary transition-colors group-hover/add:border-ink group-hover/add:text-ink">
                        <svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                          <path d="M5 1.5v7M1.5 5h7" />
                        </svg>
                      </span>
                      <span className="truncate text-[11.5px] text-ink-tertiary transition-colors group-hover/add:text-ink">
                        {def.name}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function SourcesTab() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        {CONNECTED_SOURCES.map((s) => (
          <div key={s.id} className="flex flex-col rounded-[9px] px-2 py-1.5 transition-colors hover:bg-black/[0.03]">
            <span className="truncate text-[12px] font-medium text-ink">{s.name}</span>
            <span className="truncate text-[10px] text-ink-tertiary">{s.count}</span>
          </div>
        ))}
      </div>

      <div className="h-px bg-black/[0.05]" />

      <div className="flex flex-col gap-0.5">
        <p className="px-2 pb-1 text-[10.5px] font-medium text-ink-tertiary">
          Stay schema · 14 fields
        </p>
        {STAY_SCHEMA.map((f) => (
          <div key={f.key} className="flex items-baseline gap-2 rounded-[7px] px-2 py-[3px]">
            <span className="w-[86px] shrink-0 truncate font-mono text-[10px] text-ink">{f.key}</span>
            <span className="truncate font-mono text-[9.5px] text-ink-tertiary">{f.type}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Navigator({
  onGenerate,
  onDesign,
}: {
  onGenerate: () => void
  onDesign: () => void
}) {
  const [tab, setTab] = useState<'screens' | 'sources'>('screens')
  return (
    <div className="pointer-events-auto flex max-h-full w-[230px] flex-col rounded-[18px] border border-black/[0.06] bg-white shadow-[0_20px_50px_-24px_rgba(20,16,24,0.4)]">
      <div className="flex gap-1 p-2 pb-1.5">
        {([
          ['screens', 'Screens'],
          ['sources', 'Sources'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`flex-1 rounded-[9px] py-1.5 text-[11.5px] font-medium transition-colors ${
              tab === id ? 'bg-black/[0.05] text-ink' : 'text-ink-tertiary hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2 pt-0.5" style={{ scrollbarWidth: 'none' }}>
        {tab === 'screens' ? <ScreensTab onGenerate={onGenerate} onDesign={onDesign} /> : <SourcesTab />}
      </div>
    </div>
  )
}
