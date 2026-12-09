// Verify the UtteranceDial: rest line, tap commit, hold-to-expand, drag-snap.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
const OUT = 'screens/dial'
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` })

await page.goto('http://localhost:5173/#secrets-demo')
await page.waitForTimeout(2500)
await shot('d1-rest')

// Locate the hint line (the dial's resting button).
const line = page.locator('button[aria-label^="Say"]')
const box = await line.boundingBox()
console.log('hint line at', box)

// Tap → commits the showing utterance, reply card blooms.
await line.click()
await page.waitForTimeout(1200)
await shot('d2-tap-card')
// Dismiss the card.
await page.click('button[aria-label="Dismiss feedback"]')
await page.waitForTimeout(800)

// Hold → the dial expands.
const cx = box.x + box.width / 2
const cy = box.y + box.height / 2
await page.mouse.move(cx, cy)
await page.mouse.down()
await page.waitForTimeout(500)
await shot('d3-dial-open')

// Drag up two rows — thumb stretches and snaps.
await page.mouse.move(cx, cy - 36, { steps: 6 })
await page.waitForTimeout(120)
await shot('d4-drag-mid')
await page.mouse.move(cx, cy - 72, { steps: 6 })
await page.waitForTimeout(250)
await shot('d5-drag-row3')

// Release → commits the highlighted row.
await page.mouse.up()
await page.waitForTimeout(1100)
await shot('d6-committed')

await browser.close()
console.log('done')
