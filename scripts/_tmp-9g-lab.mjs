// Beat stills for the 9G restaurant celebration lab — every option,
// three beats each (mid-act, reveal, resting badge + rows).
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = '/Users/jaradbell/Documents/Secrets.dev/screens/rest-lab'
mkdirSync(OUT, { recursive: true })

const VARIANTS = [
  ['bell', [1400, 2300, 2700, 3600, 5200]],
  ['candle', [1500, 2400, 3000, 3600, 5200]],
  ['cheers', [1600, 2450, 2900, 3700, 5300]],
  ['seal', [1400, 1900, 2300, 3000, 4800]],
  ['reserved', [1500, 2300, 2900, 3500, 5200]],
  ['match', [1600, 2150, 2700, 3600, 5200]],
  ['napkin', [1600, 2500, 2800, 3300, 5000]],
]

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto('http://localhost:5173/#celebrations-9g')
await page.waitForSelector('#app-viewport')
await page.waitForSelector('#celebration-picker')

for (const [id, beats] of VARIANTS) {
  await page.selectOption('#celebration-picker', id)
  const t0 = Date.now()
  for (const ms of beats) {
    const wait = t0 + ms - Date.now()
    if (wait > 0) await page.waitForTimeout(wait)
    await page
      .locator('#app-viewport')
      .screenshot({ path: `${OUT}/${id}-${ms}.png` })
  }
  console.log(id)
}

await browser.close()
