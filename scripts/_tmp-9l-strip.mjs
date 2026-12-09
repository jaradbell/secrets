// 9L — the reveal, frame by frame, on a faked clock: time only moves when
// this script steps it, so the frames land on their timestamps however
// busy the machine is. JS-driven motion (the cloth shader, framer's
// transforms) follows the faked clock; WAAPI animations (framer's
// opacity/filter) are paused and scrubbed to the same time.
// Usage: node scripts/_tmp-9l-strip.mjs [CODE] [fromMs] [toMs] [stepMs] [provider]
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const code = process.argv[2] ?? 'LAX'
const from = Number(process.argv[3] ?? 1300)
const to = Number(process.argv[4] ?? 4700)
const step = Number(process.argv[5] ?? 100)
const provider = process.argv[6] ?? 'hotels'
const tag = code.toLowerCase()
const dir = resolve(`screens/celebrations/9l-strip-${tag}`)
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 2 })
page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
await page.clock.install()
await page.goto('http://localhost:5188/#celebrations-9l')
await page.waitForSelector('#celebration-curtain-destination')
await page.waitForTimeout(800)
await page.clock.pauseAt(Date.now() + 5000)
// Remount on the stopped clock: the celebration's zero is now.
await page.selectOption('#celebration-curtain-provider', provider)
await page.selectOption('#celebration-curtain-destination', code === 'SFO' ? 'LAX' : 'SFO')
await page.selectOption('#celebration-curtain-destination', code)
const clip = { x: 400, y: 50, width: 400, height: 850 }
const scrub = (t) =>
  page.evaluate((ms) => {
    for (const a of document.getAnimations()) {
      a.pause()
      a.currentTime = ms
    }
  }, t)
let t = 0
const names = []
// Let the first frames run so every animation exists before scrubbing.
await page.clock.runFor(48)
t += 48
await scrub(t)
while (t < to) {
  const next = t < from ? Math.min(from, t + 250) : t + step
  await page.clock.runFor(next - t)
  t = next
  await scrub(t)
  if (t >= from) {
    const name = `${String(t).padStart(4, '0')}.jpg`
    await page.screenshot({ path: `${dir}/${name}`, clip, type: 'jpeg', quality: 88 })
    names.push([t, name])
  }
}
const html = `<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:6px;padding:6px;font:11px monospace;color:#fff">${names
  .map(([at, n]) => `<div><img src="${n}" width="160"><div>${at}ms</div></div>`)
  .join('')}</body>`
writeFileSync(`${dir}/index.html`, html)
const sheet = await browser.newPage({ viewport: { width: 1340, height: 900 } })
await sheet.goto('file://' + dir + '/index.html')
await sheet.screenshot({ path: `screens/celebrations/9l-${tag}-strip.png`, fullPage: true })
await browser.close()
console.log('frames', names.length)
