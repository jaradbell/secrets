// Record the 6D ATOM splash as video for frame-accurate review.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({
  viewport: { width: 500, height: 950 },
  recordVideo: { dir: 'screens/splash/video', size: { width: 500, height: 950 } },
})
const page = await ctx.newPage()
await page.goto('http://localhost:5173/#atom-splash')
await page.waitForTimeout(9000)
await ctx.close()
await browser.close()
console.log('done')
