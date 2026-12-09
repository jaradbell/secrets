// Smoke 10G alone: the suggestion notch's rest / hold / scrub / commit arc.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
const OUT = 'screens/10fg'
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` })

await page.goto('http://localhost:5173/#chat-interactions-10g')
await page.waitForTimeout(1800)
await shot('g1-rest')

const notch = page.locator('button[aria-label^="Suggestions"]')
const nbox = await notch.boundingBox()
console.log('10G notch at', nbox)

// Hold on the notch → the hand fans out.
const nx = nbox.x + nbox.width * 0.6
const ny = nbox.y + nbox.height / 2
await page.mouse.move(nx, ny)
await page.mouse.down()
// Catch the shell mid-morph (hold lands at 300ms; shoot just after).
await page.waitForTimeout(360)
await shot('g2a-morph')
await page.waitForTimeout(400)
await shot('g2-hand-open')

// Drag down half a row → catch the thumb mid-stretch.
await page.mouse.move(nx, ny + 17, { steps: 3 })
await shot('g3a-stretch')
// On to the full row → the thumb snaps and settles.
await page.mouse.move(nx, ny + 40, { steps: 4 })
await page.waitForTimeout(300)
await shot('g3-scrub')

// Release → commits, the arc runs.
await page.mouse.up()
await page.waitForTimeout(1600)
await shot('g4-working')
await page.waitForTimeout(2800)
await shot('g5-reply-card')
await page.waitForTimeout(7000)
await shot('g6-settled')

// Bare tap → sticky hand for taps; a pill tap commits.
await notch.click()
await page.waitForTimeout(500)
await shot('g7-sticky')
await page.locator('[role="option"]').nth(3).click()
await page.waitForTimeout(1200)
await shot('g8-pill-commit')

await browser.close()
console.log('done')
