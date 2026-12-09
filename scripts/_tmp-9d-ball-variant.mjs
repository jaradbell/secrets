import { chromium } from 'playwright-core'
import fs from 'node:fs'

const OUT = 'screens/celebrations-9d'
fs.mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
})
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
page.on('console', (m) => {
  if (m.type() === 'error') console.log('[console]', m.text())
})
const frameClip = async () => {
  // Another session's WIP file can flash the HMR overlay — not ours; drop it.
  await page.evaluate(() => document.querySelector('vite-error-overlay')?.remove())
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}

await page.goto('http://localhost:49488/#celebrations-9d', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)

// Full harness shot: the receipt plus the new dropdown chrome.
await page.screenshot({ path: `${OUT}/_var-harness.png` })

const shoot = async (tag) => {
  const t0 = Date.now()
  const beats = [
    [0.85, 'falling'],
    [1.0, 'impact'],
    [1.18, 'rebound-apex'],
    [1.36, 'second-impact'],
    [1.6, 'settling'],
    [2.6, 'spin-line'],
    [4.6, 'badge'],
  ]
  for (const [at, label] of beats) {
    const wait = t0 + at * 1000 - Date.now()
    if (wait > 0) await page.waitForTimeout(wait)
    await page.screenshot({
      path: `${OUT}/_var-${tag}-${String(at).replace('.', '_')}-${label}.png`,
      clip: await frameClip(),
    })
  }
}

// Switch to the Basketball variant — remounts, the act plays from the top.
await page.selectOption('#celebration-ball', 'basketball')
await shoot('basketball')

// And back to the shipped make, to confirm the default still plays.
await page.selectOption('#celebration-ball', 'make')
await shoot('make')

console.log('done')
await browser.close()
