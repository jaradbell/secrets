// Beat stills for the Dumbwaiter act — the acting beats this time.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = '/Users/jaradbell/Documents/Secrets.dev/screens/rest-lab'
mkdirSync(OUT, { recursive: true })

const BEATS = [
  ['rest', 1900],
  ['startle', 2250],
  ['peer', 2380],
  ['dive', 2580],
  ['hole', 2850],
  ['apex', 3300],
  ['land', 3600],
  ['wobble', 3780],
  ['final', 5000],
]

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 })
await page.goto('http://localhost:5173/#celebrations-9g')
await page.waitForSelector('#app-viewport')
await page.waitForSelector('#celebration-picker')
await page.selectOption('#celebration-picker', 'dumbwaiter')
const t0 = Date.now()
for (const [name, ms] of BEATS) {
  const wait = t0 + ms - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.locator('#app-viewport').screenshot({ path: `${OUT}/dw-${name}.png` })
  console.log(name)
}
await browser.close()
