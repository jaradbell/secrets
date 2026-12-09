// 9H art build: turn each building's still + turntable clip into the
// cutouts the celebration draws (public/home-hotel).
//
//   node scripts/_tmp-9h-art-build.mjs [sourceDir]
//
// Sources (generated; default dir is this project's Cursor assets):
//   9h-house-v4.jpg, 9h-hotel-v2.jpg      1024px stills on pure black
//   <same name>-turn.mp4                  960px turntable clips, 24fps,
//                                         each starting on its still
//
// Per building this writes:
//   <name>.webp       the still, matted and cropped: the resting hero
//   <name>-turn.webp  a sprite sheet of the turn, re-timed: the clips
//                     ease in and out, so the poses are picked evenly
//                     along the turn itself (measured as how much the
//                     picture changes), not along the clip's clock
//
// The matte floods the dark in from the frame's border, so darks inside
// the model (window panes, the roof's shadow side) stay opaque, and
// ramps alpha over the last few levels above black for a soft edge.
// The cutouts are made for a dark surface: the models' own near-black
// edges (the base's underside) fade out rather than cut hard.
// It runs in headless Chrome because that is the image stack this repo
// already has (canvas + WebP with alpha).
import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'

const SRC =
  process.argv[2] ??
  join(homedir(), '.cursor/projects/Users-jaradbell-Documents-Secrets-dev/assets')
const OUT = 'public/home-hotel'
const TMP = join(tmpdir(), '9h-art')

/** Poses kept, in steps along the turn (0 = the still, 72 = the far
    end): every step through the first 16 (the slow end of the motion,
    where jumps would show), then every other one. turnCells() in
    homeHotelArt.ts reads the sheet back by this layout. */
const STEPS = [
  ...Array.from({ length: 17 }, (_, i) => i),
  ...Array.from({ length: 28 }, (_, i) => 18 + i * 2),
]
const LAST = 72
const COLS = 9

/** Crop boxes in clip px (960). `cell` and `rest` are output px. `end`
    is the last clean clip frame: the house has turned its back by
    then; the hotel is side on (its clip turns back after that). */
const BUILDINGS = [
  { name: 'house', src: '9h-house-v4', end: 100, crop: [24, 320, 936, 414], cell: [421, 186], rest: [749, 331] },
  { name: 'hotel', src: '9h-hotel-v2', end: 81, crop: [112, 30, 740, 884], cell: [333, 398], rest: [666, 796] },
]

/** The clip frame for each step: frames spaced evenly by how much the
    picture changes between them, which tracks how far the model turned. */
