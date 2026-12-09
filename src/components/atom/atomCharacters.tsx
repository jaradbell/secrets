/**
 * atomCharacters — the character registry and the cross-prototype
 * switcher for Project 11.
 *
 * Two siblings share one motion system (the rig) and one renderer
 * (the canvas); a spec swaps proportions, palette, finish, and motion
 * personality. The point of Ion is positioning: the pastel-blob-with-
 * eyes territory is crowded (ChatGPT's Dots, Meta's character work),
 * but Atom's signature was never the pastel — it's the MOLECULE: the
 * logo is the character, and feeling travels through the bond (merge /
 * separate / orbit), not the face. Ion pushes that to the brand's own
 * pole: an ink-glass body (the mark's ink, embodied), ivory eyes in
 * inverted contrast, and saturated bond colors — unmistakable in a
 * lineup of soft white blobs.
 *
 * Selection is harness-level state (like the prototype switcher): a
 * tiny external store + localStorage, so every 11* prototype follows
 * the dropdown, and switching MORPHS the live character through the
 * rig's springs rather than remounting anything.
 */
import { useEffect, useMemo, useSyncExternalStore } from 'react'
import {
  ATOM_CHARACTER,
  AtomRig,
  type AtomCharacterSpec,
  type AtomStateName,
} from './atomRig'
import { AtomCanvas } from './AtomCanvas'
import { AtomFieldCanvas } from './AtomFieldCanvas'
import { AtomVeilCanvas } from './AtomVeilCanvas'
import { AtomCloakCanvas } from './AtomCloakCanvas'

/** The ink sibling: glassy graphite, inverted face, livelier bond.
    (Kept for reference — same topology as Atom, restyled.) */
export const ION_CHARACTER: AtomCharacterSpec = {
  id: 'ion',
  label: 'Ion',
  render: 'goo',
  bodyR: 69,
  satRA: 26,
  satRB: 26,
  homeDistA: 1.08,
  homeDistB: 1.08,
  colors: {
    body: [0.15, 0.155, 0.18],
    satA: [0.98, 0.42, 0.33], // coral
    satB: [0.33, 0.42, 0.98], // ultramarine
    eye: [0.95, 0.93, 0.88], // ivory — the inverted face
  },
  eyes: { width: 1, height: 1, sep: 1, y: 0 },
  fuzz: 0.35,
  gloss: 0.5,
  glossPow: 64,
  orbitMul: 1.4,
  bounceMul: 1.3,
  bodyScale: [1, 1, 1],
  idleStyle: 'float',
  orbiters: null,
}

/**
 * Nova — a different TOPOLOGY, not a restyle: no big satellites at
 * all. A pale nucleus wears five tiny electrons on a tilted orbital
 * ring (alternating amber / aqua), with round, wide-set eyes. States
 * speak through the ring — it hugs close to listen, speeds up to
 * think and work, bursts wide on success. Reads as a constellation,
 * the atom diagram come alive.
 */
export const NOVA_CHARACTER: AtomCharacterSpec = {
  id: 'nova',
  label: 'Nova',
  render: 'goo',
  bodyR: 64,
  satRA: 0,
  satRB: 0,
  homeDistA: 1,
  homeDistB: 1,
  colors: {
    body: [0.94, 0.945, 0.965],
    satA: [1.0, 0.7, 0.32], // amber electrons
    satB: [0.36, 0.78, 0.92], // aqua electrons
    eye: [0.08, 0.08, 0.1],
  },
  eyes: { width: 1.9, height: 0.52, sep: 1.15, y: 0 }, // round, wide-set
  fuzz: 0.75,
  gloss: 0.16,
  glossPow: 40,
  orbitMul: 1.15,
  bounceMul: 1.1,
  bodyScale: [1, 1, 1],
  idleStyle: 'float',
  orbiters: { count: 5, dist: 1.5, r: 12, speed: 0.32, tilt: 0.55 },
}

/**
 * Quark — a different BODY and a different ACT. Radically asymmetric
 * (one huge rose mass merged deep into the squat sandy body, one tiny
 * cocoa crumb trailing behind) and it doesn't float: it HOPS. Crouch,
 * leap with a stretch, land in a deep squash with a squint — the crumb
 * whipping behind on the springs. Heavy, earnest, a little comic.
 */
