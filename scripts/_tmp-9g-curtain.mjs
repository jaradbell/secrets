/** 9G beat stills: dressed → reveal → check → rows, then Done replay. */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const OUT = 'screens/setting'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 920 } })

await page.goto('http://localhost:5173/#celebrations-9g')
const t0 = Date.now()
const shotAt = async (ms, name) => {
  const wait = ms - (Date.now() - t0)
  if (wait > 0) await page.waitForTimeout(wait)
  await page.locator('#app-viewport').screenshot({ path: `${OUT}/${name}.png` })
  console.log(name, 'at', Date.now() - t0, 'ms')
}

await shotAt(1700, '1-dressed')
await shotAt(2450, '2-reveal')
await shotAt(3000, '3-seated')
await shotAt(4100, '4-check')
await shotAt(5400, '5-rows')

// Done → the whole moment replays from the top.
await page.getByRole('button', { name: 'Done' }).click()
const r0 = Date.now()
await page.waitForTimeout(1500 - (Date.now() - r0))
await page.locator('#app-viewport').screenshot({ path: `${OUT}/6-replay-dressed.png` })
console.log('replay-dressed at', Date.now() - r0, 'ms after Done')

await browser.close()
