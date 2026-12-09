// Verify the veil's liquid pulse: sample backdrop-filter + mask waterline
// over a long hold — values must vary frame to frame.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
})
const ctx = await browser.newContext({ viewport: { width: 1200, height: 950 } })
await ctx.grantPermissions(['microphone'], { origin: 'http://localhost:5173' })
const page = await ctx.newPage()

await page.goto('http://localhost:5173/#secrets-demo')
await page.waitForTimeout(2500)

const veilStyle = () =>
  page.evaluate(() => {
    const els = [...document.querySelectorAll('div[aria-hidden="true"]')]
    const veil = els.find((el) => {
      const s = getComputedStyle(el)
      return s.position === 'absolute' && s.zIndex === '34'
    })
    if (!veil) return null
    const s = getComputedStyle(veil)
    return {
      blur: s.backdropFilter,
      mask: s.maskImage.slice(0, 90),
      opacity: s.opacity,
    }
  })

const orb = page.locator('button[aria-label="Hold or tap to speak"]')
const ob = await orb.boundingBox()
await page.mouse.move(ob.x + ob.width / 2, ob.y + ob.height / 2)
await page.mouse.down()

const samples = []
for (let i = 0; i < 10; i++) {
  await page.waitForTimeout(350)
  samples.push(await veilStyle())
}
await page.screenshot({ path: 'screens/dial/p1-pulse-hold.png' })
await page.mouse.up()
await page.waitForTimeout(800)

for (const [i, s] of samples.entries()) console.log(i, JSON.stringify(s))

const blurs = samples.map((s) => parseFloat(s?.blur?.match(/blur\(([\d.]+)px\)/)?.[1] ?? '0'))
const masks = new Set(samples.map((s) => s?.mask))
console.log('blur range:', Math.min(...blurs).toFixed(1), '→', Math.max(...blurs).toFixed(1))
console.log('distinct waterlines:', masks.size, 'of', samples.length)

await ctx.close()
await browser.close()
