// 9J — motion continuity, measured in the page frame by frame on the
// run's own clock (seconds from the receipt's mount):
//   - the bag's position on screen, and how far open it is (the left
//     edge of its silhouette, read off its canvas);
//   - every piece of packing's center.
// A jump, a stall or a reversal shows up as a spike in the one-frame
// change of velocity.
//   node scripts/_tmp-9j-motion.mjs [provider]
import { chromium } from 'playwright-core'
const provider = process.argv[2] ?? 'expedia'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 2 })
await page.addInitScript(() => {
  let there = false
  const look = () => {
    const now = [...document.querySelectorAll('p')].some((p) => p.textContent === 'Booking confirmed')
    if (now && !there) {
      window.__t0 = performance.now()
      window.__frames = []
      const tick = (t) => {
        const canvas = document.querySelector('canvas[width="558"]')
        const row = { t: t - window.__t0 }
        if (canvas) {
          const r = canvas.getBoundingClientRect()
          row.bag = [r.x + r.width / 2, r.y + r.height / 2, r.width]
          const g = canvas.getContext('2d')
          const px = g.getImageData(0, 250, 558, 1).data
          let left = -1
          for (let x = 0; x < 558; x++) if (px[x * 4 + 3] > 128) { left = x; break }
          row.left = left
          row.items = [...document.querySelectorAll('img')]
            .filter((i) => i.src.startsWith('blob:'))
            .map((i) => {
              const b = i.getBoundingClientRect()
              return [b.x + b.width / 2, b.y + b.height / 2]
            })
        }
        window.__frames.push(row)
        if (t - window.__t0 < 5200) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
    there = now
  }
  new MutationObserver(look).observe(document, { childList: true, subtree: true })
})
await page.goto('http://localhost:5188/#celebrations-9j')
if (provider !== 'expedia') {
  await page.waitForSelector('#celebration-suitcase-provider')
  await page.waitForTimeout(1500)
  await page.selectOption('#celebration-suitcase-provider', provider)
  await page.waitForTimeout(300)
}
await page.getByText('Booking confirmed').waitFor({ state: 'attached' })
await page.waitForTimeout(5600)
const frames = await page.evaluate(() => window.__frames)
const s = (ms) => (ms / 1000).toFixed(2)
const gaps = frames.slice(1).map((f, i) => f.t - frames[i].t)
console.log('frames', frames.length, 'slow frames (>25ms):', gaps.filter((d) => d > 25).length, 'worst', Math.max(...gaps).toFixed(1), 'ms')

// The bag's travel.
const bag = frames.filter((f) => f.bag)
const firstX = bag[0].bag[0]
const restX = bag.find((f) => f.t > 1480).bag[0]
const moving = bag.filter((f) => Math.abs(f.bag[0] - restX) > 0.5 && f.t < 1480)
console.log(`roll-in: from ${(firstX - restX).toFixed(0)}px off, moving ${s(moving[0].t)}s → ${s(moving[moving.length - 1].t)}s`)

// How far open, by time.
const edge = frames.filter((f) => f.left >= 0)
const shut = edge[0].left
const wide = Math.min(...edge.map((f) => f.left))
const prog = (f) => (shut - f.left) / (shut - wide)
const cross = (lvl, from, dir) => {
  const hit = edge.find((f) => f.t > from && (dir > 0 ? prog(f) >= lvl : prog(f) <= lvl))
  return hit ? s(hit.t) : '—'
}
console.log(`open:  5% at ${cross(0.05, 0, 1)}s  50% at ${cross(0.5, 0, 1)}s  95% at ${cross(0.95, 0, 1)}s`)
console.log(`close: 95% at ${cross(0.95, 3000, -1)}s  50% at ${cross(0.5, 3000, -1)}s  5% at ${cross(0.05, 3000, -1)}s`)
let back = 0
let worstStep = 0
for (let i = 1; i < edge.length; i++) {
  const d = edge[i].left - edge[i - 1].left
  const opening = edge[i].t < 3000
  if (edge[i].t < 4100 && ((opening && d > 1) || (!opening && d < -1))) back++
  if (edge[i].t < 4100) worstStep = Math.max(worstStep, Math.abs(d))
}
console.log(`bag edge: ${back} frames moved the wrong way; biggest one-frame move ${worstStep} of 558px`)

// The packing: biggest one-frame change of velocity per piece.
const n = Math.max(...frames.map((f) => f.items?.length ?? 0))
const worst = []
for (let k = 0; k < n; k++) {
  let top = 0
  let jump = 0
  let prev = null
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1].items?.[k]
    const b = frames[i].items?.[k]
    if (!a || !b || frames[i].t < 1300 || frames[i].t > 3400) continue
    const dt = frames[i].t - frames[i - 1].t
    const v = [(b[0] - a[0]) / dt, (b[1] - a[1]) / dt]
    top = Math.max(top, Math.hypot(...v))
    if (prev) jump = Math.max(jump, Math.hypot(v[0] - prev[0], v[1] - prev[1]))
    prev = v
  }
  worst.push([Math.round(top * 1000), Math.round(jump * 1000)])
}
console.log('packing [top speed px/s, biggest one-frame change px/s]:', JSON.stringify(worst))
await browser.close()
