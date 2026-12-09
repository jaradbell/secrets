// Frame sequences of the idle ACTS: Quark's hop, Drip's melt.
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const OUT = 'screens/atom'
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 900, height: 950 } })

async function seq(char, marks) {
  await page.goto('http://localhost:5173/#atom-character-hero')
  await page.evaluate((c) => localStorage.setItem('atom-character', c), char)
  await page.reload()
  let at = 0
  for (const m of marks) {
    await page.waitForTimeout((m - at) * 1000)
    at = m
    await page.screenshot({
      path: `${OUT}/${char}-act-${m.toFixed(1)}s.png`,
      clip: { x: 230, y: 30, width: 440, height: 500 },
    })
    console.log(`${char}-act-${m.toFixed(1)}s.png`)
  }
}

// Hop period 2.9s: crouch ~.2, air ~1.1, land ~1.9 within a cycle.
await seq('quark', [3.1, 3.5, 4.1, 4.9])
// Melt period 7.5s: melt window ~3.8s–6.6s.
await seq('drip', [1.5, 4.6, 5.3, 6.9])

await browser.close()
