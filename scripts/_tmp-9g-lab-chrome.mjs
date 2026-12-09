// The lab's harness chrome + the shipped acts: full-page shots of the
// default (plate), the wine option, and the dropdown open state.
import { chromium } from 'playwright-core'

const OUT = '/Users/jaradbell/Documents/Secrets.dev/screens/rest-lab'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto('http://localhost:5173/#celebrations-9g')
await page.waitForSelector('#celebration-picker')
await page.waitForTimeout(5000)
await page.screenshot({ path: `${OUT}/chrome-plate-default.png` })

await page.selectOption('#celebration-picker', 'wine')
await page.waitForTimeout(4600)
await page.screenshot({ path: `${OUT}/chrome-wine.png` })

await browser.close()
console.log('done')
