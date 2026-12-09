// 9J: zoom into a case still with a fine grid, to read coordinates.
//   node scripts/_tmp-9j-zoom.mjs <name> <x0> <y0> <x1> <y1> [zoom=3] [poly "x,y x,y ..."]
import { chromium } from 'playwright-core'

const [name, x0, y0, x1, y1] = process.argv.slice(2, 7)
const zoom = Number(process.argv[7] ?? 3)
const poly = process.argv[8] ?? ''
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1800, height: 1400 }, deviceScaleFactor: 1 })
await page.goto('http://localhost:5188/')
await page.evaluate(
  async ({ name, x0, y0, x1, y1, zoom, poly }) => {
    const img = new Image()
    img.src = `/suitcase/${name}.jpg`
    await img.decode()
    const c = document.createElement('canvas')
    c.width = (x1 - x0) * zoom
    c.height = (y1 - y0) * zoom
    const g = c.getContext('2d')
    g.imageSmoothingEnabled = false
    g.drawImage(img, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height)
    g.font = '11px monospace'
    for (let v = Math.ceil(x0 / 10) * 10; v < x1; v += 10) {
      g.strokeStyle = v % 50 ? 'rgba(0,255,255,.12)' : 'rgba(0,255,255,.5)'
      g.beginPath(); g.moveTo((v - x0) * zoom, 0); g.lineTo((v - x0) * zoom, c.height); g.stroke()
      if (v % 50 === 0) { g.fillStyle = '#0f0'; g.fillText(String(v), (v - x0) * zoom + 2, 11) }
    }
    for (let v = Math.ceil(y0 / 10) * 10; v < y1; v += 10) {
      g.strokeStyle = v % 50 ? 'rgba(0,255,255,.12)' : 'rgba(0,255,255,.5)'
      g.beginPath(); g.moveTo(0, (v - y0) * zoom); g.lineTo(c.width, (v - y0) * zoom); g.stroke()
      if (v % 50 === 0) { g.fillStyle = '#0f0'; g.fillText(String(v), 2, (v - y0) * zoom + 11) }
    }
    if (poly) {
      g.strokeStyle = '#ff0'
      g.lineWidth = 2
      g.beginPath()
      poly.split(' ').forEach((p, i) => {
        const [x, y] = p.split(',').map(Number)
        if (i === 0) g.moveTo((x - x0) * zoom, (y - y0) * zoom)
        else g.lineTo((x - x0) * zoom, (y - y0) * zoom)
      })
      g.stroke()
    }
    document.body.innerHTML = ''
    document.body.style.cssText = 'margin:0;background:#333'
    document.body.appendChild(c)
  },
  { name, x0: +x0, y0: +y0, x1: +x1, y1: +y1, zoom, poly },
)
await (await page.$('canvas')).screenshot({ path: `screens/9j-zoom-${process.argv[9] ?? "a"}.png` })
await browser.close()
