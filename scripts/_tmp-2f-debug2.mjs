import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } })
await page.goto('http://localhost:49488/#transaction-2f', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
try {
  await page.locator('[data-flight-card]').first().click({ timeout: 5000 })
  console.log('click OK')
} catch {
  const dump = await page.evaluate(() => {
    const els = [...document.querySelectorAll('div.z-50')]
    return els.map((e) => e.outerHTML.slice(0, 400))
  })
  console.log('INTERCEPTED. z-50 overlays:')
  console.log(JSON.stringify(dump, null, 2))
  await page.screenshot({ path: 'screens/transaction-2f/_dbg2.png' })
}
await browser.close()
