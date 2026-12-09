// Screenshot pass: Aether (the veil) — dark + light hero, playground.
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

await shot('aether', 'atom-character-hero', 'hero-dark', 2200, async () => {
  await page.waitForTimeout(800)
  await page.click('text=Dark')
  await page.waitForTimeout(900)
})
await shot('aether', 'atom-character-hero', 'hero-light', 2200)
await shot('aether', 'atom-character-playground', 'playground-thinking', 2600, async () => {
  await page.click('text=Thinking')
})

await browser.close()
