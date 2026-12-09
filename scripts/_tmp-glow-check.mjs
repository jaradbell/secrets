// Verify the bottom glow under the frost during a composer hold.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
})
const ctx = await browser.newContext({ viewport: { width: 1200, height: 950 } })
await ctx.grantPermissions(['microphone'], { origin: 'http://localhost:5173' })
const page = await ctx.newPage()

await page.goto('http://localhost:5173/#secrets-demo')
await page.waitForTimeout(2500)

const orb = page.locator('button[aria-label="Hold or tap to speak"]')
const ob = await orb.boundingBox()
await page.mouse.move(ob.x + ob.width / 2, ob.y + ob.height / 2)
await page.mouse.down()
// Sample the slow color journey at three points.
await page.waitForTimeout(1200)
await page.screenshot({ path: 'screens/dial/g1-hold.png' })
await page.waitForTimeout(2600)
await page.screenshot({ path: 'screens/dial/g2-hold-later.png' })
await page.mouse.up()
await page.waitForTimeout(700)
await page.screenshot({ path: 'screens/dial/g3-released.png' })

await ctx.close()
await browser.close()
console.log('done')
