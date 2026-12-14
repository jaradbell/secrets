/**
 * 9J's art pipeline. The suitcase and everything packed into it are
 * photographic, shot on pure black (public/suitcase). At runtime each
 * picture is:
 *
 *   1. matted — background = the dark pixels reachable from the picture's
 *      border (a flood fill, not a luminance key), so interior darks
 *      like the case's lining or a camera lens stay opaque;
 *   2. recolored (the case only) — the shell was shot in a reference red;
 *      red pixels are re-hued to the provider's color in HSV, keeping
 *      each pixel's own shading, while lining and hardware stay neutral.
 *
 * Everything is cached: the packing once, the case per shell color.
 */
import { useEffect, useMemo, useState } from 'react'

/**
 * The case is footage, not a still: a ribbed hard-shell carry-on
 * standing upright on its wheels, seen from just off its front, coming
 * unzipped and standing ajar — its back half swung a hand's width away
 * from its front, leaving a dark slot between them and nothing of the
 * inside on show. Twenty-five frames of that one take are laid out in a
 * sheet, first frame zipped shut, last frame ajar. Because every frame
 * is the same bag in the same shot, its shape and color hold all the
 * way through.
 *
 * All positions below are in the footage's px (one frame = BOX).
 */
const SHEET_SRC = '/suitcase/bag-frames.jpg'
const SHEET = { cols: 6, count: 25, w: 720, h: 656 }
/** What one frame covers, in the footage's px. */
const BOX = { w: 900, h: 820 }
/** Display px per footage px. */
export const CASE_SCALE = 0.365
/** The act's anchor: the shut bag's middle, wheels included. */
const CENTER = { x: 552, y: 409 }
/** Where the wheels meet the floor. */
const FLOOR_Y = 790
/** The slot between the two halves once the bag is ajar: its left and
    right edges (inside the zips), its mouth at the top, and its foot. */
const SLOT = { l: 270, r: 384, top: 50, bottom: 664 }

/** Resting geometry, display px. */
export const CASE = {
  w: BOX.w * CASE_SCALE,
  h: BOX.h * CASE_SCALE,
  /** The shut bag's center inside the box — the act's anchor. */
  cx: CENTER.x * CASE_SCALE,
  cy: CENTER.y * CASE_SCALE,
  /** The floor under the wheels. */
  floor: FLOOR_Y * CASE_SCALE,
  /** The slot the packing drops into. */
  slot: {
    l: SLOT.l * CASE_SCALE,
    r: SLOT.r * CASE_SCALE,
    top: SLOT.top * CASE_SCALE,
    bottom: SLOT.bottom * CASE_SCALE,
  },
} as const
/**
 * How far ajar the bag is in each frame, 0 (shut) … 1 (ajar), measured
 * off the footage. The take eases in on its own; this takes that out,
 * so the bag opens at whatever pace the animation asks for.
 */
export const FRAME_AT = [
  0, 0.003, 0.006, 0.012, 0.0319, 0.0531, 0.08, 0.1095, 0.1397, 0.1765, 0.2247, 0.2694, 0.3083,
  0.3527, 0.4009, 0.4507, 0.4996, 0.5491, 0.6042, 0.6621, 0.7236, 0.7874, 0.8556, 0.9263, 1,
] as const
/** One frame's backing store. */
export const FRAME_PX = { w: SHEET.w, h: SHEET.h } as const

export const PACK_ITEMS = [
  'clothes',
  'hat',
  'towel',
  'sneakers',
  'shorts',
  'sandals',
  'pouch',
  'headphones',
  'passport',
  'camera',
  'sunglasses',
  'sunscreen',
] as const
export type PackItem = (typeof PACK_ITEMS)[number]

export type SuitcaseArt = {
  /** The bag coming ajar: zipped shut first, ajar last. */
  frames: ImageBitmap[]
  items: Record<PackItem, string>
}

/** Backing-store px per display px for the finished pieces. */
const OUT = 2.5
/** Widest an item is ever shown, display px. */
const ITEM_MAX = 180
/** Background: anything darker than this that touches the border. */
const KEY = 26
/** The same for the bag's footage. Its backdrop is a truer black, and
    the slot between its halves is in deep shadow — a higher key eats
    into it. */
