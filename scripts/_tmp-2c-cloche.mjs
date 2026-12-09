import { chromium } from 'playwright-core'
import fs from 'node:fs'

const OUT = 'screens/transaction-2c-draft'
fs.mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
})
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') console.log('[console]', m.text())
})
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}

await page.goto('http://localhost:49488/#transaction-2c', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
const box = await page.locator('[aria-roledescription="carousel"]').boundingBox()
await page.mouse.click(box.x + box.width / 2, box.y + 55)
await page.waitForTimeout(1200)
await page.getByRole('button', { name: 'Get reservation' }).click()
await page.waitForTimeout(1200)

// Hold the orb once — the scripted follow-ups fill remaining slots.
const orb = await page
  .locator('button[aria-label*="Voice"], button[aria-label*="hold"], button[aria-label*="speak"]')
  .last()
  .boundingBox()
if (orb) {
  await page.mouse.move(orb.x + orb.width / 2, orb.y + orb.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(900)
  await page.mouse.up()
  await page.waitForTimeout(2000)
}

await page.screenshot({ path: `${OUT}/_cloche-00-draft.png`, clip: await frameClip() })

const confirm = page.getByText('Confirm reservation', { exact: true })
await confirm.click({ timeout: 15000 })

// Clock anchor: the receipt mounts with this text attached (opacity 0).
await page.getByText('Reservation confirmed').waitFor({ state: 'attached', timeout: 15000 })
const t0 = Date.now()
const beats = [
  [1.3, 'set-descending'],
  [2.1, 'seated'],
  [3.2, 'pre-beat'],
  [3.5, 'lifting'],
  [3.8, 'light-spill'],
  [4.2, 'check'],
  [5.2, 'settled'],
]
for (const [at, name] of beats) {
  const wait = t0 + at * 1000 - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.screenshot({
    path: `${OUT}/_cloche-${String(at).replace('.', '_')}-${name}.png`,
    clip: await frameClip(),
  })
}
console.log('done')
await browser.close()
