// Smoke xy's board face — now 5E's project grid (shelf chip, masonry cards).
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
const OUT = 'screens/xy-slots'
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` })

await page.goto('http://localhost:5173/#secrets-demo-menu')
await page.waitForTimeout(1800)

// Four dots → the board.
await page.locator('button[aria-label="Board"]').click()
await page.waitForTimeout(1200)
await shot('5-board-grid')

// The shelf chip → Archived.
await page.locator('button[aria-label^="Showing active"]').click()
await page.waitForTimeout(500)
await shot('6-board-chip-open')
await page.getByRole('button', { name: 'Archived', exact: true }).click()
await page.waitForTimeout(900)
await shot('7-board-archived')

// Back to Active, then X back home.
await page.locator('button[aria-label^="Showing archived"]').click()
await page.waitForTimeout(400)
await page.getByRole('button', { name: 'Active', exact: true }).click()
await page.waitForTimeout(700)
await page.locator('button[aria-label="Back to Home"]').click()
await page.waitForTimeout(1000)
await shot('8-back-home')

await browser.close()
console.log('done')
