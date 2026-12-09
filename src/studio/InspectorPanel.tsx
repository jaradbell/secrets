/**
 * The inspector — the right panel of the canvas studio. Two tabs:
 * Generate proposes whole compositions of the selected screen (the
 * primary way to work); Design is the hand-tuning mode. Both edit the
 * same generated spec the agent does.
 */
import { AnimatePresence, motion } from 'framer-motion'
import { type Stage } from './Canvas'
import { CardEditor } from './CardEditor'
import { GUEST_LENSES } from './generate'
import { useStudio } from './store'
import { CardCompositions, PageCompositions, Spark } from './Variations'
import type { GuestLens } from './types'

export type InspectorTab = 'generate' | 'design'

function Switch({
  label,
  on,
  onChange,
}: {
  label: string
  on: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={on}
      onClick={(e) => {
        e.stopPropagation()
        onChange(!on)
      }}
      className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors ${
        on ? 'bg-[#0d0d0d]' : 'bg-black/[0.12]'
      }`}
    >
      <span
        className={`absolute left-0 top-[2px] size-[18px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-transform ${
          on ? 'translate-x-[18px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  )
}

function Seg<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (next: T) => void
}) {
  return (
    <div className="flex items-center gap-0.5 self-start rounded-full border border-black/[0.07] bg-[#f6f6f4] p-[3px]">
      {options.map(([id, label]) => (
        <button
          key={String(id)}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
            value === id ? 'bg-[#0d0d0d] text-white' : 'text-ink-tertiary hover:text-ink'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/** Design knobs for the stay page — sections live in the navigator. */
function PageDesign() {
  const { state, dispatch } = useStudio()
  const spec = state.staySpec
  const set = (patch: Partial<typeof spec>) => dispatch({ type: 'SET_SPEC', patch })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] text-ink">Hero</span>
          <Seg
            value={spec.hero}
            options={[
              ['standard', 'Standard'],
              ['tall', 'Tall'],
            ] as const}
            onChange={(hero) => set({ hero })}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] text-ink">Brand</span>
          <Seg
            value={spec.brand}
            options={[
              [0, 'Quiet'],
              [1, 'Standard'],
              [2, 'Bold'],
            ] as const}
            onChange={(brand) => set({ brand })}
          />
        </div>
      </div>

      <div className="h-px bg-black/[0.05]" />

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="flex flex-col">
            <span className="text-[13px] font-medium text-ink">AI adapts per guest</span>
            <span className="text-[10.5px] text-ink-tertiary">
              Composes the page for who&rsquo;s asking
            </span>
          </span>
          <Switch
            label="AI adapts per guest"
            on={spec.aiReorder}
            onChange={(aiReorder) => set({ aiReorder })}
          />
        </div>
        <AnimatePresence initial={false}>
          {spec.aiReorder && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-1.5 rounded-[12px] bg-[#f6f6f4] p-2.5">
                <span className="text-[10px] font-medium text-ink-tertiary">Previewing as</span>
                <div className="flex gap-1">
                  {(Object.keys(GUEST_LENSES) as GuestLens[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={spec.guest === id}
                      onClick={() => set({ guest: id })}
                      className={`flex-1 rounded-full px-1 py-1.5 text-[10px] font-medium transition-colors ${
                        spec.guest === id
                          ? 'bg-[#141118] text-white'
                          : 'bg-white text-ink-tertiary hover:text-ink'
                      }`}
                    >
                      {GUEST_LENSES[id].label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="text-[13px] font-medium text-ink">Ask Airbnb</span>
          <span className="text-[10.5px] text-ink-tertiary">Your assistant on the page</span>
        </span>
        <Switch
          label="Ask Airbnb"
          on={spec.assistant}
          onChange={(assistant) => set({ assistant })}
        />
      </div>
    </div>
  )
}

/** The OS owns this moment — nothing to design. */
function OsFixed({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex flex-col items-start gap-1 rounded-[14px] bg-[#f6f6f4] p-4">
      <p className="text-[13px] font-semibold text-ink">{title}</p>
      <p className="text-[11.5px] leading-[1.6] text-ink-tertiary">{note}</p>
    </div>
  )
}

const TITLES: Record<Stage, { name: string; sub: string }> = {
  results: { name: 'Listing card', sub: 'From the Stay schema' },
  detail: { name: 'Stay page', sub: 'From airbnb.com' },
  payment: { name: 'Payment', sub: 'Run by the OS' },
  confirmation: { name: 'Confirmation', sub: 'Yours, in the OS frame' },
  trip: { name: 'Trip keepsake', sub: 'Kept by the OS' },
}

export function InspectorPanel({
  stage,
  tab,
  onTab,
}: {
  stage: Stage
  tab: InspectorTab
  onTab: (t: InspectorTab) => void
}) {
  const editable = stage === 'results' || stage === 'detail'

  return (
    <div className="pointer-events-auto flex max-h-full w-[300px] flex-col rounded-[18px] border border-black/[0.06] bg-white shadow-[0_20px_50px_-24px_rgba(20,16,24,0.4)]">
      <div className="flex items-start justify-between gap-2 px-4 pb-2 pt-3.5">
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold text-ink">
            {TITLES[stage].name}
          </span>
          <span className="block truncate text-[10px] text-ink-tertiary">{TITLES[stage].sub}</span>
        </span>
        {editable && (
          <div className="flex shrink-0 gap-0.5 rounded-full border border-black/[0.07] bg-[#f6f6f4] p-[3px]">
            {([
              ['generate', 'Generate'],
              ['design', 'Design'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => onTab(id)}
                className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-medium transition-colors ${
                  tab === id ? 'bg-[#0d0d0d] text-white' : 'text-ink-tertiary hover:text-ink'
                }`}
              >
                {id === 'generate' && <Spark className="size-[9px]" />}
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-1"
        style={{ scrollbarWidth: 'none' }}
      >
        {!editable && (
          <OsFixed
            title={
              stage === 'payment'
                ? 'Apple Pay, handled by the OS'
                : stage === 'confirmation'
                  ? 'Your brand inside the OS frame'
                  : 'The booking lives on in the thread'
            }
            note={
              stage === 'payment'
                ? 'Payment is never yours to build. Your name and total ride the sheet; Face ID confirms.'
                : stage === 'confirmation'
                  ? 'The glow, logo, and celebration are yours. The facts, the receipt rows, and Done are the OS.'
                  : 'The keepsake is your card composition, carried by the OS into the guest\u2019s trip.'
            }
          />
        )}

        {editable && tab === 'generate' && (
          <div className="flex flex-col gap-3">
            {stage === 'results' ? <CardCompositions /> : <PageCompositions />}
          </div>
        )}

        {editable && tab === 'design' && (
          <div className="pt-1">{stage === 'results' ? <CardEditor /> : <PageDesign />}</div>
        )}
      </div>
    </div>
  )
}
