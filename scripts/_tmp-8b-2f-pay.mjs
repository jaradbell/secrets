import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => { const f = await page.locator('#app-viewport').boundingBox(); return { x: f.x, y: f.y, width: f.width, height: f.height } }

await page.goto('http://localhost:49488/#list-results-8b', { waitUntil: 'networkidle' })
await page.waitForTimeout(1600)
await page.locator('[data-place-card]').first().click()
await page.waitForTimeout(1100)

await page.screenshot({ path: 'screens/list-results-8b/_2f-details.png', clip: await frameClip() })
const chip = page.getByText('Get reservation', { exact: true }).first()
await chip.waitFor({ state: 'visible', timeout: 5000 })

// One plain tap — the whole booking; no checkout sheet, no $ anywhere.
await chip.click()
await page.waitForTimeout(700)
console.log('checkout sheet after tap (want 0):', await page.getByText('Confirm reservation', { exact: true }).count())

await page.getByText('Reservation confirmed').first().waitFor({ state: 'attached', timeout: 15000 })
await page.waitForTimeout(7000)
await page.screenshot({ path: 'screens/list-results-8b/_2f-receipt.png', clip: await frameClip() })

const receiptText = await page.locator('#app-viewport').innerText()
console.log('receipt mentions $ or Paid (want none):', /\$|Paid/.test(receiptText) ? 'FOUND: ' + receiptText.match(/.*(\$|Paid).*/g) : 'none')

await browser.close()
