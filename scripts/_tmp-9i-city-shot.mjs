// 9I — city-arrival porthole: shade up on the SF aerial (mid-flight), then
// the landed state with the check over the dimmed city.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
await page.goto('http://localhost:5173/#celebrations-9i')
await page.waitForTimeout(2700)
await page.screenshot({ path: 'screens/celebrations/9i-city-midflight.png' })
await page.waitForTimeout(2300)
await page.screenshot({ path: 'screens/celebrations/9i-city-landed.png' })
await browser.close()
console.log('done')
