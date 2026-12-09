// Screenshot pass: Presto (the hooded cloak spirit) — light + dark
// hero, the idle bow beat (cycle 9s: flourish ~6.5-7.3s, bow ~7.3-8.5s),
// and the success bow.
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

await shot('presto', 'atom-character-hero', 'hero-light', 2000)
await shot('presto', 'atom-character-hero', 'hero-dark', 2000, async () => {
  await page.waitForTimeout(800)
  await page.click('text=Dark')
  await page.waitForTimeout(900)
})
await shot('presto', 'atom-character-playground', 'idle-flourish', 6700)
await shot('presto', 'atom-character-playground', 'idle-bow', 7700)
await shot('presto', 'atom-character-playground', 'success-bow', 2800, async () => {
  await page.waitForTimeout(1200)
  await page.click('text=Success')
  await page.waitForTimeout(900)
})

await browser.close()
