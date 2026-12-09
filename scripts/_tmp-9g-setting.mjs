// Beat stills for the Place Setting celebration (9G lab).
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = '/Users/jaradbell/Documents/Secrets.dev/screens/rest-lab'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto('http://localhost:5173/#celebrations-9g')
await page.waitForSelector('#celebration-picker')
await page.selectOption('#celebration-picker', 'setting')

const t0 = Date.now()
const beats = [
  [1250, 'fork-up'], // fork mid-launch
  [1500, 'knife-up'], // knife rising, fork settling
  [1750, 'plate-up'], // plate springing behind
  [2400, 'suspend'], // everything hanging
  [2850, 'morphing'], // utensils lying into check arms
  [3150, 'check'], // check drawing, ring closing
  [4100, 'badge'], // resting badge
  [5000, 'rows'], // copy developed
]
for (const [ms, name] of beats) {
  const wait = t0 + ms - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.locator('#app-viewport').screenshot({ path: `${OUT}/setting-${name}.png` })
  console.log(name)
}
await browser.close()
