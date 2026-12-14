// 9O: every prepared morph frame for one shell color on a background.
//   node scripts/_tmp-9o-frames.mjs <hex> <bg> <out>
import { chromium } from 'playwright-core'
const color = process.argv[2] ?? '#FFC60B'
const bg = process.argv[3] ?? '#FFC60B'
const out = process.argv[4] ?? 'screens/celebrations/9o-frames.png'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 10 * 196, height: 4 * 220 }, deviceScaleFactor: 1 })
await page.goto('http://localhost:5188/')
const ms = await page.evaluate(async ([color, bg]) => {
  const m = await import('/src/components/transaction/celebrations/suitcaseArt.ts')
  const t0 = performance.now()
  const art = await m.loadSuitcaseMorph(color)
  const ms = performance.now() - t0
  document.body.innerHTML = ''
  document.body.style.cssText = 'margin:0;background:' + bg + ';display:flex;flex-wrap:wrap'
  art.frames.forEach((f) => {
    const c = document.createElement('canvas')
    c.width = f.width
    c.height = f.height
    c.style.cssText = 'width:196px;height:220px'
    c.getContext('2d').drawImage(f, 0, 0)
    document.body.appendChild(c)
  })
  return ms
}, [color, bg])
console.log('prepared in ms', Math.round(ms))
await page.screenshot({ path: out })
await browser.close()
