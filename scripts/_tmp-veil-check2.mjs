// Verify the focus veil with computed styles + a real orb hold.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
})
const ctx = await browser.newContext({ viewport: { width: 1200, height: 950 } })
await ctx.grantPermissions(['microphone'], { origin: 'http://localhost:5173' })
const page = await ctx.newPage()
const shot = (name) => page.screenshot({ path: `screens/dial/${name}.png` })

const veilState = () =>
  page.evaluate(() => {
    const els = [...document.querySelectorAll('#app-screen div')]
    const veil = els.find((el) => el.style.maskImage?.includes('to top') && el.style.background?.includes('252'))
    if (!veil) return null
    const cs = getComputedStyle(veil)
    return { h: veil.getBoundingClientRect().height, opacity: cs.opacity, bf: cs.backdropFilter }
  })

await page.goto('http://localhost:5173/#secrets-demo')
await page.waitForTimeout(2500)
console.log('rest:', await veilState())

// Hold the utterance line → short veil.
const line = page.locator('button[aria-label^="Say"]')
const lb = await line.boundingBox()
await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2)
await page.mouse.down()
await page.waitForTimeout(800)
console.log('dial open:', await veilState())
await shot('v1-dial-veil')
await page.mouse.up() // sticky
await page.mouse.click(lb.x, lb.y - 300) // fold
await page.waitForTimeout(600)

// Hold the orb (by its resting aria-label) → tall veil.
const orb = page.locator('button[aria-label="Hold or tap to speak"]')
const ob = await orb.boundingBox()
console.log('orb at', ob)
await page.mouse.move(ob.x + ob.width / 2, ob.y + ob.height / 2)
await page.mouse.down()
await page.waitForTimeout(1000)
console.log('composer hold:', await veilState())
await shot('v2-composer-veil')
await page.mouse.up()
await page.waitForTimeout(800)
console.log('released:', await veilState())

await ctx.close()
await browser.close()
console.log('done')
