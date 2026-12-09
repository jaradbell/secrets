import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
for (const ms of [2500, 5700, 6300]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
  await page.goto('http://localhost:5173/#atom-character-goo-splash')
  await page.waitForTimeout(ms)
  await page.screenshot({ path: `screens/atom/11e-precise-${ms}.png` })
  await page.close()
}
await browser.close()
console.log('done')
