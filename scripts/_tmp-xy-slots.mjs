// Smoke xy's three vertical slots: Landing, Create, Connect.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })
const OUT = 'screens/xy-slots'
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` })

await page.goto('http://localhost:5173/#secrets-demo-menu')
await page.waitForTimeout(2000)
await shot('1-landing')

// The notch rail's dashes page the stack.
await page.locator('button[aria-label="New project"]').click()
await page.waitForTimeout(900)
await shot('2-create')

await page.locator('button[aria-label="Connect apps"]').click()
await page.waitForTimeout(900)
await shot('3-connect')

await page.locator('button[aria-label="Home"]').click()
await page.waitForTimeout(900)
await shot('4-back-landing')

await browser.close()
console.log('done')