const FRAME_KEY = 10
/** Anything smaller than this left standing off the bag is a fleck of
    noise in the backdrop, px. */
const FLECK = 500

/** Stills whose enclosed darks are backdrop too (the gap between the
    sunglasses' folded arms), not part of the subject (a camera's lens). */
const SEE_THROUGH: ReadonlySet<PackItem> = new Set(['sunglasses'])

type Matte = { canvas: HTMLCanvasElement; box: [number, number, number, number] }

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function hexToHsv(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return rgbToHsv((n >> 16) & 255, (n >> 8) & 255, n & 255)
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  const d = mx - mn
  let h = 0
  if (d > 0) {
    if (mx === r) h = ((g - b) / d) % 6
    else if (mx === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h = (h * 60 + 360) % 360
  }
  return [h, mx === 0 ? 0 : d / mx, mx / 255]
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255]
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * Cut the subject off its black backdrop: flood the dark from the
 * border, pull the edge in a pixel (drops the JPEG's dark fringe) and
 * soften it. `tint` re-hues the reference red before the cut.
 */
function matte(
  src: CanvasImageSource,
  /** The part of `src` to cut out. */
  sx: number,
  sy: number,
  W: number,
  H: number,
  tint?: [number, number, number],
  seeThrough = false,
  key = KEY,
  /** Drop small islands left standing in the backdrop. */
  flecks = false,
): Matte {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d', { willReadFrequently: true })!
  g.drawImage(src, sx, sy, W, H, 0, 0, W, H)
  const data = g.getImageData(0, 0, W, H)
  const px = data.data
  const N = W * H

  // Each pixel is queued once, as it is marked.
  const bg = new Uint8Array(N)
  const queue = new Int32Array(N)
  let top = 0
  const seed = (p: number) => {
    const i = p * 4
    if (bg[p] || Math.max(px[i], px[i + 1], px[i + 2]) >= key) return
    bg[p] = 1
    queue[top++] = p
  }
  for (let x = 0; x < W; x++) {
    seed(x)
    seed((H - 1) * W + x)
  }
  for (let y = 0; y < H; y++) {
    seed(y * W)
    seed(y * W + W - 1)
  }
  while (top) {
    const p = queue[--top]
    const x = p % W
    if (x > 0) seed(p - 1)
    if (x < W - 1) seed(p + 1)
    if (p >= W) seed(p - W)
    if (p < N - W) seed(p + W)
  }
  if (flecks) {
    // Walk each island of subject; hand the small ones to the backdrop.
    const seen = new Uint8Array(N)
    for (let s = 0; s < N; s++) {
      if (bg[s] || seen[s]) continue
      let head = 0
      let tail = 0
      seen[s] = 1
      queue[tail++] = s
      while (head < tail) {
        const p = queue[head++]
        const x = p % W
        for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) {
          if (q < 0 || q >= N || bg[q] || seen[q]) continue
          seen[q] = 1
          queue[tail++] = q
        }
      }
      if (tail < FLECK) for (let i = 0; i < tail; i++) bg[queue[i]] = 1
    }
  }
  const stack: number[] = []
  if (seeThrough) {
    // Enclosed pockets of true black, big enough to be backdrop rather
    // than a dark fleck in the subject.
    const seen = new Uint8Array(N)
    const black = (p: number) => Math.max(px[p * 4], px[p * 4 + 1], px[p * 4 + 2]) < 9
    for (let s = 0; s < N; s++) {
      if (seen[s] || bg[s] || !black(s)) continue
      const pocket: number[] = []
      stack.push(s)
      seen[s] = 1
      while (stack.length) {
        const p = stack.pop()!
        pocket.push(p)
        const x = p % W
        for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) {
          if (q < 0 || q >= N || seen[q] || bg[q] || !black(q)) continue
          seen[q] = 1
          stack.push(q)
        }
      }
      if (pocket.length > 1800) for (const p of pocket) bg[p] = 1
    }
  }

  // Erode one pixel, then a 3×3 box blur on the alpha.
  const hard = new Uint8Array(N)
  let x0 = W
  let x1 = 0
  let y0 = H
  let y1 = 0
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const p = y * W + x
      if (bg[p] || bg[p - 1] || bg[p + 1] || bg[p - W] || bg[p + W]) continue
      hard[p] = 1
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const p = y * W + x
      const sum =
        hard[p - W - 1] + hard[p - W] + hard[p - W + 1] +
        hard[p - 1] + hard[p] + hard[p + 1] +
        hard[p + W - 1] + hard[p + W] + hard[p + W + 1]
      px[p * 4 + 3] = Math.round((sum / 9) * 255)
    }
  }
  for (let x = 0; x < W; x++) px[x * 4 + 3] = px[((H - 1) * W + x) * 4 + 3] = 0
  for (let y = 0; y < H; y++) px[y * W * 4 + 3] = px[(y * W + W - 1) * 4 + 3] = 0

  if (tint) {
    const [th, ts, tv] = tint
    // Yellows shade toward amber, not olive.
    const warm = th > 28 && th < 72 ? 16 : 0
    // Leave headroom above the body color so highlights still read.
    const body = Math.min(tv, 0.9)
    const gain = (1 - body) / (1 - REF_V)
    for (let p = 0; p < N; p++) {
      const i = p * 4
      if (px[i + 3] === 0) continue
      const [h, s, v] = rgbToHsv(px[i], px[i + 1], px[i + 2])
      const dh = Math.min(h, 360 - h)
      const m = (1 - smooth(26, 44, dh)) * smooth(0.16, 0.34, s) * smooth(0.04, 0.12, v)
      if (m <= 0) continue
      const lit = Math.min(1, v / REF_V)
      const nv = Math.min(1, lit * body + Math.max(0, v - REF_V) * gain)
      const ns = Math.min(1, (s / REF_S) * ts)
      const [r, gg, b] = hsvToRgb((th - warm * (1 - lit) + 360) % 360, ns, nv)
      px[i] += (r - px[i]) * m
      px[i + 1] += (gg - px[i + 1]) * m
      px[i + 2] += (b - px[i + 2]) * m
    }
  }

  g.putImageData(data, 0, 0)
  return { canvas, box: [x0, y0, x1, y1] }
}

