// Beat stills for the Grand Opening celebration (9G lab).
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = '/Users/jaradbell/Documents/Secrets.dev/screens/rest-lab'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto('http://localhost:5173/#celebrations-9g')
await page.waitForSelector('#celebration-picker')
await page.selectOption('#celebration-picker', 'grand')

const t0 = Date.now()
const beats = [
  [1450, 'interior-rise'], // the furnished interior rising into place
  [1900, 'shell-drop'], // the building shell dropping on
  [2350, 'roof-slide'], // roof mid-slide from the top-left
  [2850, 'seat-squash'], // roof landed, building taking the impact
  [3150, 'props'], // trees and menu board dropping in
  [3800, 'lights-on'], // the miniature warming, sidewalk glow
  [4300, 'neon'], // the rooftop neon check igniting
  [5400, 'rows'], // copy developed
]
for (const [ms, name] of beats) {
  const wait = t0 + ms - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.locator('#app-viewport').screenshot({ path: `${OUT}/grand-${name}.png` })
  console.log(name)
}
await browser.close()
