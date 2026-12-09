import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const clip = async () => { const f = await page.locator('#app-viewport').boundingBox(); return { x: f.x, y: f.y, width: f.width, height: f.height } }
const shot = (name) => page.screenshot({ path: `screens/transaction-2f/${name}.png`, clip: null }).catch(() => {})

// ── 2F: the default-applied flow ──────────────────────────────────────
await page.goto('http://localhost:49488/#transaction-2f', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
await page.locator('[data-flight-card]').first().click()
await page.waitForTimeout(1000)
await page.getByText('Book this flight', { exact: true }).click()
await page.waitForTimeout(2200) // typing dots → draft card
await page.screenshot({ path: 'screens/transaction-2f/_df-1-draft.png', clip: await clip() })
// One-tap: the black Apple Pay go button on the summary face
await page.getByRole('button', { name: /Pay · \$/ }).click()
await page.waitForTimeout(700)
await page.screenshot({ path: 'screens/transaction-2f/_df-2-applepay-sheet.png', clip: await clip() })
await page.getByText('Confirm with Face ID').click()
await page.waitForTimeout(2600) // scan → done → booking bloom
await page.waitForTimeout(2500)
await page.screenshot({ path: 'screens/transaction-2f/_df-3-receipt.png', clip: await clip() })

// Also capture the Payment ledger row's change stop
await page.goto('http://localhost:49488/#transaction-2f', { waitUntil: 'networkidle' })
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
await page.locator('[data-flight-card]').first().click()
await page.waitForTimeout(1000)
await page.getByText('Book this flight', { exact: true }).click()
await page.waitForTimeout(2200)
await page.getByRole('button', { name: 'Change payment method' }).click()
await page.waitForTimeout(600)
await page.screenshot({ path: 'screens/transaction-2f/_df-4-change-lanes.png', clip: await clip() })

// ── 2E: the new save-as-default switch on the payment face ────────────
await page.goto('http://localhost:49488/#transaction-2e', { waitUntil: 'networkidle' })
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
await page.locator('[data-flight-card]').first().click()
await page.waitForTimeout(1000)
await page.getByText('Book this flight', { exact: true }).click()
await page.waitForTimeout(2200)
await page.getByText('Continue to payment', { exact: true }).click()
await page.waitForTimeout(600)
await page.getByRole('switch').click()
await page.waitForTimeout(400)
await page.screenshot({ path: 'screens/transaction-2f/_df-5-2e-switch.png', clip: await clip() })
await browser.close()
console.log('done')
