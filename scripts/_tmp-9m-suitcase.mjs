// 9M / 9N (PROTO=9n) — the trip-packed suitcase endings: a contact
// sheet of one run. The run plays at real speed while the browser's screencast is
// recorded; each frame carries its own timestamp, so the still labelled
// 3.80 is the frame that was on screen closest to 3.80 s.
//   node scripts/_tmp-9m-suitcase.mjs [provider=expedia] [trip=beach] [nights=4] [times]
//   COLS sets the sheet's columns; OUT its path.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const provider = process.argv[2] ?? 'expedia'
const trip = process.argv[3] ?? 'beach'
const nights = process.argv[4] ?? '4'
const times = (process.argv[5] ?? '1.5,2.2,2.8,3.2,3.4,3.55,3.65,3.72,3.8,3.95,4.2,4.4,4.55,4.7,4.9,6.2')
  .split(',')
  .map(Number)
const cols = Number(process.env.COLS ?? 8)
const dir = 'screens/celebrations'
mkdirSync(dir, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({
  viewport: { width: 760, height: 950 },
  deviceScaleFactor: 1,
})
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
// The run's clock starts when the receipt mounts: note that moment (as
// wall-clock time) each time a new label appears.
await page.addInitScript(() => {
  let last = null
  const look = () => {
    const now =
      [...document.querySelectorAll('p')].find((p) => p.textContent === 'Booking confirmed') ?? null
    if (now && now !== last) window.__t0 = performance.timeOrigin + performance.now()
    last = now
  }
  new MutationObserver(look).observe(document, { childList: true, subtree: true })
})
const proto = process.env.PROTO ?? '9m'
await page.goto(`http://localhost:5188/#celebrations-${proto}`)
const label = page.getByText('Booking confirmed')
const pick = async (id, value) => {
  if ((await page.inputValue(id)) === value) return
  await label.waitFor({ state: 'attached' })
  await page.selectOption(id, value)
  await page.waitForTimeout(300)
}
await page.waitForSelector('#celebration-suitcase-provider')
await pick('#celebration-suitcase-provider', provider)
await pick('#celebration-suitcase-trip', trip)
await pick('#celebration-suitcase-nights', nights)
await label.waitFor({ state: 'attached' })
// Let the first run finish (the art is cut by now), then replay it
// under the screencast.
await page.waitForTimeout(7200)
const box = await label.evaluate((el) => {
  let n = el
  while (n.parentElement && !(n.className?.includes?.('z-50') && n.className.includes('inset-0')))
    n = n.parentElement
  const r = n.getBoundingClientRect()
  return { x: r.x, y: r.y, width: r.width, height: r.height }
})
const cdp = await page.context().newCDPSession(page)
const frames = []
cdp.on('Page.screencastFrame', (f) => {
  frames.push({ at: f.metadata.timestamp * 1000, data: f.data })
  cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {})
})
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 })
await page.getByRole('button', { name: 'Done' }).click()
await page.waitForTimeout(Math.max(...times) * 1000 + 500)
await cdp.send('Page.stopScreencast')
const t0 = await page.evaluate(() => window.__t0)
const run = frames.map((f) => ({ t: (f.at - t0) / 1000, data: f.data })).filter((f) => f.t > 0)
const gaps = run.slice(1).map((f, i) => f.t - run[i].t)
console.log(
  'frames',
  run.length,
  'median gap ms',
  (gaps.sort((a, b) => a - b)[gaps.length >> 1] * 1000).toFixed(0),
)
const shots = times.map((t) => {
  const f = run.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a))
  return { want: t, at: f.t, data: f.data }
})
console.log('shown', shots.map((s) => s.at.toFixed(2)).join(' '))
console.log('errors', errors.length, errors.slice(0, 4))

const W = 240
const k = W / box.width
const sheet = await browser.newPage({
  viewport: { width: cols * (W + 8) + 8, height: 600 },
  deviceScaleFactor: 1.25,
})
await sheet.setContent(
  `<body style="margin:0;padding:8px;background:#333;display:grid;grid-template-columns:repeat(${cols},${W}px);gap:8px;font:13px monospace;color:#fff">${shots
    .map(
      (s) =>
        `<div><div style="width:${W}px;height:${box.height * k}px;overflow:hidden;position:relative;border-radius:14px"><img style="position:absolute;left:${-box.x * k}px;top:${-box.y * k}px;width:${760 * k}px" src="data:image/jpeg;base64,${s.data}"></div><div>${s.at.toFixed(2)}s</div></div>`,
    )
    .join('')}</body>`,
)
await sheet.waitForTimeout(400)
const out = process.env.OUT ?? `${dir}/${process.env.PROTO ?? '9m'}-${provider}-${trip}-${nights}-${Date.now() % 100000}.png`
await sheet.screenshot({ path: out, fullPage: true })
await browser.close()
console.log(out)