export const QUARK_CHARACTER: AtomCharacterSpec = {
  id: 'quark',
  label: 'Quark',
  render: 'goo',
  bodyR: 62,
  satRA: 46,
  satRB: 10,
  homeDistA: 0.62, // deep merge — the peanut
  homeDistB: 1.6, // the far crumb
  colors: {
    body: [0.96, 0.9, 0.78],
    satA: [0.93, 0.6, 0.62], // dusty rose
    satB: [0.42, 0.33, 0.3], // cocoa
    eye: [0.15, 0.11, 0.1],
  },
  eyes: { width: 0.8, height: 0.72, sep: 0.78, y: -0.03 }, // small, low
  fuzz: 1.15,
  gloss: 0.07,
  glossPow: 22,
  orbitMul: 0.65,
  bounceMul: 1.25, // heavy ≠ stiff — the landings jiggle
  bodyScale: [1.14, 0.86, 1.06], // squat bean
  idleStyle: 'hop',
  orbiters: null,
}

/**
 * Drip — personality through SHAPE-SHIFTING. An upright droplet with
 * big tall eyes and two clinging dewdrops, wet-glossy. Its idle is an
 * act: it hovers sweetly, then slumps into a wide puddle (eyes sliding
 * shut), holds the puddle a beat, and springs back up with a wobble
 * and a blink-awake. Liquid as a mood, not a material.
 */
export const DRIP_CHARACTER: AtomCharacterSpec = {
  id: 'drip',
  label: 'Drip',
  render: 'goo',
  bodyR: 66,
  satRA: 14,
  satRB: 11,
  homeDistA: 1.02,
  homeDistB: 1.12,
  colors: {
    body: [0.86, 0.83, 0.96], // pale lilac
    satA: [0.6, 0.52, 0.92], // violet dewdrop
    satB: [0.55, 0.75, 0.95], // sky dewdrop
    eye: [0.12, 0.09, 0.15],
  },
  eyes: { width: 1.05, height: 1.3, sep: 0.92, y: 0.015 }, // big, tall
  fuzz: 0.85,
  gloss: 0.3,
  glossPow: 52, // wet
  orbitMul: 0.9,
  bounceMul: 1.35,
  bodyScale: [0.94, 1.14, 0.94], // upright drop
  idleStyle: 'melt',
  orbiters: null,
}

/**
 * Flux — a different DIRECTION, not a different sibling. No face, no
 * plush goo: the same molecular-bond brain rendered as a living
 * particle field. Three clouds of fine grain; the bond is literal —
 * grains stream between the masses while they cohere and the streams
 * dry up when they separate. Feeling reads through structure, density
 * and tempo: the entity, where the others are the mascot. Ink-fine
 * pointillism on the light field, luminous dust in the dark room.
 */
export const FLUX_CHARACTER: AtomCharacterSpec = {
  id: 'flux',
  label: 'Flux (field)',
  render: 'field',
  bodyR: 76,
  satRA: 26,
  satRB: 24,
  homeDistA: 1.22,
  homeDistB: 1.32,
  colors: {
    body: [0.16, 0.16, 0.19], // ink grain
    satA: [0.97, 0.45, 0.3], // coral grain
    satB: [0.36, 0.46, 0.97], // ultramarine grain
    eye: [0, 0, 0], // the entity has no face
  },
  eyes: { width: 1, height: 1, sep: 1, y: 0 },
  fuzz: 0,
  gloss: 0,
  glossPow: 30,
  orbitMul: 1.2,
  bounceMul: 1.1,
  bodyScale: [1, 1, 1],
  idleStyle: 'float',
  orbiters: null,
}

/**
 * Charm — the MAGICIAN, named for the quark flavor that is also a
 * spell. A different SILHOUETTE and a different ACT, not a restyle.
 * The body isn't a ball: a flame-crest warp (new shader trait) draws
 * its top into a tapering, slightly swept tip — a wisp, a spirit
 * flame. The aura reference is Mario's Lumas (that organic, lit-from-
 * within softness — maximum velvet fuzz carries it), but the magic is
 * OURS because the trick is the bond itself: in idle the gold mote is
 * drawn INTO the body through a goo neck — swallowed, sleight of
 * hand — a beat of empty air, then pressed out the other side with a
 * soft pop, a widen, and a pleased squint. No orbiter ring, no dot
 * scatter: one twilight body, one gold spark, one orchid watcher.
 * Deliberately androgynous — big dark wondering eyes, a weightless
 * levitation, nothing coded masculine or feminine: a presence the
 * user projects onto, not a persona that projects back.
 */
