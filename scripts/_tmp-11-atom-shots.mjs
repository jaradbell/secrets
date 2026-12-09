// 11 — Atom character: hero, playground, splash beats, logo-reveal beats.
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 950 } })

// 11B hero — let the idle settle.
await page.goto('http://localhost:5173/#atom-character-hero')
await page.waitForTimeout(2500)
await page.screenshot({ path: 'screens/atom/11b-hero-light.png' })

// 11C playground — idle, then thinking (separated orbit).
await page.goto('http://localhost:5173/#atom-character-playground')
await page.waitForTimeout(2000)
await page.screenshot({ path: 'screens/atom/11c-playground-idle.png' })
await page.getByRole('button', { name: 'Thinking' }).click()
await page.waitForTimeout(2600)
await page.screenshot({ path: 'screens/atom/11c-playground-thinking.png' })
await page.getByRole('button', { name: 'Success' }).click()
await page.waitForTimeout(700)
await page.screenshot({ path: 'screens/atom/11c-playground-success.png' })

// 11A splash — birth beat, awake beat, reveal landing.
await page.goto('http://localhost:5173/#atom-character-splash')
await page.waitForTimeout(1200)
await page.screenshot({ path: 'screens/atom/11a-splash-birth.png' })
await page.waitForTimeout(1800)
await page.screenshot({ path: 'screens/atom/11a-splash-awake.png' })
await page.waitForTimeout(2500)
await page.screenshot({ path: 'screens/atom/11a-splash-landed.png' })

// 11D logo reveal — mark, goo, emerge midpoint, settled.
await page.goto('http://localhost:5173/#atom-character-logo')
await page.waitForTimeout(800)
await page.screenshot({ path: 'screens/atom/11d-logo-mark.png' })
await page.waitForTimeout(700)
await page.screenshot({ path: 'screens/atom/11d-logo-goo.png' })
await page.waitForTimeout(900)
await page.screenshot({ path: 'screens/atom/11d-logo-emerging.png' })
await page.waitForTimeout(2800)
await page.screenshot({ path: 'screens/atom/11d-logo-settled.png' })

await browser.close()
console.log('done')
