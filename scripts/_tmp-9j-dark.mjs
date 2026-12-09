// 9J: where a bag frame is darker than a key level (painted magenta), to
// choose the matte's threshold.
//   node scripts/_tmp-9j-dark.mjs [tile=35] [levels=8,14,20,26] [out]
import { chromium } from 'playwright-core'
const tile = Number(process.argv[2] ?? 35)
const levels = (process.argv[3] ?? '8,14,20,26').split(',').map(Number)
const out = process.argv[4] ?? 'screens/9j-dark-a.png'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 2400, height: 700 }, deviceScaleFactor: 1 })
await page.goto('http://localhost:5188/')
const stats = await page.evaluate(
  async ({ tile, levels }) => {
    const img = new Image()
    img.src = '/suitcase/bag-frames.jpg'
    await img.decode()
    const W = 558
    const H = 508
    document.body.innerHTML = ''
    document.body.style.cssText = 'margin:0;background:#333;display:flex;gap:4px'
    const stats = []
    for (const k of levels) {
      const c = document.createElement('canvas')
      c.width = W
      c.height = H
      const g = c.getContext('2d')
      g.drawImage(img, (tile % 6) * W, Math.floor(tile / 6) * H, W, H, 0, 0, W, H)
      const d = g.getImageData(0, 0, W, H)
      let n = 0
      for (let i = 0; i < d.data.length; i += 4) {
        if (Math.max(d.data[i], d.data[i + 1], d.data[i + 2]) < k) {
          d.data[i] = 255
          d.data[i + 1] = 0
          d.data[i + 2] = 255
          n++
        }
      }
      g.putImageData(d, 0, 0)
      document.body.appendChild(c)
      stats.push([k, n])
    }
    return stats
  },
  { tile, levels },
)
console.log(JSON.stringify(stats))
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: levels.length * 562, height: 508 } })
await browser.close()
