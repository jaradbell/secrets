// Beat stills for the Last Sip cocktail celebration (9G lab).
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = '/Users/jaradbell/Documents/Secrets.dev/screens/rest-lab'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto('http://localhost:5173/#celebrations-9g')
await page.waitForSelector('#celebration-picker')
await page.selectOption('#celebration-picker', 'sip')

const t0 = Date.now()
const beats = [
  [1300, 'slide'], // glass sliding in, pour sloshing
  [1900, 'settled'], // at rest, swirl
  [2250, 'straw'], // straw falling / plunk
  [2950, 'sip'], // level draining
  [3450, 'empty'], // empty, straw leaving
  [3850, 'tipping'], // mid-presentation
  [4450, 'rim'], // top-down rim, ring drawing
  [4950, 'flare'], // flare out
  [5600, 'badge'], // disc + check
  [7000, 'rows'], // copy developed
]
for (const [ms, name] of beats) {
  const wait = t0 + ms - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.locator('#app-viewport').screenshot({ path: `${OUT}/sip-${name}.png` })
  console.log(name)
}
await browser.close()
