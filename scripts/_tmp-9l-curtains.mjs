// 9L — curtains: drawn, seam flare, parting, flooded, clear, settled.
// Usage: node scripts/_tmp-9l-curtains.mjs [CODE] [provider] [--reduced]
import { chromium } from 'playwright-core'
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const reduced = process.argv.includes('--reduced')
const code = args[0] ?? 'LAX'
const provider = args[1] ?? 'hotels'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({
  viewport: { width: 1200, height: 950 },
  deviceScaleFactor: 2,
  reducedMotion: reduced ? 'reduce' : 'no-preference',
})
page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()) })
await page.goto('http://localhost:5188/#celebrations-9l')
await page.waitForSelector('#celebration-curtain-destination')
await page.waitForTimeout(500)
// Remount so the clock starts now.
await page.selectOption('#celebration-curtain-provider', provider)
await page.selectOption('#celebration-curtain-destination', code === 'SFO' ? 'LAX' : 'SFO')
await page.selectOption('#celebration-curtain-destination', code)
const t0 = Date.now()
const full = { x: 400, y: 50, width: 400, height: 850 }
const win = full
const tag = `${code.toLowerCase()}${reduced ? '-reduced' : ''}`
const shots = reduced
  ? [['a', 1700, full], ['b', 3000, full]]
  : [
      ['a-drawn', 1450, win],
      ['b-flare', 1880, win],
      ['c-part', 2250, win],
      ['d-part2', 2550, win],
      ['e-flood', 2900, win],
      ['f-clear', 3700, full],
      ['g-settled', 5700, full],
    ]
for (const [name, at, clip] of shots) {
  await page.waitForTimeout(Math.max(0, at - (Date.now() - t0)))
  await page.screenshot({ path: `screens/celebrations/9l-${tag}-${name}.png`, clip })
}
await browser.close()
console.log('done')
