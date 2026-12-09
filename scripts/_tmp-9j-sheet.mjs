// Contact sheet of 9J stills: node scripts/_tmp-9j-sheet.mjs <provider> [cols=5] [out]
import { chromium } from 'playwright-core'
import { readdirSync, readFileSync } from 'node:fs'

const provider = process.argv[2] ?? 'expedia'
const cols = Number(process.argv[3] ?? 5)
const out = process.argv[4] ?? `screens/celebrations/9j-${provider}-sheet.png`
const dir = 'screens/celebrations'
const files = readdirSync(dir)
  .filter((f) => f.startsWith(`9j-${provider}-`) && /-\d+\.\d+\.png$/.test(f))
  .sort((a, b) => parseFloat(a.match(/-(\d+\.\d+)\.png$/)[1]) - parseFloat(b.match(/-(\d+\.\d+)\.png$/)[1]))
const W = 300
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: cols * (W + 8) + 8, height: 600 }, deviceScaleFactor: 1 })
const html = `<body style="margin:0;padding:8px;background:#333;display:grid;grid-template-columns:repeat(${cols},${W}px);gap:8px;font:12px monospace;color:#fff">${files
  .map(
    (f) =>
      `<div><img style="width:${W}px;display:block" src="data:image/png;base64,${readFileSync(`${dir}/${f}`).toString('base64')}"><div>${f.match(/-(\d+\.\d+)\.png$/)[1]}s</div></div>`,
  )
  .join('')}</body>`
await page.setContent(html)
await page.waitForTimeout(300)
await page.screenshot({ path: out, fullPage: true })
await browser.close()
console.log(out, files.length)