export const CHARM_CHARACTER: AtomCharacterSpec = {
  id: 'charm',
  label: 'Charm',
  render: 'goo',
  bodyR: 66,
  satRA: 13,
  satRB: 10,
  homeDistA: 1.3, // hovering just off the surface — within the goo's reach
  homeDistB: 1.42,
  colors: {
    body: [0.66, 0.69, 0.93], // twilight periwinkle — not Atom's ivory
    satA: [1.0, 0.84, 0.46], // the candle-gold spark (the trick mote)
    satB: [0.72, 0.55, 0.95], // the orchid watcher
    eye: [0.07, 0.07, 0.1],
  },
  eyes: { width: 1.5, height: 1.12, sep: 1.1, y: 0.02 }, // big soft ovals, wondering
  fuzz: 1.35, // the aura — velvet edge, glow on dark fields
  gloss: 0.1,
  glossPow: 26, // soft sheen, never wet
  orbitMul: 1.25, // quick-fingered when the states ask for motion
  bounceMul: 0.85, // weightless — arrivals settle like silk, not jelly
  bodyScale: [0.97, 1.06, 0.97],
  idleStyle: 'conjure',
  crest: 0.55, // the flame tip
  orbiters: null,
}

/**
 * Aether — a THIRD render philosophy, not a new blob: the APPARITION.
 * Its own renderer (AtomVeilCanvas) draws a SPIRIT OF LIGHT: a bright
 * core inside a wisp-edged aurora mass whose rim streams and curls
 * upward into a flame-licked crown — a volume of light, not a surface
 * and not goo, with two dark void eyes cut into the glow (a Luma's
 * face logic: dark presence inside luminance, no star anywhere). The
 * magician is the material — a being conjured out of light, tending
 * two motes on wavering light-tendrils — and the bond stays the
 * brand's brain: the tethers thin and dry up when the masses
 * separate, flare on success. A presence of light has no gender to
 * read: the user projects, it never projects back.
 */
export const AETHER_CHARACTER: AtomCharacterSpec = {
  id: 'aether',
  label: 'Aether (veil)',
  render: 'veil',
  bodyR: 62,
  satRA: 13,
  satRB: 11,
  homeDistA: 1.5, // motes held well aloft on their tendrils
  homeDistB: 1.65,
  colors: {
    body: [1.0, 0.93, 0.76], // the heart — warm starlight
    satA: [1.0, 0.8, 0.45], // aurora gold
    satB: [0.63, 0.52, 0.98], // twilight violet
    eye: [0.03, 0.03, 0.05], // dark voids cut into the glow
  },
  eyes: { width: 1.7, height: 1.8, sep: 1.2, y: 0.03 }, // Luma-scale presence
  fuzz: 1, // unused by the veil — the aura is the material
  gloss: 0,
  glossPow: 30,
  orbitMul: 0.85, // unhurried — silk, not sparks
  bounceMul: 0.9,
  bodyScale: [1, 1, 1],
  idleStyle: 'float',
  orbiters: null,
}

/**
 * Presto — the CHARACTER STUDY: designed from the reference boards
 * (the soft glowing gumdrop creatures, the Luma's lit-from-within
 * charm) and the magician brief directly, with the molecule left out
 * entirely. Its renderer (AtomCloakCanvas) is a purpose-built SDF
 * creature: a small hooded spirit whose body IS the cloak — a plump
 * head flowing into a velvet skirt with a living, waving hem, a soft
 * hood-tip flopped to one side, two stub arms, and a pale moonlit
 * face glowing inside the dark hood with big dark glossy eyes. The
 * magician is in the ACTS, not a costume: an idle flourish-and-bow
 * every so often, a bow after every success, an attentive lean while
 * listening, a livelier hem while it speaks. The material follows the
 * boards: aubergine velvet with a sparkling fuzzy pile, a cold
 * bioluminescent glow spilling from under the hem, and a face made of
 * LIGHT — glowing marks on the velvet, not paint. A hooded spirit
 * reads as no one's gender — the user projects, it never projects
 * back.
 *
 * Spec color mapping for the cloak renderer: body = the velvet,
 * satA = the hem's underglow, satB = the aurora rim/sparkle accent,
 * eye = the glowing face marks.
 */
