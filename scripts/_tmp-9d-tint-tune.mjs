import { chromium } from 'playwright-core'
import fs from 'node:fs'

const OUT = 'screens/celebrations-9d'
fs.mkdirSync(OUT, { recursive: true })

/** A leather tone-curve: grayscale → shadow-expanding gamma → leather LUT.
    Shadows stay dark (the seams), mids go orange (the pebble detail
    spreads across the curve's steep part), highlights go warm cream. */
const svgGrade = (id, amplitude, exponent, lut) => `
<svg width="0" height="0" style="position:absolute">
  <filter id="${id}" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer>
      <feFuncR type="gamma" amplitude="${amplitude}" exponent="${exponent}" offset="0"/>
      <feFuncG type="gamma" amplitude="${amplitude}" exponent="${exponent}" offset="0"/>
      <feFuncB type="gamma" amplitude="${amplitude}" exponent="${exponent}" offset="0"/>
    </feComponentTransfer>
    <feComponentTransfer>
      <feFuncR type="table" tableValues="${lut[0]}"/>
      <feFuncG type="table" tableValues="${lut[1]}"/>
      <feFuncB type="table" tableValues="${lut[2]}"/>
    </feComponentTransfer>
  </filter>
</svg>`

const CANDIDATES = [
  // h: the shipped curve with the low stop halved — seams deep brown.
  [
    'h-darker',
    svgGrade('g-h', 1.55, 0.55, [
      '0.02 0.24 0.78 0.95 1',
      '0.01 0.10 0.40 0.62 0.88',
      '0.01 0.03 0.10 0.25 0.62',
    ]),
    'url(#g-h)',
  ],
  // i: low end dragged near black — seams read as ink.
  [
    'i-ink',
    svgGrade('g-i', 1.55, 0.55, [
      '0.01 0.16 0.76 0.95 1',
      '0 0.07 0.38 0.62 0.88',
      '0 0.02 0.09 0.25 0.62',
    ]),
    'url(#g-i)',
  ],
  // j: six stops — the dark floor held longer before the orange ramp.
  [
    'j-floor',
    svgGrade('g-j', 1.55, 0.55, [
      '0.01 0.10 0.55 0.85 0.96 1',
      '0 0.04 0.26 0.48 0.66 0.88',
      '0 0.01 0.07 0.14 0.28 0.62',
    ]),
    'url(#g-j)',
  ],
]

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
})
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
const frameClip = async () => {
  await page.evaluate(() => document.querySelector('vite-error-overlay')?.remove())
  const f = await page.locator('#app-viewport').boundingBox()
  return { x: f.x, y: f.y, width: f.width, height: f.height }
}

await page.goto('http://localhost:49488/#celebrations-9d', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)

for (const [tag, svg, filter] of CANDIDATES) {
  await page.selectOption('#celebration-ball', 'make')
  await page.selectOption('#celebration-ball', 'basketball')
  await page.waitForTimeout(2300)
  await page.evaluate(
    ([svgDef, f]) => {
      if (svgDef && !document.getElementById('tune-defs-' + f)) {
        document.body.insertAdjacentHTML('beforeend', svgDef)
      }
      const c = [...document.querySelectorAll('canvas')].find((el) =>
        el.className.includes('size-full'),
      )
      c.parentElement.style.filter = f
    },
    [svg, filter],
  )
  await page.waitForTimeout(150)
  await page.screenshot({ path: `${OUT}/_tint-${tag}.png`, clip: await frameClip() })
}

console.log('done')
await browser.close()
