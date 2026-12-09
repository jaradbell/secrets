import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}
const shot = async (name) => page.screenshot({ path: `screens/${name}.png`, clip: await frameClip() })

await page.goto('http://localhost:49488/#transaction-2e', { waitUntil: 'networkidle' })
await page.waitForTimeout(1800)

// Ticket → details → book → the draft appends in-thread.
await page.locator('[data-flight-card]').first().click()
await page.waitForTimeout(1400)
await page.getByRole('button', { name: 'Book this flight' }).click()
await page.waitForTimeout(2200)
await shot('_smoke-2e-draft')

// Flip to the payment face — folded card lane, whole face above the dock.
await page.getByRole('button', { name: 'Continue to payment' }).click()
await page.waitForTimeout(1200)
await shot('_smoke-2e-payment-folded')

// Unroll the card form — the face nudges itself clear of the dock.
await page.getByRole('button', { name: /or pay with card/i }).click()
await page.waitForTimeout(1400)
await shot('_smoke-2e-payment-unrolled')

// Fill the form — Pay lights up; the save prompt is the next stop.
await page.getByLabel('Card number').fill('4242 4242 4242 4242')
await page.getByLabel('Expiry date').fill('08/28')
await page.getByLabel('Security code').fill('313')
await page.waitForTimeout(400)
await shot('_smoke-2e-payment-filled')
await page.getByRole('button', { name: /^Pay \$/ }).click()
await page.waitForTimeout(900)
await shot('_smoke-2e-save-prompt')

console.log('done')
await browser.close()
