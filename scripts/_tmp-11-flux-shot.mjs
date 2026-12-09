// Flux (particle-field direction) across the key stages, both themes.
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const OUT = 'screens/atom'
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1480, height: 950 } })

async function shot(id, name, waitMs, prep) {
  await page.goto(`http://localhost:5173/#${id}`)
  await page.evaluate(() => localStorage.setItem('atom-character', 'flux'))
  await page.reload()
  await page.waitForTimeout(400)
  if (prep) await prep()
  await page.waitForTimeout(waitMs)
  await page.screenshot({ path: `${OUT}/flux-${name}.png` })
  console.log(`flux-${name}.png`)
}

await shot('atom-character-hero', 'hero-light', 2500)
await shot('atom-character-hero', 'hero-dark', 2200, async () => {
  await page.click('text=Dark')
  await page.waitForTimeout(900)
})
await shot('atom-character-playground', 'playground', 2500)
await shot('atom-character-logo', 'logo-settled', 3600)

await browser.close()
