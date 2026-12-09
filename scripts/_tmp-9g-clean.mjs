// Beat stills for the Clean Plate celebration (9G lab).
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = '/Users/jaradbell/Documents/Secrets.dev/screens/rest-lab'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto('http://localhost:5173/#celebrations-9g')
await page.waitForSelector('#celebration-picker')
await page.selectOption('#celebration-picker', 'clean')

const t0 = Date.now()
const beats = [
  [1500, 'plated'], // dish slid in, full
  [2350, 'bites1'], // mid-chomps
  [2850, 'bites2'], // nearly clean
  [3150, 'clean'], // empty plate
  [3650, 'fork'], // fork landed, bouncing
  [3900, 'rest'], // full stop on the plate
  [4400, 'stir'], // mid-lap
  [4900, 'morph'], // fork → check, ring drawing
  [5300, 'circle'], // plate fading, badge arriving
  [6200, 'badge'], // resting badge
  [7200, 'rows'], // copy developed
]
for (const [ms, name] of beats) {
  const wait = t0 + ms - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.locator('#app-viewport').screenshot({ path: `${OUT}/clean-${name}.png` })
  console.log(name)
}
await browser.close()
