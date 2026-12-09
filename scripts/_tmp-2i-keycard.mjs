// Record the 2I Stay Keycard sequence and pull frames for review.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

mkdirSync('screens/keycard', { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({
  viewport: { width: 1200, height: 950 },
  recordVideo: { dir: 'screens/keycard', size: { width: 1200, height: 950 } },
})
const page = await ctx.newPage()

await page.goto('http://localhost:5173/#transaction-2i')
await page.waitForTimeout(5600) // full run: enter → insert → verify → success → confirm
await page.screenshot({ path: 'screens/keycard/end-confirm.png' })

// Replay via Done to make sure the loop resets clean.
await page.click('text=Done')
await page.waitForTimeout(1200)
await page.screenshot({ path: 'screens/keycard/replay-hover.png' })

await ctx.close()
await browser.close()
console.log('done')
