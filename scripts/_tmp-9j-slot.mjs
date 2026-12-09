// 9J/9M: the slot's inner left edge in each frame (footage px), against
// how far ajar that frame is.
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage()
await page.goto('http://localhost:5188/')
const out = await page.evaluate(async () => {
  const m = await import('/src/components/transaction/celebrations/suitcaseArt.ts')
  const img = new Image()
  img.src = '/suitcase/bag-frames.jpg'
  await img.decode()
  const W = 720, H = 656, COLS = 6, N = 25
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d', { willReadFrequently: true })
  const rows = []
  for (let i = 0; i < N; i++) {
    g.drawImage(img, (i % COLS) * W, Math.floor(i / COLS) * H, W, H, 0, 0, W, H)
    const d = g.getImageData(0, 0, W, H).data
    const lum = (x, y) => Math.max(d[(y * W + x) * 4], d[(y * W + x) * 4 + 1], d[(y * W + x) * 4 + 2])
    // From the front shell's left edge (x≈312) leftward: the dark run.
    const edges = []
    for (const y of [150, 250, 350, 450]) {
      let x = 330
      while (x > 0 && lum(x, y) >= 60) x--   // step off the front shell
      const r = x
      while (x > 0 && lum(x, y) < 60) x--    // across the dark
      edges.push([x + 1, r])
    }
    const l = edges.reduce((s, e) => s + e[0], 0) / edges.length
    const r = edges.reduce((s, e) => s + e[1], 0) / edges.length
    rows.push(`${i} at=${m.FRAME_AT[i]} dark ${(l * 1.25).toFixed(0)}..${(r * 1.25).toFixed(0)} footage  width ${((r - l) * 1.25).toFixed(0)}`)
  }
  return rows
})
console.log(out.join('\n'))
await browser.close()