/** The reference shell's typical saturation and value (measured). */
const REF_S = 0.83
const REF_V = 0.77

function toUrl(c: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve) =>
    c.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : c.toDataURL()), 'image/png'),
  )
}

/** Cut `sw × sh` at `sx, sy` out of a matte and scale it to `dw × dh`
    display px. */
function cut(
  source: HTMLCanvasElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dw: number,
  dh: number,
): Promise<string> {
  const c = document.createElement('canvas')
  c.width = Math.round(dw * OUT)
  c.height = Math.round(dh * OUT)
  const g = c.getContext('2d')!
  g.imageSmoothingQuality = 'high'
  g.drawImage(source, sx, sy, sw, sh, 0, 0, c.width, c.height)
  return toUrl(c)
}

let sheetPromise: Promise<HTMLImageElement> | null = null

/** The bag's frames in one shell color. Cutting them is heavy work, so
    it yields to the browser every few frames. */
async function loadFrames(tint: [number, number, number]): Promise<ImageBitmap[]> {
  sheetPromise ??= load(SHEET_SRC)
  const sheet = await sheetPromise
  const frames: ImageBitmap[] = []
  for (let i = 0; i < SHEET.count; i++) {
    const { canvas } = matte(
      sheet,
      (i % SHEET.cols) * SHEET.w,
      Math.floor(i / SHEET.cols) * SHEET.h,
      SHEET.w,
      SHEET.h,
      tint,
      false,
      FRAME_KEY,
      true,
    )
    frames.push(await createImageBitmap(canvas))
    if (i % 3 === 2) await new Promise((r) => window.setTimeout(r))
  }
  return frames
}

let itemsPromise: Promise<Record<PackItem, string>> | null = null
function loadItems() {
  itemsPromise ??= Promise.all(
    PACK_ITEMS.map(async (id) => {
      const img = await load(`/suitcase/${id}.jpg`)
      const { canvas, box } = matte(
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        undefined,
        SEE_THROUGH.has(id),
      )
      const pad = 6
      const sx = Math.max(0, box[0] - pad)
      const sy = Math.max(0, box[1] - pad)
      const sw = Math.min(canvas.width, box[2] + pad) - sx
      const sh = Math.min(canvas.height, box[3] + pad) - sy
      const k = ITEM_MAX / Math.max(sw, sh)
      return [id, await cut(canvas, sx, sy, sw, sh, sw * k, sh * k)] as const
    }),
  ).then((pairs) => Object.fromEntries(pairs) as Record<PackItem, string>)
  return itemsPromise
}

