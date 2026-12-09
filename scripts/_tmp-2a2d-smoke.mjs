import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}

// 2A: reserve → follow-up pill morph, hold fills slots, Book → receipt takeover
await page.goto('http://localhost:49488/#transaction-2a', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
let box = await page.locator('[aria-roledescription="carousel"]').boundingBox()
await page.mouse.click(box.x + box.width / 2, box.y + 55)
await page.waitForTimeout(1200)
await page.getByRole('button', { name: 'Get reservation' }).click()
await page.waitForTimeout(1000)
const pill = await page.locator('button[aria-label*="Voice"], button[aria-label*="follow"], button[aria-label*="adjust"], button[aria-label*="speak"]').last().boundingBox()
await page.mouse.move(pill.x + pill.width / 2, pill.y + pill.height / 2)
await page.mouse.down(); await page.waitForTimeout(900); await page.mouse.up()
await page.waitForTimeout(800)
await page.screenshot({ path: 'screens/transaction-2c-draft/_smoke-2a-pill.png', clip: await frameClip() })
await page.getByRole('button', { name: 'Book' }).click()
await page.waitForTimeout(3000)
await page.screenshot({ path: 'screens/transaction-2c-draft/_smoke-2a-receipt.png', clip: await frameClip() })

// 2D: reserve → checkout slides up; X aborts back to the thread
await page.goto('http://localhost:49488/#transaction-2d', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
box = await page.locator('[aria-roledescription="carousel"]').boundingBox()
await page.mouse.click(box.x + box.width / 2, box.y + 55)
await page.waitForTimeout(1200)
await page.getByRole('button', { name: 'Get reservation' }).click()
await page.waitForTimeout(1000)
await page.screenshot({ path: 'screens/transaction-2c-draft/_smoke-2d-checkout.png', clip: await frameClip() })
await page.getByRole('button', { name: 'Close checkout' }).click()
await page.waitForTimeout(900)
await page.screenshot({ path: 'screens/transaction-2c-draft/_smoke-2d-closed.png', clip: await frameClip() })
console.log('done')
await browser.close()