function framesByTurn(clip, end) {
  const S = 240
  const raw = execFileSync(
    'ffmpeg',
    ['-loglevel', 'error', '-i', clip, '-frames:v', String(end + 1), '-vf', `scale=${S}:${S}`,
      '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
    { maxBuffer: 1 << 28 },
  )
  // Below this, the change is the encoder's noise, not the turn.
  const NOISE = 0.5
  const turned = [0]
  for (let f = 1; f <= end; f++) {
    let sum = 0
    for (let i = 0; i < S * S; i++) sum += Math.abs(raw[f * S * S + i] - raw[(f - 1) * S * S + i])
    turned.push(turned[f - 1] + Math.max(0, sum / (S * S) - NOISE))
  }
  return STEPS.map((step) => {
    const target = (turned[end] * step) / LAST
    let best = 0
    for (let f = 0; f <= end; f++)
      if (Math.abs(turned[f] - target) < Math.abs(turned[best] - target)) best = f
    return best
  })
}

rmSync(TMP, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args])
const dataUrl = (path) => 'data:image/png;base64,' + readFileSync(path).toString('base64')

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage()
await page.evaluate(() => {
  const LO = 8
  const HI = 26
  /** Draw `url` into a canvas and cut it off its black backdrop. */
  window.matte = async (url) => {
    const img = new Image()
    img.src = url
    await img.decode()
    const W = img.naturalWidth
    const H = img.naturalHeight
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(img, 0, 0)
    const data = g.getImageData(0, 0, W, H)
    const px = data.data
    const N = W * H
    // Blue counts for less, and blue in excess of the other channels
    // counts against: the renders' cool rim light blooms a blue haze
    // onto the backdrop, and nothing in the models is that hue.
    const lum = (p) => {
      const r = px[p * 4]
      const gr = px[p * 4 + 1]
      const b = px[p * 4 + 2]
      const haze = Math.max(0, b - Math.max(r, gr))
      return Math.max(r - haze * 0.5, gr - haze * 1.2, b * 0.4 - haze)
    }
    const bg = new Uint8Array(N)
    const stack = []
    for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x)
    for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1)
    while (stack.length) {
      const p = stack.pop()
      if (bg[p] || lum(p) >= HI) continue
      bg[p] = 1
      const x = p % W
      if (x > 0) stack.push(p - 1)
      if (x < W - 1) stack.push(p + 1)
      if (p >= W) stack.push(p - W)
      if (p < N - W) stack.push(p + W)
    }
    for (let p = 0; p < N; p++) {
      if (!bg[p]) continue
      const t = Math.min(1, Math.max(0, (lum(p) - LO) / (HI - LO)))
      px[p * 4 + 3] = Math.round(t * t * (3 - 2 * t) * 255)
    }
    g.putImageData(data, 0, 0)
    return c
  }
  window.sheet = null
  window.startSheet = (w, h) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    window.sheet = c
  }
  window.addCell = async (url, x, y, w, h) => {
    const g = window.sheet.getContext('2d')
    g.imageSmoothingQuality = 'high'
    g.drawImage(await window.matte(url), x, y, w, h)
  }
  window.finishSheet = () => window.sheet.toDataURL('image/webp', 0.88)
})

const save = (name, url) => {
  const buf = Buffer.from(url.split(',')[1], 'base64')
  writeFileSync(join(OUT, name), buf)
  console.log(name, `${(buf.length / 1024).toFixed(0)} KB`)
}

for (const b of BUILDINGS) {
  const dir = join(TMP, b.name)
  mkdirSync(dir, { recursive: true })
  const [cx, cy, cw, ch] = b.crop

  // The resting hero: the still, cropped to the same box (it is 1024px
  // where the clip is 960px).
  const k = 1024 / 960
  const still = join(dir, 'still.png')
  ffmpeg(
    '-i', join(SRC, `${b.src}.jpg`),
    '-vf', `crop=${Math.round(cw * k)}:${Math.round(ch * k)}:${Math.round(cx * k)}:${Math.round(cy * k)}`,
    still,
  )
  await page.evaluate(([w, h]) => window.startSheet(w, h), b.rest)
  await page.evaluate(([url, w, h]) => window.addCell(url, 0, 0, w, h), [dataUrl(still), ...b.rest])
  save(`${b.name}.webp`, await page.evaluate(() => window.finishSheet()))

  // The turn: the clip's clean frames, cropped, then the kept poses
  // laid out on a sheet.
  const clip = join(SRC, `${b.src}-turn.mp4`)
  const frames = framesByTurn(clip, b.end)
  console.log(b.name, 'frames', frames.join(' '))
  ffmpeg(
    '-i', clip,
    '-frames:v', String(b.end + 1),
    '-vf', `crop=${cw}:${ch}:${cx}:${cy}`,
    join(dir, 'f%03d.png'),
  )
  const files = readdirSync(dir).filter((f) => f.startsWith('f')).sort()
  const [w, h] = b.cell
  const rows = Math.ceil(STEPS.length / COLS)
  await page.evaluate(([sw, sh]) => window.startSheet(sw, sh), [COLS * w, rows * h])
  for (const [i, frame] of frames.entries()) {
    await page.evaluate(
      ([url, x, y, cw2, ch2]) => window.addCell(url, x, y, cw2, ch2),
      [dataUrl(join(dir, files[frame])), (i % COLS) * w, Math.floor(i / COLS) * h, w, h],
    )
  }
  save(`${b.name}-turn.webp`, await page.evaluate(() => window.finishSheet()))
}

await browser.close()
rmSync(TMP, { recursive: true, force: true })
