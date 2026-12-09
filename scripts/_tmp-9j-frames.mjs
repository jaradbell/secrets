// 9J — frame pacing: rAF deltas across one run (main-thread stutter check).
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 2 })
await page.goto('http://localhost:5188/#celebrations-9j')
await page.getByText('Booking confirmed').waitFor({ state: 'attached' })
const out = await page.evaluate(
  () =>
    new Promise((resolve) => {
      const deltas = []
      let last = performance.now()
      const start = last
      const tick = (now) => {
        deltas.push([Math.round(now - start), +(now - last).toFixed(1)])
        last = now
        if (now - start < 6500) requestAnimationFrame(tick)
        else resolve(deltas)
      }
      requestAnimationFrame(tick)
    }),
)
const slow = out.filter(([, d]) => d > 25)
console.log('frames', out.length, 'avg', (out.reduce((a, [, d]) => a + d, 0) / out.length).toFixed(1), 'ms')
console.log('over 25ms:', slow.length, JSON.stringify(slow))
await browser.close()
