// Smoke the Chat Interactions suggestion stages: 10F (dial) and 10G (notch).
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
const OUT = 'screens/10fg'
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` })

// ── 10F: the dial variant ────────────────────────────────────────────
await page.goto('http://localhost:5173/#chat-interactions-10f')
await page.waitForTimeout(2200)
await shot('f1-rest')

const line = page.locator('button[aria-label^="Say"][aria-label*="hold for more"]')
const box = await line.boundingBox()
console.log('10F hint line at', box)

// Hold → the dial expands with the veil behind it.
const cx = box.x + box.width / 2
const cy = box.y + box.height / 2
await page.mouse.move(cx, cy)
await page.mouse.down()
await page.waitForTimeout(550)
await shot('f2-dial-open')

// Drag up a row and release → commits, the arc runs.
await page.mouse.move(cx, cy - 40, { steps: 6 })
await page.waitForTimeout(250)
await shot('f3-drag')
await page.mouse.up()
await page.waitForTimeout(1600)
await shot('f4-working')
await page.waitForTimeout(2800)
await shot('f5-reply-card')
await page.waitForTimeout(6500)
await shot('f6-settled')

// ── 10G: the edge notch variant ──────────────────────────────────────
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
await page.waitForTimeout(550)
await shot('g2-hand-open')

// Drag down a row → the thumb scrubs, the dash lights.
await page.mouse.move(nx, ny + 40, { steps: 6 })
await page.waitForTimeout(250)
await shot('g3-scrub')

// Release → commits, the arc runs.
await page.mouse.up()
await page.waitForTimeout(1600)
await shot('g4-working')
await page.waitForTimeout(2800)
await shot('g5-reply-card')
await page.waitForTimeout(6500)
await shot('g6-settled')

// Bare tap → sticky hand for taps.
await notch.click()
await page.waitForTimeout(500)
await shot('g7-sticky')

await browser.close()
console.log('done')
