import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
await page.goto('http://localhost:5173/#atom-character-goo-splash')
// fallback: click the nav link if hash id differs
await page.waitForTimeout(400)
const url = page.url()
if (!url.includes('goo')) {
  await page.getByRole('link', { name: '11E. Goo Splash' }).click()
}
let last = 400
for (const ms of [1300, 2100, 2600, 4300, 5700]) {
  await page.waitForTimeout(ms - last)
  last = ms
  await page.screenshot({ path: `screens/atom/11e-${ms}.png` })
}
await browser.close()
console.log('done')
