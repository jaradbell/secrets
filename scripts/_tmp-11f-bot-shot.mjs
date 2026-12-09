// Bot Maker: default bot, a few trait combos, dark shelf.
import { chromium } from 'playwright-core'
import fs from 'node:fs'

const OUT = 'screens/atom'
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1480, height: 950 } })

await page.goto('http://localhost:5173/#atom-bot-maker')
await page.waitForTimeout(2200)
await page.screenshot({ path: `${OUT}/bot-default.png` })
console.log('bot-default.png')

// Neon wrestler: finish neon, green, angry, zig, horns.
await page.click('button:text-is("neon")')
await page.click('button[aria-label="#3dff9c"]')
await page.click('button:text-is("angry")')
await page.click('button:text-is("zig")')
await page.click('button:text-is("horns")')
await page.waitForTimeout(1200)
await page.screenshot({ path: `${OUT}/bot-neon-wrestler.png` })
console.log('bot-neon-wrestler.png')

// Chrome zombie on the dark shelf.
await page.click('button:text-is("chrome")')
await page.click('button:text-is("x")')
await page.click('button:text-is("stitch")')
await page.click('button:text-is("antenna")')
await page.click('button:text-is("tall")')
await page.click('aside button:text-is("Dark")')
await page.waitForTimeout(1400)
await page.screenshot({ path: `${OUT}/bot-chrome-dark.png` })
console.log('bot-chrome-dark.png')

await browser.close()
