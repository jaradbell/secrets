// Screenshot harness for the Provider Experience Studio prototype (reworked).
import { chromium } from 'playwright-core'

const BASE = 'http://localhost:5199/#studio'
const OUT = 'screens/studio'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1600, height: 950 } })

const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` })

await page.goto(BASE)
await page.waitForTimeout(2200)
await shot('r1-graph')

// Select the stay detail node → inspector
await page.click('[data-node-id="stay-detail"]', { position: { x: 60, y: 14 } })
await page.waitForTimeout(600)
await shot('r2-graph-inspector')

// Open the surface builder
await page.dblclick('[data-node-id="stay-detail"]', { position: { x: 60, y: 14 } })
await page.waitForTimeout(1000)
await shot('r3-surface-builder')

// Ownership overlay in builder
await page.click('button:has-text("Ownership regions")')
await page.waitForTimeout(500)
await shot('r4-surface-overlay')

// Select the About region from the structure list
await page.click('aside button:has-text("About this place")')
await page.waitForTimeout(500)
await shot('r5-region-selected')

// AI prompt
await page.click('input[aria-label="Ask AI to build or change this experience"]')
await page.fill(
  'input[aria-label="Ask AI to build or change this experience"]',
  'Make imagery the dominant element.',
)
await page.keyboard.press('Enter')
await page.waitForTimeout(2200)
await shot('r6-ai-applied')

// Preview mode — the real thread
await page.click('nav button:has-text("Preview")')
await page.waitForTimeout(1800)
await shot('r7-preview-results')

// Ownership overlay in preview
await page.click('button:has-text("Show ownership regions")')
await page.waitForTimeout(600)
await shot('r8-preview-overlay')
await page.click('button:has-text("Hide ownership regions")')
await page.waitForTimeout(400)

// Tap the front stay card → clip-morph into the detail
await page.click('[data-stay-card="ab-1"]')
await page.waitForTimeout(1100)
await shot('r9-preview-detail')

// Reserve → Apple Pay
await page.click('button:has-text("Reserve now")')
await page.waitForTimeout(900)
await shot('r10-payment')

// Face ID
await page.click('button:has-text("Confirm with Face ID")')
await page.waitForTimeout(2600)
await shot('r11-confirmation')

// Done → keepsake in the thread
await page.click('button:has-text("Done")')
await page.waitForTimeout(1600)
await shot('r12-trip-keepsake')

// Back to results, compare across marketplaces
await page.click('nav button:has-text("Graph")')
await page.waitForTimeout(600)
await page.click('nav button:has-text("Preview")')
await page.waitForTimeout(1500)
await page.click('button:has-text("Compare across marketplaces")')
await page.waitForTimeout(1100)
await shot('r13-compare')

// Ecosystem
await page.click('nav button:has-text("Ecosystem")')
await page.waitForTimeout(1200)
await shot('r14-ecosystem')

// Objects panel
await page.click('header button:has-text("Objects")')
await page.waitForTimeout(900)
await shot('r15-objects')
await page.click('[aria-label="Close objects panel"]')
await page.waitForTimeout(600)

// + Add menu
await page.click('header button:has-text("Add")')
await page.waitForTimeout(500)
await shot('r16-add-menu')
await page.keyboard.press('Escape')
await page.click('[aria-label="Close add menu"]').catch(() => {})
await page.waitForTimeout(300)

// Onboarding
await page.click('header button:has-text("New Property")')
await page.waitForTimeout(800)
await shot('r17-onboarding')
await page.click('button:has-text("Try the demo")')
await page.waitForTimeout(3200)
await shot('r18-analysis')
await page.waitForTimeout(3600)
await shot('r19-after-onboarding')

await browser.close()
console.log('done')
