import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
await page.goto('http://localhost:49488/#transaction-2c', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
const f = await page.locator('#app-viewport').boundingBox()
const clip = { x: f.x, y: f.y, width: f.width, height: f.height }
// Start a draft…
const box = await page.locator('[aria-roledescription="carousel"]').boundingBox()
await page.mouse.click(box.x + box.width / 2, box.y + 55)
await page.waitForTimeout(1200)
await page.getByRole('button', { name: 'Get reservation' }).click()
await page.waitForTimeout(2200)
// …then go back to the stack and try Get reservation AGAIN mid-draft.
const box2 = await page.locator('[aria-roledescription="carousel"]').boundingBox()
await page.mouse.click(box2.x + box2.width / 2, box2.y + 55)
await page.waitForTimeout(1200)
await page.getByRole('button', { name: 'Get reservation' }).click()
await page.waitForTimeout(1500)
await page.screenshot({ path: 'screens/transaction-2c-draft/repro-mid-draft.png', clip })
console.log('done')
await browser.close()
