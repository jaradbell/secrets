import { chromium } from 'playwright-core'
import fs from 'node:fs'

const OUT = 'screens/list-results-8b'
fs.mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
})
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
page.on('console', (m) => {
  if (m.type() === 'error') console.log('[console]', m.text())
})
const frameClip = async () => {
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}

const PROVIDERS = ['Yelp', 'Google Places', 'OpenTable']

await page.goto('http://localhost:49488/#list-results-8b', { waitUntil: 'networkidle' })
await page.waitForTimeout(1600)

for (const name of PROVIDERS) {
  const tag = name.toLowerCase().replace(' ', '-')

  // Source the deck from this provider, then open the first place.
  await page.getByRole('button', { name, exact: true }).first().click()
  await page.waitForTimeout(900)
  const card = page.locator('[data-place-card]').first()
  await card.click()
  await page.waitForTimeout(1100)

  // Hold "Get reservation" — the hold fills time+party, begin() books.
  const chip = await page.getByText('Get reservation', { exact: true }).first().boundingBox()
  await page.mouse.move(chip.x + chip.width / 2, chip.y + chip.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(650)
  await page.mouse.up()

  // Clock anchor: the receipt mounts with this text attached (opacity 0).
  await page.getByText('Reservation confirmed').first().waitFor({ state: 'attached', timeout: 15000 })
  const t0 = Date.now()
  const beats = [
    [0.95, 'launching'],
    [1.2, 'apex'],
    [1.5, 'falling'],
    [2.25, 'unrolling'],
    [2.75, 'check'],
    [3.4, 'draining'],
    [3.7, 'ink-hop'],
    [4.15, 'logo-drawing'],
    [5.3, 'settled'],
  ]
  for (const [at, label] of beats) {
    const wait = t0 + at * 1000 - Date.now()
    if (wait > 0) await page.waitForTimeout(wait)
    await page.screenshot({
      path: `${OUT}/_bb-${tag}-${String(at).replace('.', '_')}-${label}.png`,
      clip: await frameClip(),
    })
  }

  // Done → back to the thread for the next provider.
  await page.getByRole('button', { name: 'Done' }).click()
  await page.waitForTimeout(1400)
}

console.log('done')
await browser.close()