const frameCache = new Map<string, Promise<ImageBitmap[]>>()

/** The bag's frames for one shell color, cut once and kept. */
export function loadSuitcaseFrames(color: string): Promise<ImageBitmap[]> {
  let frames = frameCache.get(color)
  if (!frames) {
    frames = loadFrames(hexToHsv(color))
    frameCache.set(color, frames)
  }
  return frames
}

const artCache = new Map<string, Promise<SuitcaseArt>>()

/** The finished pieces for one shell color. */
export function loadSuitcaseArt(color: string): Promise<SuitcaseArt> {
  let art = artCache.get(color)
  if (!art) {
    art = (async () => {
      const [items, frames] = await Promise.all([loadItems(), loadSuitcaseFrames(color)])
      const art: SuitcaseArt = { frames, items }
      // Decode the packing now, so no piece hitches the first time it
      // is painted mid-run.
      await Promise.all(
        Object.values(items).map((src) => {
          const img = new Image()
          img.src = src
          return img.decode().catch(() => undefined)
        }),
      )
      return art
    })()
    artCache.set(color, art)
  }
  return art
}

/** The art for a shell color, or null while it is being prepared. */
export function useSuitcaseArt(color: string): SuitcaseArt | null {
  const [state, setState] = useState<{ color: string; art: SuitcaseArt } | null>(null)
  useEffect(() => {
    let live = true
    loadSuitcaseArt(color).then((art) => {
      if (live) setState({ color, art })
    })
    return () => {
      live = false
    }
  }, [color])
  return state?.color === color ? state.art : null
}

/**
 * 9M's art, on top of 9J's: the bag's frames on their own, and any
 * piece of packing by name (the trip decides which).
 */

/** A piece of packing, cut out: its picture, and its height over its
    width. */
export type Piece = { src: string; ratio: number }

const pieceCache = new Map<string, Promise<Piece>>()

/** One piece of packing — public/suitcase/<id>.jpg, shot on black. */
export function loadPiece(id: string): Promise<Piece> {
  let piece = pieceCache.get(id)
  if (!piece) {
    piece = (async () => {
      const img = await load(`/suitcase/${id}.jpg`)
      const { canvas, box } = matte(
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        undefined,
        (SEE_THROUGH as ReadonlySet<string>).has(id),
      )
      const pad = 6
      const sx = Math.max(0, box[0] - pad)
      const sy = Math.max(0, box[1] - pad)
      const sw = Math.min(canvas.width, box[2] + pad) - sx
      const sh = Math.min(canvas.height, box[3] + pad) - sy
      const k = ITEM_MAX / Math.max(sw, sh)
      const src = await cut(canvas, sx, sy, sw, sh, sw * k, sh * k)
      // Decoded now, so it does not hitch the first time it is painted.
      const shown = new Image()
      shown.src = src
      await shown.decode().catch(() => undefined)
      return { src, ratio: sh / sw }
    })()
    pieceCache.set(id, piece)
  }
  return piece
}

/** Everything 9M's run needs, or null while any of it is being
    prepared: the bag in one color, and the named pieces. */
export type SuitcaseTripArt = {
  frames: ImageBitmap[]
  pieces: Record<string, Piece>
}

export function useSuitcaseTripArt(color: string, ids: readonly string[]): SuitcaseTripArt | null {
  const key = `${color}|${ids.join(',')}`
  const [state, setState] = useState<{ key: string; art: SuitcaseTripArt } | null>(null)
  useEffect(() => {
    let live = true
    const names = key.split('|')[1].split(',')
    Promise.all([loadSuitcaseFrames(color), Promise.all(names.map(loadPiece))]).then(([frames, cut]) => {
      if (!live) return
      const pieces = Object.fromEntries(names.map((id, i) => [id, cut[i]]))
      setState({ key, art: { frames, pieces } })
    })
    return () => {
      live = false
    }
  }, [color, key])
  return state?.key === key ? state.art : null
}

