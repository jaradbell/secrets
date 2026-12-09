import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
await page.goto('http://localhost:5173/#atom-character-goo-splash')
let last = 0
for (const ms of [400, 1250, 1750, 2500, 3600, 4600, 5800, 6500, 7200]) {
  await page.waitForTimeout(ms - last)
  last = ms
  await page.screenshot({ path: `screens/atom/11e-${ms}.png` })
}
await browser.close()
console.log('done')
