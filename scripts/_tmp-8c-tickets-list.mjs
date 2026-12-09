import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}
const shot = async (name) => page.screenshot({ path: `screens/${name}.png`, clip: await frameClip() })

await page.goto('http://localhost:49488/#list-results-8c', { waitUntil: 'networkidle' })
await page.waitForTimeout(1800)

// Scroll the ticket exchange's deck + pill into view.
await page.locator('[data-deck-card="tm-108"]').scrollIntoViewIfNeeded()
await page.waitForTimeout(600)
await shot('_smoke-8c-tickets-pill')

// The new View More under the listing deck (2nd pill: schedule, tickets, standings).
await page.getByRole('button', { name: 'View More' }).nth(1).click()
await page.waitForTimeout(1200)
await shot('_smoke-8c-tickets-list')

// Cheapest re-ranks in place.
await page.getByRole('button', { name: 'Cheapest' }).click()
await page.waitForTimeout(900)
await shot('_smoke-8c-tickets-list-cheapest')

// Seller chips re-source the inventory.
await page.getByRole('button', { name: 'SeatGeek' }).last().click()
await page.waitForTimeout(1000)
await shot('_smoke-8c-tickets-list-seatgeek')

// A row is a doorway into the seat-and-pay sheet.
await page.getByRole('button', { name: /View seats in section 226/ }).click()
await page.waitForTimeout(1500)
await shot('_smoke-8c-tickets-sheet-from-list')

// Back pops to the list, back again morphs into the pill.
await page.getByRole('button', { name: 'Close ticket details' }).click()
await page.waitForTimeout(900)
await page.getByRole('button', { name: 'Back to thread' }).click()
await page.waitForTimeout(900)
await shot('_smoke-8c-tickets-closed')

console.log('done')
await browser.close()
