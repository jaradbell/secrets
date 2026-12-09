// Screenshot harness for the 6D ATOM splash.
import { chromium } from 'playwright-core'

const BASE = 'http://localhost:5173/#atom-splash'
const OUT = 'screens/splash'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })

await page.goto(BASE)
// Sample the sequence; times approximate ms-from-mount plus load slack.
const marks = [
  [500, 's1-birth'],
  [1300, 's2-cluster'],
  [2450, 's3-split'],
  [3400, 's4-word'],
  [4700, 's5-gather'],
  [5900, 's6-loader'],
  [7500, 's7-dot'],
  [8050, 's8-reveal-mid'],
  [9300, 's9-home'],
]
let prev = 0
for (const [t, name] of marks) {
  await page.waitForTimeout(t - prev)
  prev = t
  await page.screenshot({ path: `${OUT}/${name}.png` })
}
await browser.close()
console.log('done')
