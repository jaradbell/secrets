// Verify the focus veil: tall frost on composer hold, short frost behind the dial.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
const shot = (name) => page.screenshot({ path: `screens/dial/${name}.png` })

await page.goto('http://localhost:5173/#secrets-demo')
await page.waitForTimeout(2500)

// Hold the utterance line → short veil behind the dial.
const line = page.locator('button[aria-label^="Say"]')
const lb = await line.boundingBox()
await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2)
await page.mouse.down()
await page.waitForTimeout(700)
await shot('v1-dial-veil')
await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2 - 36, { steps: 4 })
await page.mouse.up()
await page.waitForTimeout(400)
// Dismiss the card quickly.
await page.click('button[aria-label="Dismiss feedback"]').catch(() => {})
await page.waitForTimeout(900)

// Hold the orb → tall veil floods the surface.
const orb = page.locator('#app-screen button[aria-label]').filter({ hasText: '' }).nth(1)
const viewport = await page.locator('#app-viewport').boundingBox()
// The orb sits centered near the bottom of the frame.
const ox = viewport.x + viewport.width / 2
const oy = viewport.y + viewport.height - 148
await page.mouse.move(ox, oy)
await page.mouse.down()
await page.waitForTimeout(900)
await shot('v2-composer-veil')
await page.mouse.up()
await page.waitForTimeout(600)
await shot('v3-released')

await browser.close()
console.log('done')
