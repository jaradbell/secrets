import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
await page.goto('http://localhost:49488/#transaction-2f', { waitUntil: 'networkidle' })
await page.waitForTimeout(1600)
const info = await page.evaluate(() => {
  const card = document.querySelector('[data-flight-card]')
  const r = card.getBoundingClientRect()
  const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  const chain = []
  let n = el
  while (n && chain.length < 6) { chain.push(`${n.tagName}.${n.className?.toString?.().slice(0, 90)}`); n = n.parentElement }
  const overlays = [...document.querySelectorAll('.z-50')].map((o) => ({
    cls: o.className.toString().slice(0, 120),
    html: o.outerHTML.slice(0, 200),
  }))
  return { hitChain: chain, overlays }
})
console.log(JSON.stringify(info, null, 2))
await page.screenshot({ path: 'screens/transaction-2f/_dbg.png' })
await browser.close()
