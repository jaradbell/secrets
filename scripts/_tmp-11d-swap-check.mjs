import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
await page.goto('http://localhost:5173/#atom-character-logo')
for (const ms of [1150, 1320, 1500, 1750, 2300, 3600]) {
  await page.waitForTimeout(ms - (await page.evaluate(() => 0)) - (globalThis._last ?? 0))
  globalThis._last = ms
  await page.screenshot({ path: `screens/atom/11d-swap-${ms}.png` })
}
await browser.close()
console.log('done')
