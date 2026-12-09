// Beat stills for 9G Wine — absolute paths, no cwd traps.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = '/Users/jaradbell/Documents/Secrets.dev/screens/wine'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto('http://localhost:5173/#celebrations-9g')
await page.waitForSelector('#app-viewport')

const t0 = Date.now()
const beats = [
  [1500, '1-set'], // bottle seated, cork crowning the neck
  [3150, '2-tremble'], // tension: shiver + cork creeping up
  [3480, '3a-launch'], // cork popping UP off the neck
  [3650, '3b-flight'], // over the apex, diving at the camera
  [4050, '4-land'], // plaque seated, ring sweeping, bottle dissolving
  [5200, '5-badge'], // medal + glow + check drawn
  [6300, '6-rows'], // copy developed beneath
]
for (const [ms, name] of beats) {
  const wait = t0 + ms - Date.now()
  if (wait > 0) await page.waitForTimeout(wait)
  await page.locator('#app-viewport').screenshot({ path: `${OUT}/${name}.png` })
  console.log(name)
}

// Done → replay: the moment plays again from the top.
await page.getByRole('button', { name: 'Done' }).click()
await page.waitForTimeout(1600)
await page.locator('#app-viewport').screenshot({ path: `${OUT}/7-replay-set.png` })
console.log('7-replay-set')

await browser.close()
