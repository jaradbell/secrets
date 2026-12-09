// Close-up of the resting utterance line with the circled chevron.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({ viewport: { width: 1200, height: 950 } })
const page = await ctx.newPage()

await page.goto('http://localhost:5173/#secrets-demo')
await page.waitForTimeout(2600)

const line = page.locator('button[aria-label^="Say"]')
const lb = await line.boundingBox()
await page.screenshot({
  path: 'screens/dial/c1-chevron.png',
  clip: { x: lb.x - 60, y: lb.y - 24, width: lb.width + 120, height: lb.height + 48 },
})

await ctx.close()
await browser.close()
console.log('done')
