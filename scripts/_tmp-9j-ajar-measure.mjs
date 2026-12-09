// 9J: how far ajar the bag is in each frame of the sheet, off the rear
// half's left edge, plus the slot's edges in the last frame.
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage()
await page.goto('http://localhost:5188/')
const out = await page.evaluate(async () => {
  const img = new Image()
  img.src = '/suitcase/bag-frames.jpg?' + Date.now()
  await img.decode()
  const W = 720, H = 656, COLS = 6, N = 25
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d', { willReadFrequently: true })
  const left = []
  let slot = null
  for (let i = 0; i < N; i++) {
    g.drawImage(img, (i % COLS) * W, Math.floor(i / COLS) * H, W, H, 0, 0, W, H)
    const d = g.getImageData(0, 0, W, H).data
    const lum = (x, y) => Math.max(d[(y * W + x) * 4], d[(y * W + x) * 4 + 1], d[(y * W + x) * 4 + 2])
    let sum = 0, n = 0
    for (let y = 120; y < 500; y += 4) {
      let x = 0
      while (x < W && lum(x, y) < 40) x++
      // sub-pixel: where the ramp crosses 40
      const a = lum(x - 1, y), b = lum(x, y)
      sum += x - 1 + (40 - a) / Math.max(1, b - a); n++
    }
    left.push(sum / n)
    if (i === N - 1) {
      // the slot: the dark run right of the rear half, per row
      slot = []
      for (const y of [40, 48, 56, 64, 80, 120, 200, 300, 400, 500, 560]) {
        const runs = []
        let x = 0
        while (x < W) {
          const dark = lum(x, y) < 60
          let e = x
          while (e < W && (lum(e, y) < 60) === dark) e++
          if (e - x > 6) runs.push([dark ? 'd' : 'L', x, e])
          x = e
        }
        slot.push([y, runs.map((r) => r.join(':')).join(' ')])
      }
    }
  }
  const at = left.map((v) => +((left[0] - v) / (left[0] - left[N - 1])).toFixed(4))
  return { left: left.map((v) => +v.toFixed(2)), at, slot }
})
console.log(JSON.stringify(out.left)); console.log(JSON.stringify(out.at)); console.log(out.slot.map((s) => s.join('  ')).join('\n'))
await browser.close()
