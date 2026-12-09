// Full-res stills at the keycard scene's key beats.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({ viewport: { width: 1200, height: 950 } })
const page = await ctx.newPage()

await page.goto('http://localhost:5173/#transaction-2i')
await page.waitForTimeout(500) // hover
await page.screenshot({ path: 'screens/keycard/s1-hover.png' })
await page.waitForTimeout(800) // ~1300ms: mid-dip
await page.screenshot({ path: 'screens/keycard/s2-dip.png' })
await page.waitForTimeout(1500) // ~2800ms: verifying, red blink
await page.screenshot({ path: 'screens/keycard/s3-verify.png' })
await page.waitForTimeout(1300) // ~4100ms: approved — green, check, handle
await page.screenshot({ path: 'screens/keycard/s4-approved.png' })

await ctx.close()
await browser.close()
console.log('done')
