import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
await page.goto('http://localhost:5173/#atom-character-splash')
let last = 0
for (const ms of [900, 2000, 3100]) {
  await page.waitForTimeout(ms - last)
  last = ms
  await page.screenshot({ path: `screens/atom/11a-dark-${ms}.png` })
}
// The hero's dark theme shares the material — check it too.
await page.goto('http://localhost:5173/#atom-character-hero')
await page.waitForTimeout(1500)
await page.getByRole('button', { name: 'Dark' }).click()
await page.waitForTimeout(1500)
await page.screenshot({ path: 'screens/atom/11b-hero-dark.png' })
await browser.close()
console.log('done')
