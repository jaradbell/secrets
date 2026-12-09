// Beat stills for 9H Plate Drop — absolute paths, no cwd traps.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = '/Users/jaradbell/Documents/Secrets.dev/screens/plate'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto('http://localhost:5173/#celebrations-9h')
await page.waitForSelector('#app-viewport')

const t0 = Date.now()
const beats = [
  [1000, '1-drop'], // plate mid-fall, tilted
  [1500, '2-wobble'], // landed, coin-settle wobbling
  [2900, '3-spin'], // windup, line drawing with comet
  [3650, '4-flare'], // plate flaring out through blur
  [4800, '5-badge'], // disc + glow + check drawn
  [6000, '6-rows'], // copy developed beneath
]
for (const [ms, name] of beats) {
  const wait = t0 + ms - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.locator('#app-viewport').screenshot({ path: `${OUT}/${name}.png` })
  console.log(name)
}

// Done → replay: the moment plays again from the top.
await page.getByRole('button', { name: 'Done' }).click()
await page.waitForTimeout(1500)
await page.locator('#app-viewport').screenshot({ path: `${OUT}/7-replay-drop.png` })
console.log('7-replay-drop')

await browser.close()
