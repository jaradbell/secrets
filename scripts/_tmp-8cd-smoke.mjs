import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}
const shot = async (name) => page.screenshot({ path: `screens/${name}.png`, clip: await frameClip() })

// ── 8D Stays ────────────────────────────────────────────────────────────
await page.goto('http://localhost:49488/#list-results-8d', { waitUntil: 'networkidle' })
await page.waitForTimeout(1800)

// Drill in from the deck's front card
await page.locator('[data-stay-card="ab-1"]').click()
await page.waitForTimeout(1400)
await shot('_smoke-8d-details')

// Reserve → Apple Pay sheet
await page.getByRole('button', { name: 'Reserve' }).click()
await page.waitForTimeout(800)
await shot('_smoke-8d-applepay')

// Face ID confirm → pay lands at ~1.8s, receipt stage at ~3.3s
await page.getByRole('button', { name: 'Confirm with Face ID' }).click()
await page.waitForTimeout(5600)
await shot('_smoke-8d-celebrate-mid')
await page.waitForTimeout(3200)
await shot('_smoke-8d-celebrate-settled')

// Done → back on the thread with the keepsake
await page.getByRole('button', { name: 'Done' }).click()
await page.waitForTimeout(1600)
await shot('_smoke-8d-keepsake')

// ── 8C Sports ───────────────────────────────────────────────────────────
await page.goto('http://localhost:49488/#list-results-8c', { waitUntil: 'networkidle' })
await page.waitForTimeout(1800)

// Drill in from the schedule deck's front fixture
await page.locator('[data-deck-card="g5-west"]').click()
await page.waitForTimeout(1400)
await shot('_smoke-8c-details')

// Buy tickets → Apple Pay sheet
await page.getByRole('button', { name: 'Buy tickets' }).click()
await page.waitForTimeout(800)
await shot('_smoke-8c-applepay')

await page.getByRole('button', { name: 'Confirm with Face ID' }).click()
await page.waitForTimeout(5300)
await shot('_smoke-8c-celebrate-mid')
await page.waitForTimeout(3400)
await shot('_smoke-8c-celebrate-settled')

await page.getByRole('button', { name: 'Done' }).click()
await page.waitForTimeout(1600)
await shot('_smoke-8c-keepsake')

// The list surfaces drill in too
await page.getByRole('button', { name: 'View More' }).first().click()
await page.waitForTimeout(1200)
await page.getByRole('button', { name: 'View Pacers vs Celtics' }).first().click()
await page.waitForTimeout(1400)
await shot('_smoke-8c-details-from-list')

console.log('done')
await browser.close()
