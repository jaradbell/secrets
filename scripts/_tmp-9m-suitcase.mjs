// 9M — suitcase + tag celebration: stills at each beat, per provider.
//   node scripts/_tmp-9m-suitcase.mjs [provider=expedia] [times=1.6,2.1,...]
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const provider = process.argv[2] ?? 'expedia'
const times = (process.argv[3] ?? '2.4,3.2,3.5,3.75,4.0,4.3,4.7,5.1,5.35,5.55,5.8,7.2')
  .split(',')
  .map(Number)
mkdirSync('screens/celebrations', { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({
  viewport: { width: 1200, height: 950 },
  deviceScaleFactor: 2,
})
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()))
page.on('response', (r) => r.status() >= 400 && console.log('http', r.status(), r.url()))
page.on('pageerror', (e) => console.log('pageerror:', e.message))
// The run's clock starts when the receipt mounts: note that moment in the
// page, each time the label appears.
await page.addInitScript(() => {
  let there = false
  const look = () => {
    const now = [...document.querySelectorAll('p')].some((p) => p.textContent === 'Booking confirmed')
    if (now && !there) window.__t0 = performance.now()
    there = now
  }
  new MutationObserver(look).observe(document, { childList: true, subtree: true })
})
await page.goto('http://localhost:5188/#celebrations-9m')
if (provider !== 'expedia') {
  await page.waitForSelector('#celebration-suitcase-provider')
  await page.waitForTimeout(1500)
  await page.selectOption('#celebration-suitcase-provider', provider)
}
const label = page.getByText('Booking confirmed')
await label.waitFor({ state: 'attached' })
const t0 = Date.now() - (await page.evaluate(() => performance.now() - window.__t0))
const box = await label.evaluate((el) => {
  let n = el
  while (n.parentElement && !(n.className?.includes?.('z-50') && n.className.includes('inset-0')))
    n = n.parentElement
  const r = n.getBoundingClientRect()
  return { x: r.x, y: r.y, width: r.width, height: r.height }
})
if (process.env.CLIP === 'mid') {
  box.y += 225
  box.height = 400
}
console.log('frame', JSON.stringify(box))
for (const t of times) {
  const wait = t * 1000 - (Date.now() - t0)
  if (wait > 0) await page.waitForTimeout(wait)
  const at = ((Date.now() - t0) / 1000).toFixed(2)
  await page.screenshot({
    path: `screens/celebrations/9m-${provider}-${t.toFixed(2)}.png`,
    clip: box,
  })
  console.log(`t=${t} shot at ${at}`)
}
await browser.close()
