import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}

// 2A: reserve → pill, hold pill body → slots fill, Book → in-thread receipt
await page.goto('http://localhost:49488/#transaction-2a', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
let box = await page.locator('[aria-roledescription="carousel"]').boundingBox()
await page.mouse.click(box.x + box.width / 2, box.y + 55)
await page.waitForTimeout(1400)
await page.getByRole('button', { name: 'Get reservation' }).click()
await page.waitForTimeout(1200)
const pill = await page.getByRole('button', { name: 'Voice input' }).boundingBox()
await page.mouse.move(pill.x + 60, pill.y + pill.height / 2) // label side, off the tokens
await page.mouse.down(); await page.waitForTimeout(900); await page.mouse.up()
await page.waitForTimeout(900)
await page.screenshot({ path: 'screens/transaction-2c-draft/_smoke-2a-pill.png', clip: await frameClip() })
await page.getByRole('button', { name: 'Book' }).click()
await page.waitForTimeout(3200)
await page.screenshot({ path: 'screens/transaction-2c-draft/_smoke-2a-receipt.png', clip: await frameClip() })

// 2D: reserve → checkout slides up; X aborts the flow entirely
await page.goto('http://localhost:49488/#transaction-2d', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
box = await page.locator('[aria-roledescription="carousel"]').boundingBox()
await page.mouse.click(box.x + box.width / 2, box.y + 55)
await page.waitForTimeout(1400)
await page.getByRole('button', { name: 'Get reservation' }).click()
await page.waitForTimeout(1100)
await page.screenshot({ path: 'screens/transaction-2c-draft/_smoke-2d-checkout.png', clip: await frameClip() })
await page.getByRole('button', { name: 'Close checkout' }).click()
await page.waitForTimeout(1000)
await page.screenshot({ path: 'screens/transaction-2c-draft/_smoke-2d-closed.png', clip: await frameClip() })
console.log('done')
await browser.close()
