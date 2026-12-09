// 9J: how long one shell color takes to prepare (cold, then a second color).
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 2 })
await page.goto('http://localhost:5188/')
const out = await page.evaluate(async () => {
  const m = await import('/src/components/transaction/celebrations/suitcaseArt.ts')
  const times = []
  for (const c of ['#FFC60B', '#245ABC']) {
    const t = performance.now()
    const art = await m.loadSuitcaseArt(c)
    times.push([c, Math.round(performance.now() - t), art.frames.length])
  }
  return times
})
console.log(JSON.stringify(out))
await browser.close()
