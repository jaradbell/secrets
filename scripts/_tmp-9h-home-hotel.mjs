// 9H — home-to-hotel celebration: stills at each beat, on the act's own
// clock (seconds from the receipt's mount, as in homeHotelTimeline.ts).
//   node scripts/_tmp-9h-home-hotel.mjs [times=1.5,1.95,...]
//   CLIP=hero crops to the stage; REDUCED=1 emulates reduced motion.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const times = (process.argv[2] ?? '1.5,1.85,2.1,2.3,2.6,2.85,3.1,3.4,3.8,4.4,5.6')
  .split(',')
  .map(Number)
mkdirSync('screens/celebrations', { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({
  viewport: { width: 1200, height: 950 },
  deviceScaleFactor: 2,
  reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference',
})
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()))
page.on('response', (r) => r.status() >= 400 && console.log('http', r.status(), r.url()))
page.on('pageerror', (e) => console.log('pageerror:', e.message))
// Stamp the moment the receipt mounts, in the page's own clock.
await page.addInitScript(() => {
  const seen = () => {
    if (window.__t0 || !document.body?.innerText.includes('Booking confirmed')) return
    window.__t0 = performance.now()
  }
  new MutationObserver(seen).observe(document, { childList: true, subtree: true })
})
await page.goto('http://localhost:5188/#celebrations-9h')
const label = page.getByText('Booking confirmed')
await label.waitFor({ state: 'attached' })
const box = await label.evaluate((el) => {
  let n = el
  while (n.parentElement && !(n.className?.includes?.('z-50') && n.className.includes('inset-0')))
    n = n.parentElement
  const r = n.getBoundingClientRect()
  return { x: r.x, y: r.y, width: r.width, height: r.height }
})
console.log('frame', JSON.stringify(box))
if (process.env.CLIP === 'hero') {
  box.y += 90
  box.height = 380
}
const now = () => page.evaluate(() => (performance.now() - window.__t0) / 1000)
for (const t of times) {
  const wait = (t - (await now())) * 1000 - 12
  if (wait > 0) await page.waitForTimeout(wait)
  const at = (await now()).toFixed(2)
  await page.screenshot({
    path: `screens/celebrations/9h-${process.env.REDUCED ? 'reduced-' : ''}${t.toFixed(2)}.png`,
    clip: box,
  })
  console.log(`t=${t} shot at ${at}`)
}
await browser.close()
