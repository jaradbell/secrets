// 9J: measure the case stills — subject bbox, the side handle's centroid
// (the alignment landmark), and a gridded sheet to read coordinates off.
import { chromium } from 'playwright-core'

const NAMES = (process.argv[2] ?? 'away-closed,away-ajar,away-mid,away-open').split(',')
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 2100, height: 2100 }, deviceScaleFactor: 1 })
page.on('pageerror', (e) => console.log('pageerror:', e.message))
await page.goto('http://localhost:5188/')
const out = await page.evaluate(async (names) => {
  const res = {}
  document.body.innerHTML = ''
  document.body.style.cssText = 'margin:0;background:#333;display:flex;flex-wrap:wrap;gap:8px'
  for (const name of names) {
    const img = new Image()
    img.src = `/suitcase/${name}.jpg`
    await img.decode()
    const W = img.naturalWidth
    const H = img.naturalHeight
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(img, 0, 0)
    const px = g.getImageData(0, 0, W, H).data
    const N = W * H
    const mx = (p) => Math.max(px[p * 4], px[p * 4 + 1], px[p * 4 + 2])
    const bg = new Uint8Array(N)
    const stack = []
    for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x)
    for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1)
    while (stack.length) {
      const p = stack.pop()
      if (bg[p] || mx(p) >= 26) continue
      bg[p] = 1
      const x = p % W
      if (x > 0) stack.push(p - 1)
      if (x < W - 1) stack.push(p + 1)
      if (p >= W) stack.push(p - W)
      if (p < N - W) stack.push(p + W)
    }
    let x0 = W, x1 = 0, y0 = H, y1 = 0
    let rs = 0, rv = 0, rn = 0
    for (let p = 0; p < N; p++) {
      if (bg[p]) continue
      const x = p % W, y = (p / W) | 0
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
      const r = px[p * 4], gg = px[p * 4 + 1], b = px[p * 4 + 2]
      const hi = Math.max(r, gg, b), lo = Math.min(r, gg, b)
      if (r === hi && hi > 60 && (hi - lo) / hi > 0.5 && Math.abs(gg - b) < 60) {
        rs += (hi - lo) / hi
        rv += hi / 255
        rn++
      }
    }
    // Dark, non-backdrop components (handle, wheels, zipper).
    const seen = new Uint8Array(N)
    const dark = (p) => !bg[p] && mx(p) < 70
    const comps = []
    for (let s = 0; s < N; s++) {
      if (seen[s] || !dark(s)) continue
      let n = 0, sx = 0, sy = 0, bx0 = W, bx1 = 0, by0 = H, by1 = 0
      stack.push(s)
      seen[s] = 1
      while (stack.length) {
        const p = stack.pop()
        const x = p % W, y = (p / W) | 0
        n++; sx += x; sy += y
        if (x < bx0) bx0 = x
        if (x > bx1) bx1 = x
        if (y < by0) by0 = y
        if (y > by1) by1 = y
        for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) {
          if (q < 0 || q >= N || seen[q] || !dark(q)) continue
          seen[q] = 1
          stack.push(q)
        }
      }
      if (n > 600) comps.push({ n, cx: +(sx / n).toFixed(1), cy: +(sy / n).toFixed(1), box: [bx0, by0, bx1, by1] })
    }
    res[name] = { box: [x0, y0, x1, y1], refS: +(rs / rn).toFixed(3), refV: +(rv / rn).toFixed(3), comps }
    // Gridded sheet.
    g.lineWidth = 1
    g.font = '11px monospace'
    for (let v = 0; v < W; v += 50) {
      g.strokeStyle = v % 100 ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.45)'
      g.beginPath(); g.moveTo(v, 0); g.lineTo(v, H); g.stroke()
      g.beginPath(); g.moveTo(0, v); g.lineTo(W, v); g.stroke()
      if (v % 100 === 0) {
        g.fillStyle = '#0f0'
        g.fillText(String(v), v + 2, 11)
        g.fillText(String(v), 2, v + 11)
      }
    }
    document.body.appendChild(c)
  }
  return res
}, NAMES)
for (const [k, v] of Object.entries(out)) {
  console.log(k, JSON.stringify({ box: v.box, refS: v.refS, refV: v.refV }))
  for (const c of v.comps) console.log('   ', JSON.stringify(c))
}
const cs = await page.$$('canvas')
for (let i = 0; i < cs.length; i++) await cs[i].screenshot({ path: `screens/9j-measure-${NAMES[i]}.png` })
await browser.close()
