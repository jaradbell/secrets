// 4F — wallet shelf: the resting bundles, a lens's peek stack, a bundle's
// fan, and a strip lifted straight into the zoom.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = 'screens/wallet-4f'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()} (during ${step})`)
})
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()} (during ${step})`)
})

const frame = page.locator('#app-viewport')
const chip = (label) => page.locator('button[aria-pressed]', { hasText: label })
let step = 'load'
const shot = (name) => {
  step = name
  return frame.screenshot({ path: `${OUT}/${name}.png` })
}

await page.goto('http://localhost:5188/#receipt-objects-4f')
await page.waitForTimeout(450)
await shot('00-entrance-mid')
await page.waitForTimeout(2200)
await shot('01-shelf')

// Scroll the shelf to the Earlier section.
await page.mouse.move(600, 500)
await page.mouse.wheel(0, 420)
await page.waitForTimeout(500)
await shot('02-shelf-scrolled')
await page.mouse.wheel(0, -420)
await page.waitForTimeout(300)

// Lens: Flights.
await chip('Flights').click()
await page.waitForTimeout(1200)
await shot('03-lens-flights')

// Lens: Upcoming (the longest stack).
await chip('Upcoming').click()
await page.waitForTimeout(1200)
await shot('04-lens-upcoming')
await page.mouse.move(600, 500)
await page.mouse.wheel(0, 500)
await page.waitForTimeout(500)
await shot('05-lens-upcoming-scrolled')
await page.mouse.wheel(0, -500)
await page.waitForTimeout(300)

// Lift a strip into the zoom.
await page.getByRole('button', { name: /Hotel Healdsburg/ }).click()
await page.waitForTimeout(1500)
await shot('06-strip-zoomed')

// Back to the shelf — the lens should still be on.
await page.getByRole('button', { name: 'Wallet', exact: true }).click()
await page.waitForTimeout(1000)
await shot('07-back-to-lens')

// Clear the lens, open a bundle.
await chip('Upcoming').click()
await page.waitForTimeout(900)
await shot('08-lens-cleared')
await page.getByRole('button', { name: /Sisters Birthday Weekend/ }).click()
await page.waitForTimeout(1800)
await shot('09-bundle-fan')

// Back, then a single-receipt bundle goes straight to the zoom.
await page.getByRole('button', { name: 'Wallet', exact: true }).click()
await page.waitForTimeout(1000)
await page.getByRole('button', { name: /Warriors vs Lakers/ }).click()
await page.waitForTimeout(1600)
await shot('10-single-zoomed')

// The dock's X closes the whole wallet.
await page.getByRole('button', { name: 'Close receipts' }).click()
await page.waitForTimeout(1400)
await shot('11-closed-home')

await browser.close()
console.log(errors.length ? errors.join('\n') : 'no page errors')
