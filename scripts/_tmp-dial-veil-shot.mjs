// Screenshot the open utterance dial — the taller frost should melt the
// content captions behind it so the rows read on their own layer.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({ viewport: { width: 1200, height: 950 } })
const page = await ctx.newPage()

await page.goto('http://localhost:5173/#secrets-demo')
await page.waitForTimeout(2500)

// The resting line — hold it in place to open the dial (sticky on release).
const line = page.locator('button[aria-label^="Say"]')
const lb = await line.boundingBox()
await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2)
await page.mouse.down()
await page.waitForTimeout(700) // past HOLD_OPEN_MS, no drag → sticky
await page.screenshot({ path: 'screens/dial/v1-dial-open-hold.png' })
await page.mouse.up()
await page.waitForTimeout(500)
await page.screenshot({ path: 'screens/dial/v2-dial-sticky.png' })

await ctx.close()
await browser.close()
console.log('done')
