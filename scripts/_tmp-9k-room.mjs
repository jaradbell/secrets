// 9K — room arrival: door shut, reader green, mid-swing, open, settled.
// Usage: node scripts/_tmp-9k-room.mjs [hotelId]
import { chromium } from 'playwright-core'
const hotel = process.argv[2]
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 2 })
page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
await page.goto('http://localhost:5188/#celebrations-9k')
await page.waitForSelector('#celebration-room-hotel')
// Remount so the clock starts now, whichever hotel is asked for.
await page.waitForTimeout(400)
await page.selectOption('#celebration-room-hotel', hotel ?? 'hoxton')
if (!hotel) await page.selectOption('#celebration-room-hotel', 'figueroa')
const t0 = Date.now()
const full = { x: 400, y: 50, width: 400, height: 850 }
const door = { x: 480, y: 140, width: 240, height: 360 }
const tag = hotel ? `-${hotel}` : ''
const shots = [
  ['a-shut', 1800, door],
  ['b-green', 2130, door],
  ['c-lever', 2330, door],
  ['d-swing', 2750, door],
  ['e-swing2', 2950, door],
  ['f-open', 3600, full],
  ['g-settled', 5600, full],
]
for (const [name, at, clip] of shots) {
  await page.waitForTimeout(Math.max(0, at - (Date.now() - t0)))
  await page.screenshot({ path: `screens/celebrations/9k${tag}-${name}.png`, clip })
}
await browser.close()
console.log('done')
