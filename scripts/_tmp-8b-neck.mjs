import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => { const f = await page.locator('#app-viewport').boundingBox(); return { x: f.x, y: f.y, width: f.width, height: f.height } }
await page.goto('http://localhost:49488/#list-results-8b', { waitUntil: 'networkidle' })
await page.waitForTimeout(1600)
// OpenTable provider for the seat-dot budding
await page.getByRole('button', { name: 'OpenTable', exact: true }).first().click()
await page.waitForTimeout(900)
await page.locator('[data-place-card]').first().click()
await page.waitForTimeout(1100)
const chip = await page.getByText('Get reservation', { exact: true }).first().boundingBox()
await page.mouse.move(chip.x + chip.width / 2, chip.y + chip.height / 2)
await page.mouse.down(); await page.waitForTimeout(650); await page.mouse.up()
await page.getByText('Reservation confirmed').first().waitFor({ state: 'attached', timeout: 15000 })
const t0 = Date.now()
for (const at of [3.15, 3.25, 3.35, 3.45, 3.9, 4.05, 4.2]) {
  const wait = t0 + at * 1000 - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.screenshot({ path: `screens/list-results-8b/_nk-${String(at).replace('.', '_')}.png`, clip: await frameClip() })
}
await browser.close()
