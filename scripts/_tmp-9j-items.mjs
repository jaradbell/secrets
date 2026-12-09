// 9J: each cut-out piece of packing's size (px) and aspect.
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage()
await page.goto('http://localhost:5188/')
const out = await page.evaluate(async () => {
  const m = await import('/src/components/transaction/celebrations/suitcaseArt.ts')
  const art = await m.loadSuitcaseArt('#FFC60B')
  const rows = []
  for (const [id, src] of Object.entries(art.items)) {
    const img = new Image(); img.src = src; await img.decode()
    rows.push(`${id} ${img.naturalWidth}x${img.naturalHeight} h/w=${(img.naturalHeight / img.naturalWidth).toFixed(2)}`)
  }
  return rows
})
console.log(out.join('\n'))
await browser.close()
