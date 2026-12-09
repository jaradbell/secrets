// Verify the 6D replay chip sits outside the device frame.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
await page.goto('http://localhost:5173/#atom-splash')
await page.waitForTimeout(8200)
await page.screenshot({ path: 'screens/splash/replay-outside.png' })
await browser.close()
console.log('done')
