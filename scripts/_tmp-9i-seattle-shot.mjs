// 9I — destination picker: switch to Seattle, catch the approach mid-flight
// and the landed state with the picker chips in frame.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
await page.goto('http://localhost:5173/#celebrations-9i')
await page.waitForTimeout(600)
await page.click('text=Seattle')
await page.waitForTimeout(2700)
await page.screenshot({ path: 'screens/celebrations/9i-seattle-midflight.png' })
await page.waitForTimeout(2300)
await page.screenshot({ path: 'screens/celebrations/9i-seattle-landed.png' })
await browser.close()
console.log('done')
