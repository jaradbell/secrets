import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(e.message))
await page.goto('http://localhost:5188/#celebrations-9j')
await page.getByText('Booking confirmed').waitFor({ state: 'attached', timeout: 15000 })
console.log('9J mounts; page errors:', errs.length, errs.slice(0, 3))
await browser.close()
