import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 })

await page.goto('http://localhost:49488/#list-results-8c', { waitUntil: 'networkidle' })
await page.waitForTimeout(1800)
await page.locator('[aria-label="Ticket listings"] [data-deck-card].cursor-grab').click()
await page.waitForTimeout(1400)
await page.getByRole('button', { name: 'Buy tickets' }).click()
await page.waitForTimeout(800)
await page.getByRole('button', { name: 'Confirm with Face ID' }).click()
await page.waitForTimeout(8700)
await page.getByRole('button', { name: 'Done' }).click()
await page.waitForTimeout(1800)

const f = await page.locator('#app-viewport').boundingBox()
await page.screenshot({
  path: 'screens/_barcode-check.png',
  clip: { x: f.x, y: f.y + f.height * 0.35, width: f.width, height: f.height * 0.45 },
})
console.log('done')
await browser.close()