export const PRESTO_CHARACTER: AtomCharacterSpec = {
  id: 'presto',
  label: 'Presto',
  render: 'cloak',
  bodyR: 60,
  satRA: 0, // no molecule — the cloak renderer has no satellites
  satRB: 0,
  homeDistA: 1,
  homeDistB: 1,
  colors: {
    body: [0.1, 0.1, 0.115], // charcoal velvet — the monochrome spirit
    satA: [0.94, 0.95, 0.98], // moonlight underglow
    satB: [0.82, 0.83, 0.88], // silver rim / sparkle
    eye: [1.0, 1.0, 0.98], // the glowing face marks
  },
  eyes: { width: 1.15, height: 1.1, sep: 0.95, y: 0.02 }, // lights in the cowl
  fuzz: 1.4, // deep pile
  gloss: 0.14,
  glossPow: 40,
  orbitMul: 1,
  bounceMul: 1,
  bodyScale: [1, 1, 1],
  idleStyle: 'float',
  orbiters: null,
}

export const ATOM_CHARACTERS: AtomCharacterSpec[] = [
  ATOM_CHARACTER,
  FLUX_CHARACTER,
  AETHER_CHARACTER,
  PRESTO_CHARACTER,
  DRIP_CHARACTER,
  QUARK_CHARACTER,
  CHARM_CHARACTER,
  NOVA_CHARACTER,
  ION_CHARACTER,
]

/**
 * The renderer switch — hosts draw the character through this instead
 * of a fixed canvas, so a character can bring its own render
 * philosophy (goo mascot vs particle field) to every prototype.
 */
export function AtomView(props: {
  rig: AtomRig
  dark?: boolean
  luminous?: boolean
  interactive?: boolean
  zoom?: number
  className?: string
  style?: React.CSSProperties
}) {
  const id = useAtomCharacterId()
  const spec = ATOM_CHARACTERS.find((c) => c.id === id) ?? ATOM_CHARACTER
  return spec.render === 'field' ? (
    <AtomFieldCanvas {...props} />
  ) : spec.render === 'veil' ? (
    <AtomVeilCanvas {...props} />
  ) : spec.render === 'cloak' ? (
    <AtomCloakCanvas {...props} />
  ) : (
    <AtomCanvas {...props} />
  )
}

// ── Harness-level selection store. ──

const STORAGE_KEY = 'atom-character'

let currentId: string =
  (typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY)) || 'atom'
if (!ATOM_CHARACTERS.some((c) => c.id === currentId)) currentId = 'atom'

const listeners = new Set<() => void>()

export function getAtomCharacter(): AtomCharacterSpec {
  return ATOM_CHARACTERS.find((c) => c.id === currentId) ?? ATOM_CHARACTER
}

export function setAtomCharacterId(id: string) {
  if (id === currentId) return
  currentId = id
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    /* private mode — selection just won't persist */
  }
  listeners.forEach((fn) => fn())
}

export function useAtomCharacterId(): string {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => currentId,
  )
}

/**
 * A rig that follows the harness-level character selection: built once
 * with the current spec, then morphed live (through the springs) when
 * the dropdown changes. `setup` runs once on the fresh rig, before the
 * first frame — e.g. to start it paused.
 */
export function useAtomRig(
  initial: AtomStateName,
  setup?: (rig: AtomRig) => void,
): AtomRig {
  const charId = useAtomCharacterId()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rig = useMemo(() => {
    const r = new AtomRig(initial, getAtomCharacter())
    setup?.(r)
    return r
  }, [])
  useEffect(() => {
    rig.setCharacter(ATOM_CHARACTERS.find((c) => c.id === charId) ?? ATOM_CHARACTER)
  }, [charId, rig])
  return rig
}

/**
 * The switcher — harness chrome beside the frame (top-left), shown for
 * every Project 11 prototype. Changing it morphs the character live in
 * whatever prototype is on stage.
 */
export function AtomCharacterPicker() {
  const id = useAtomCharacterId()
  return (
    <div className="fixed right-10 top-10 z-20 hidden lg:block">
      <label className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium tracking-[0.08em] uppercase text-ink-tertiary">
          Character
        </span>
        <select
          value={id}
          onChange={(e) => setAtomCharacterId(e.target.value)}
          className="w-[160px] cursor-pointer appearance-none rounded-xl border border-black/10 bg-white/90 px-3.5 py-2 text-[13px] font-medium text-[#1c1c1e] shadow-[0_12px_40px_-20px_rgba(0,0,0,0.35)] outline-none backdrop-blur transition-colors hover:border-black/25"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='6'><path d='M1 1l3 3 3-3' fill='none' stroke='%231c1c1e' stroke-width='1.4'/></svg>\")",
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 12px center',
          }}
        >
          {ATOM_CHARACTERS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