/**
 * 9O's art, on top of 9M's: the shut bag turning into a check mark made
 * of its own shell. It is footage too — one take that starts on the
 * bag's shut frame and ends on the check — so the bag melts and folds
 * into the check rather than fading to it. Its frames are laid out in a
 * sheet like the bag's; the last one is the check's still, which the
 * take ends on.
 */
const MORPH_SRC = '/suitcase/morph-frames.jpg'
const MORPH = { cols: 7, count: 37, w: 560, h: 628 }
/** One frame's backing store. */
export const MORPH_PX = { w: MORPH.w, h: MORPH.h } as const
/** Where a frame sits in the case's box, display px. The take is the
    bag's own shot, a little taller: 0.8 of the footage's px. */
export const MORPH_BOX = {
  left: 182.5 * CASE_SCALE,
  top: 15 * CASE_SCALE,
  w: (MORPH.w / 0.8) * CASE_SCALE,
  h: (MORPH.h / 0.8) * CASE_SCALE,
} as const
/**
 * How far through the change each frame is, 0 (the shut bag) … 1 (the
 * check). The sheet has every frame of the take's quick middle and
 * fewer of its slow ends.
 */
export const MORPH_AT = [
  0, 0.037, 0.0741, 0.1111, 0.1296, 0.1481, 0.1667, 0.1852, 0.2037, 0.2222, 0.2407, 0.2593, 0.2778,
  0.2963, 0.3148, 0.3333, 0.3519, 0.3704, 0.3889, 0.4074, 0.4259, 0.4444, 0.463, 0.4815, 0.5,
  0.5185, 0.537, 0.5556, 0.5741, 0.5926, 0.6296, 0.6667, 0.7037, 0.7407, 0.7963, 0.8889, 1,
] as const

export type SuitcaseMorph = {
  /** The bag becoming the check: the shut bag first, the check last. */
  frames: ImageBitmap[]
  /** The check on its own, as a picture — the shape of its shine. */
  check: string
}

let morphSheet: Promise<HTMLImageElement> | null = null

async function loadMorph(tint: [number, number, number]): Promise<SuitcaseMorph> {
  morphSheet ??= load(MORPH_SRC)
  const sheet = await morphSheet
  const frames: ImageBitmap[] = []
  let check = ''
  for (let i = 0; i < MORPH.count; i++) {
    const { canvas } = matte(
      sheet,
      (i % MORPH.cols) * MORPH.w,
      Math.floor(i / MORPH.cols) * MORPH.h,
      MORPH.w,
      MORPH.h,
      tint,
      false,
      FRAME_KEY,
      true,
    )
    frames.push(await createImageBitmap(canvas))
    if (i === MORPH.count - 1) check = await toUrl(canvas)
    if (i % 3 === 2) await new Promise((r) => window.setTimeout(r))
  }
  return { frames, check }
}

/** Only the last color asked for is kept: the frames are big. */
let morphKept: { color: string; morph: Promise<SuitcaseMorph> } | null = null

export function loadSuitcaseMorph(color: string): Promise<SuitcaseMorph> {
  if (morphKept?.color !== color) morphKept = { color, morph: loadMorph(hexToHsv(color)) }
  return morphKept.morph
}

/** Everything 9O's run needs, or null while any of it is being
    prepared: 9M's art, and the bag becoming the check. */
export type SuitcaseMorphArt = SuitcaseTripArt & { morph: SuitcaseMorph }

export function useSuitcaseMorphArt(color: string, ids: readonly string[]): SuitcaseMorphArt | null {
  const trip = useSuitcaseTripArt(color, ids)
  const [state, setState] = useState<{ color: string; morph: SuitcaseMorph } | null>(null)
  useEffect(() => {
    let live = true
    loadSuitcaseMorph(color).then((morph) => {
      if (live) setState({ color, morph })
    })
    return () => {
      live = false
    }
  }, [color])
  return useMemo(
    () => (trip && state?.color === color ? { ...trip, morph: state.morph } : null),
    [trip, state, color],
  )
}
