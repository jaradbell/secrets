// One-off: scrub THE dust speck from plate-empty.jpg. Targeted — the
// photo's soft corner sheen must not be touched. The speck sits at
// ~(512, 116) in the 1024px frame (measured from the rendered crop);
// find the brightest pixel in a small search window around that, fill
// with the surrounding glaze average, feathered.
import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync } from 'node:fs'

const FILE = 'public/clean-plate/plate-empty.jpg'
const b64 = readFileSync(FILE).toString('base64')

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage()
const out = await page.evaluate(async (b64) => {
  const img = new Image()
  img.src = 'data:image/jpeg;base64,' + b64
  await img.decode()
  const W = img.naturalWidth
  const H = img.naturalHeight
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  g.drawImage(img, 0, 0)
  const d = g.getImageData(0, 0, W, H)
  const px = d.data
  // search window around the measured location
  let bx = 0, by = 0, bl = -1
  for (let y = 66; y < 166; y++) {
    for (let x = 462; x < 562; x++) {
      const i = (y * W + x) * 4
      const lum = Math.max(px[i], px[i + 1], px[i + 2])
      if (lum > bl) { bl = lum; bx = x; by = y }
    }
  }
  // fill with the average of a ring well outside the speck
  const R = 22
  let r = 0, gg = 0, bb = 0, n = 0
  for (let a = 0; a < 64; a++) {
    const ang = (a / 64) * Math.PI * 2
    const sx = Math.round(bx + Math.cos(ang) * (R + 16))
    const sy = Math.round(by + Math.sin(ang) * (R + 16))
    const i = (sy * W + sx) * 4
    r += px[i]; gg += px[i + 1]; bb += px[i + 2]; n++
  }
  g.filter = 'blur(8px)'
  g.fillStyle = `rgb(${r / n | 0},${gg / n | 0},${bb / n | 0})`
  g.beginPath()
  g.arc(bx, by, R, 0, Math.PI * 2)
  g.fill()
  g.filter = 'none'
  return { bx, by, bl, data: c.toDataURL('image/jpeg', 0.93).split(',')[1] }
}, b64)
await browser.close()

console.log(`speck at (${out.bx}, ${out.by}) lum ${out.bl}`)
writeFileSync(FILE, Buffer.from(out.data, 'base64'))
console.log('patched', FILE)
