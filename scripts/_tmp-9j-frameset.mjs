// 9J: every prepared bag frame for one shell color, on the receipt's
// surface color, plus how much of each frame is still the reference red.
//   node scripts/_tmp-9j-frameset.mjs <hex> <out>
import { chromium } from 'playwright-core'
const color = process.argv[2] ?? '#FFC60B'
const out = process.argv[3] ?? 'screens/9j-frameset-a.png'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 6 * 360, height: 4 * 328 }, deviceScaleFactor: 1 })
await page.goto('http://localhost:5188/')
const stats = await page.evaluate(async ([color, bg]) => {
  const m = await import('/src/components/transaction/celebrations/suitcaseArt.ts')
  const art = await m.loadSuitcaseArt(color)
  document.body.innerHTML = ''
  document.body.style.cssText = 'margin:0;background:' + bg + ';display:flex;flex-wrap:wrap'
  const stats = []
  art.frames.forEach((f, i) => {
    const c = document.createElement('canvas')
    c.width = f.width
    c.height = f.height
    c.style.cssText = 'width:360px;height:328px'
    const g = c.getContext('2d')
    g.drawImage(f, 0, 0)
    const d = g.getImageData(0, 0, f.width, f.height).data
    let red = 0
    let shell = 0
    let sr = 0, sg = 0, sb = 0
    for (let p = 0; p < d.length; p += 4) {
      if (d[p + 3] < 200) continue
      const r = d[p], gg = d[p + 1], b = d[p + 2]
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b)
      if (mx < 60 || (mx - mn) / mx < 0.35) continue
      shell++
      sr += r; sg += gg; sb += b
      if (r === mx && gg < r * 0.45 && b < r * 0.45) red++
    }
    stats.push([i, shell, red, Math.round(sr / shell), Math.round(sg / shell), Math.round(sb / shell)])
    document.body.appendChild(c)
  })
  return stats
}, [color, process.env.BG ?? '#17141b'])
console.log('frame, colored px, still-red px, mean rgb')
console.log(stats.map((s) => s.join(' ')).join('\n'))
await page.screenshot({ path: out })
await browser.close()
