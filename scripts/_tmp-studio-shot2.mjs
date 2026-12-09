// Composer mutations + keepsake re-verify.
import { chromium } from 'playwright-core'

const BASE = 'http://localhost:5199/#studio'
const OUT = 'screens/studio'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1600, height: 950 } })
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` })
const prompt = async (text) => {
  await page.click('input[aria-label="Ask AI to build or change this experience"]')
  await page.fill('input[aria-label="Ask AI to build or change this experience"]', text)
  await page.keyboard.press('Enter')
  await page.waitForTimeout(2400)
}

await page.goto(BASE)
await page.waitForTimeout(2200)

await prompt('Add an Airbnb assistant that answers stay questions.')
await shot('r20-agent-added')

await prompt('Add a compact result for quick glances.')
await shot('r21-compact-added')

await prompt('Add a watch surface for the trip.')
await page.click('button:has-text("Fit")')
await page.waitForTimeout(800)
await shot('r22-watch-fit')

// Keepsake re-verify
await page.reload()
await page.waitForTimeout(2000)
await page.click('nav button:has-text("Preview")')
await page.waitForTimeout(1600)
await page.click('[data-stay-card="ab-1"]')
await page.waitForTimeout(1100)
await page.click('button:has-text("Reserve now")')
await page.waitForTimeout(900)
await page.click('button:has-text("Confirm with Face ID")')
await page.waitForTimeout(2600)
await page.click('button:has-text("Done")')
await page.waitForTimeout(2200)
await shot('r23-keepsake-fixed')

await browser.close()
console.log('done')
