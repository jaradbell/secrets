// 9I — the establishing hold: at 1.7s the shade should still be drawn
// (it used to lift at 1.3s); then the shifted mid-flight and landed states.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
await page.goto('http://localhost:5173/#celebrations-9i')
await page.waitForTimeout(1700)
await page.screenshot({ path: 'screens/celebrations/9i-hold-shade.png' })
await page.waitForTimeout(1800) // 3.5s — mid-flight over the city
await page.screenshot({ path: 'screens/celebrations/9i-hold-midflight.png' })
await page.waitForTimeout(2500) // 6.0s — landed, check and rows in
await page.screenshot({ path: 'screens/celebrations/9i-hold-landed.png' })
await browser.close()
console.log('done')
