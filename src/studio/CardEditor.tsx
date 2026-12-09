/**
 * The card's Design tab — an inspector, not a second layer list. The
 * navigator owns the card's structure (order and visibility, under
 * Results); this panel holds what the navigator doesn't: the card-level
 * knobs (photo, the platform's Save), and the properties of whichever
 * line is selected on the left — emphasis, wording, and how price or
 * rating print. Selecting a payload line also scopes the conversation.
 */
import { AnimatePresence, motion } from 'framer-motion'
import { PROVIDER_STAYS, stayFields } from '../components/transaction/staysData'
import { cardLineReading, useStudio, type CardLine, type ListingCard } from './store'

const LEAD = PROVIDER_STAYS.airbnb[0]
const FIELDS = stayFields(LEAD)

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

function Seg<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (next: T) => void
}) {
  return (
    <div className="flex items-center gap-0.5 self-start rounded-full border border-black/[0.07] bg-white p-[3px]">
      {options.map(([id, label]) => (
        <button
          key={id}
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

/** Properties of the line selected in the navigator. */
function LineProperties({
  line,
  card,
  onPatch,
  onCard,
  onClose,
}: {
  line: CardLine
  card: ListingCard
  onPatch: (next: Partial<CardLine>) => void
  onCard: (patch: Partial<ListingCard>) => void
  onClose: () => void
}) {
  const field = FIELDS.find((d) => d.key === line.key)
  const reading = cardLineReading(line, card)

  return (
    <div className="flex flex-col gap-3 rounded-[14px] bg-[#f6f6f4] p-3">
      <div className="flex items-start justify-between gap-2">
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-medium text-ink">{reading}</span>
          <span className="block text-[10.5px] text-ink-tertiary">
            {field
              ? `${field.key} · from airbnb.com`
              : line.key === 'title'
                ? 'title · from airbnb.com'
                : line.key === 'price'
                  ? 'Each listing sends its own total and nights'
                  : 'Each listing sends its own rating and reviews'}
          </span>
        </span>
        <button
          type="button"
          aria-label="Close element properties"
          onClick={onClose}
          className="flex size-6 shrink-0 items-center justify-center rounded-[7px] text-ink-tertiary transition-colors hover:bg-black/[0.05] hover:text-ink"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
          </svg>
        </button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] text-ink-secondary">Emphasis</span>
        <Seg
          value={line.size}
          options={[
            ['lead', 'Lead'],
            ['detail', 'Detail'],
          ] as const}
          onChange={(size) => onPatch({ size })}
        />
      </div>

      {line.key === 'title' && (
        <input
          aria-label="How the title reads"
          value={card.title}
          placeholder={LEAD.title}
          onChange={(e) => onCard({ title: e.target.value === LEAD.title ? '' : e.target.value })}
          className="w-full rounded-[10px] border border-black/[0.08] bg-white px-2.5 py-1.5 text-[12.5px] text-ink outline-none focus:border-black/25"
        />
      )}

      {line.key === 'price' && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] text-ink-secondary">Reads as</span>
          <Seg
            value={card.priceMode}
            options={[
              ['total', 'Trip total'],
              ['nightly', 'Per night'],
            ] as const}
            onChange={(priceMode) => onCard({ priceMode })}
          />
        </div>
      )}

      {line.key === 'rating' && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] text-ink-secondary">Reads as</span>
          <Seg
            value={card.ratingStyle}
            options={[
              ['stars', 'Stars'],
              ['number', 'Number'],
            ] as const}
            onChange={(ratingStyle) => onCard({ ratingStyle })}
          />
        </div>
      )}

      {field && (
        <input
          aria-label={`How ${field.key} reads`}
          value={line.label ?? ''}
          placeholder={field.value}
          onChange={(e) => onPatch({ label: e.target.value || undefined })}
          className="w-full rounded-[10px] border border-black/[0.08] bg-white px-2.5 py-1.5 text-[12.5px] text-ink outline-none focus:border-black/25"
        />
      )}
    </div>
  )
}

export function CardEditor() {
  const { state, dispatch } = useStudio()
  const card = state.listingCard
  const set = (patch: Partial<ListingCard>) => dispatch({ type: 'SET_CARD', patch })
  const selected = card.lines.find((l) => l.key === state.selectedLine) ?? null

  return (
    <div className="flex w-full flex-col gap-5">
      {/* The source — this panel is the payload. */}
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-semibold text-ink">From airbnb.com</span>
        <span className="text-[11px] text-ink-tertiary">{card.lines.length} elements</span>
      </div>

      {/* The photo — the one placement that isn't a line. */}
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-[13px] text-ink">
          <img src={LEAD.photo} alt="" draggable={false} className="size-6 rounded-[8px] object-cover" />
          Photo
        </span>
        <div className="flex items-center gap-0.5 self-start rounded-full border border-black/[0.07] bg-[#f6f6f4] p-[3px]">
          {([
            ['none', 'Off'],
            ['tile', 'Tile'],
            ['hero', 'Hero'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={card.photoStyle === id}
              onClick={() => set({ photoStyle: id })}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                card.photoStyle === id ? 'bg-[#0d0d0d] text-white' : 'text-ink-tertiary hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-black/[0.05]" />

      {/* The selected line's properties — structure lives on the left. */}
      <AnimatePresence mode="wait" initial={false}>
        {selected ? (
          <motion.div
            key={selected.key}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            <LineProperties
              line={selected}
              card={card}
              onPatch={(next) =>
                set({
                  lines: card.lines.map((l) => (l.key === selected.key ? { ...l, ...next } : l)),
                })
              }
              onCard={set}
              onClose={() => dispatch({ type: 'SELECT_LINE', key: null })}
            />
          </motion.div>
        ) : (
          <motion.p
            key="hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="text-[11.5px] leading-[1.6] text-ink-tertiary"
          >
            The card&rsquo;s elements live under Results on the left — reorder and show them there,
            select one to set its emphasis and wording here.
          </motion.p>
        )}
      </AnimatePresence>

      <div className="h-px bg-black/[0.05]" />

      {/* The platform's affordance, riding on your card. */}
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="text-[13px] font-medium text-ink">Save</span>
          <span className="text-[10.5px] text-ink-tertiary">Platform control</span>
        </span>
        <Switch label="Save" on={card.heart} onChange={(heart) => set({ heart })} />
      </div>
    </div>
  )
}
