// 9J: record one run as video (what plays at real speed), then cut it
// into frames with ffmpeg.
//   node scripts/_tmp-9j-video.mjs [provider] [outDir]
import { chromium } from 'playwright-core'
import { mkdirSync, rmSync, readdirSync, renameSync } from 'node:fs'
const provider = process.argv[2] ?? 'expedia'
const dir = process.argv[3] ?? `screens/9j-video-${provider}`
rmSync(dir, { recursive: true, force: true })
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({
  viewport: { width: 1200, height: 950 },
  recordVideo: { dir, size: { width: 1200, height: 950 } },
})
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('pageerror:', e.message))
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()))
await page.goto('http://localhost:5188/#celebrations-9j')
if (provider !== 'expedia') {
  await page.waitForSelector('#celebration-suitcase-provider')
  await page.waitForTimeout(6500)
  await page.selectOption('#celebration-suitcase-provider', provider)
}
await page.getByText('Booking confirmed').waitFor({ state: 'attached' })
await page.waitForTimeout(6500)
await ctx.close()
await browser.close()
const file = readdirSync(dir).find((f) => f.endsWith('.webm'))
renameSync(`${dir}/${file}`, `${dir}/run.webm`)
console.log(`${dir}/run.webm`)
