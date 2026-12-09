import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
await page.goto('http://localhost:5173/#atom-character-logo')
let last = 0
for (const ms of [700, 820, 950, 1100, 1400, 1900]) {
  await page.waitForTimeout(ms - last)
  last = ms
  await page.screenshot({ path: `screens/atom/11d-fast-${ms}.png` })
}
await browser.close()
console.log('done')
