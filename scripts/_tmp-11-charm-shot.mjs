// Screenshot pass: Charm (the magician sibling) — flame-crest
// silhouette on light/dark, plus the conjure trick's beats on the
// playground (idle cycle T = 7.4s; mount ≈ reload + 400ms settle).
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const BASE = 'http://localhost:5173'
const OUT = 'screens/atom'
fs.mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1480, height: 950 } })

async function shot(char, id, name, waitMs, prep) {
  await page.goto(`${BASE}/#${id}`)
  await page.evaluate((c) => localStorage.setItem('atom-character', c), char)
  await page.reload()
  await page.waitForTimeout(400)
  if (prep) await prep()
  await page.waitForTimeout(waitMs)
  await page.screenshot({ path: `${OUT}/${char}-${name}.png` })
  console.log(`${char}-${name}.png`)
}

await shot('charm', 'atom-character-hero', 'hero-light', 1400)
await shot('charm', 'atom-character-hero', 'hero-dark', 1400, async () => {
  await page.click('text=Dark')
  await page.waitForTimeout(900)
})
// The trick: draw ~2.2-3.1s · swallowed ~3.5-4.1s · emerge pop ~4.3-5s · squint ~5.2s
await shot('charm', 'atom-character-playground', 'trick-draw', 2700)
await shot('charm', 'atom-character-playground', 'trick-held', 3700)
await shot('charm', 'atom-character-playground', 'trick-emerge', 4500)
await shot('charm', 'atom-character-playground', 'trick-squint', 5200)

await browser.close()
