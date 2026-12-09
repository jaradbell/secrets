// 9K — the other hotels (open + settled) and the reduced-motion settle.
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const full = { x: 400, y: 50, width: 400, height: 850 }
const run = async (hotel, shots, opts = {}) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 1, ...opts })
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
  await page.goto('http://localhost:5188/#celebrations-9k')
  await page.waitForSelector('#celebration-room-hotel')
  await page.waitForTimeout(400)
  await page.selectOption('#celebration-room-hotel', hotel)
  const t0 = Date.now()
  for (const [name, at] of shots) {
    await page.waitForTimeout(Math.max(0, at - (Date.now() - t0)))
    await page.screenshot({ path: `screens/celebrations/9k-${name}.png`, clip: full })
  }
  await page.close()
}
await run('hoxton', [['hoxton-open', 3600], ['hoxton-settled', 5600]])
await run('bel-air', [['belair-open', 3600], ['belair-settled', 5600]])
await run('hoxton', [['reduced-early', 1700], ['reduced-settled', 3200]], { reducedMotion: 'reduce' })
await browser.close()
console.log('done')
