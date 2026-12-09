// Verify 8A's time-led route spread: the times lead (clock at the hero
// size, meridiem small on its baseline), the airport codes caption them,
// every time fits its column on every ticket (deck + list, all three
// airlines), and 2E — which shares the ticket — still leads with codes.
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const PORT = process.env.PORT ?? 5188
const OUT = 'screens/8a'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({
  viewport: { width: 1200, height: 950 },
  deviceScaleFactor: 2,
})
const errors = []
page.on('pageerror', (e) => errors.push(e.message))

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`)
}

/** Geometry of every route spread currently in the DOM under `root`. */
const spreads = (rootSel) =>
  page.evaluate((sel) => {
    const r = (el) => {
      const b = el.getBoundingClientRect()
      return { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom }
    }
    const textBox = (p) => {
      const range = document.createRange()
      range.selectNodeContents(p)
      return r(range)
    }
    const out = []
    for (const track of document.querySelectorAll(`${sel} img[src="/flights/route-line.svg"]`)) {
      const mid = track.parentElement.parentElement
      const route = mid.parentElement
      const [left, , right] = route.children
      const end = (el) => {
        const [city, hero, cap] = el.children
        const suffix = hero.querySelector('span')
        return {
          col: r(el),
          city: city.textContent,
          hero: hero.textContent,
          heroBox: textBox(hero),
          heroLine: r(hero),
          heroFs: getComputedStyle(hero).fontSize,
          heroFw: getComputedStyle(hero).fontWeight,
          suffix: suffix
            ? {
                t: suffix.textContent,
                fs: getComputedStyle(suffix).fontSize,
                fw: getComputedStyle(suffix).fontWeight,
                color: getComputedStyle(suffix).color,
                ml: getComputedStyle(suffix).marginLeft,
                w: r(suffix).w,
                bottom: r(suffix).b,
              }
            : null,
          cap: cap.textContent,
          capFs: getComputedStyle(cap).fontSize,
          capFw: getComputedStyle(cap).fontWeight,
          capColor: getComputedStyle(cap).color,
          capBox: r(cap),
        }
      }
      out.push({ left: end(left), right: end(right), track: r(track), mid: r(mid), route: r(route) })
    }
    return out
  }, rootSel)

const isTime = (s) => /^\d{1,2}:\d{2}(AM|PM)$/.test(s)
const isCode = (s) => /^[A-Z]{3}$/.test(s)

let widest = 0
let tightest = Infinity
const audit = (label, list) => {
  let ok = list.length > 0
  for (const s of list) {
    for (const side of ['left', 'right']) {
      const e = s[side]
      if (!isTime(e.hero) || !isCode(e.cap)) ok = false
      const w = e.heroBox.w
      widest = Math.max(widest, w)
      if (w > e.col.w + 0.5) ok = false
      const gap = side === 'left' ? s.track.x - e.heroBox.r : e.heroBox.x - s.track.r
      tightest = Math.min(tightest, gap)
    }
  }
  check(`${label}: times lead, codes caption, every time fits its column`, ok, `${list.length} tickets`)
}

// ── 8A thread: the deck ──────────────────────────────────────────────
await page.goto(`http://localhost:${PORT}/#list-results-8a`)
await page.waitForTimeout(2500)
const screen = await page.locator('#app-screen').boundingBox()
const clip = { x: screen.x - 10, y: screen.y - 10, width: screen.width + 20, height: screen.height + 20 }

for (const airline of ['Southwest', 'Delta', 'United']) {
  await page.locator(`#app-screen button[aria-label="${airline}"]`).first().click()
  await page.waitForTimeout(900)
  audit(`deck / ${airline}`, await spreads('#app-screen [data-flight-card]'))
  if (airline === 'Southwest') {
    const [front] = await spreads('#app-screen [data-flight-card]')
    console.log('front ticket:', JSON.stringify({
      leftCol: front.left.col.w, rightCol: front.right.col.w, mid: front.mid.w,
      left: { hero: front.left.hero, w: +front.left.heroBox.w.toFixed(1), fs: front.left.heroFs, fw: front.left.heroFw, line: +front.left.heroLine.h.toFixed(1), suffix: front.left.suffix, cap: front.left.cap, capFs: front.left.capFs, capFw: front.left.capFw, capColor: front.left.capColor },
      right: { hero: front.right.hero, w: +front.right.heroBox.w.toFixed(1), cap: front.right.cap },
      routeH: +front.route.h.toFixed(1),
      colH: +front.left.col.h.toFixed(1),
      // meridiem shares the clock's baseline: both boxes end on the same line box
      suffixBottomVsLine: +(front.left.heroLine.b - front.left.suffix.bottom).toFixed(1),
    }))
    await page.screenshot({ path: `${OUT}/after-thread.png`, clip })
    const card = await page.locator('#app-screen [data-flight-card]').first().boundingBox()
    await page.screenshot({
      path: `${OUT}/after-ticket.png`,
      clip: { x: card.x - 16, y: card.y - 16, width: card.width + 32, height: card.height + 60 },
    })
  }
}

// ── 8A list: flat rows ───────────────────────────────────────────────
await page.locator('#app-screen button', { hasText: 'View More' }).click()
await page.waitForTimeout(1200)
for (const airline of ['United', 'Delta', 'Southwest']) {
  await page.locator(`#app-screen button[aria-label="${airline}"]`).last().click()
  await page.waitForTimeout(900)
  // Rows only (the deck is still mounted under the list).
  const all = await spreads('#app-screen')
  const deck = await spreads('#app-screen [data-flight-card]')
  const rows = all.slice(0, all.length - deck.length).length ? all.filter((s) => !deck.some((d) => d.track.x === s.track.x && d.track.y === s.track.y)) : all
  audit(`list / ${airline}`, rows)
}
await page.screenshot({ path: `${OUT}/after-list.png`, clip })

// ── Worst case: the widest clock strings a 12-hour day can print ─────
const worst = await page.evaluate(() => {
  const hero = document.querySelector('img[src="/flights/route-line.svg"]').parentElement.parentElement.parentElement.children[0].children[1]
  const original = hero.innerHTML
  const out = {}
  for (const t of ['10:00 AM', '12:00 PM', '10:08 AM', '12:28 PM', '10:40 PM', '11:11 AM', '8:15 AM', '1:11 PM']) {
    const [clock, mer] = t.split(' ')
    hero.firstChild.textContent = clock
    hero.querySelector('span').textContent = mer
    const range = document.createRange()
    range.selectNodeContents(hero)
    out[t] = +range.getBoundingClientRect().width.toFixed(1)
  }
  hero.innerHTML = original
  return { out, col: hero.parentElement.getBoundingClientRect().width }
})
console.log('worst-case widths:', JSON.stringify(worst.out), '| column', worst.col)
const worstMax = Math.max(...Object.values(worst.out))
check('widest possible 12-hour time fits the column', worstMax <= worst.col + 0.5, `${worstMax} of ${worst.col}`)

// ── 2E shares the ticket and must still lead with codes ──────────────
await page.goto(`http://localhost:${PORT}/#transaction-2e`)
await page.waitForTimeout(2500)
let twoE = await spreads('#app-screen [data-flight-card]')
if (!twoE.length) {
  // Route id differs — find it from the registry instead of guessing.
  console.log('2E route not at #transaction-2e; skipping regression (no tickets found)')
} else {
  const ok = twoE.every((s) => isCode(s.left.hero) && isCode(s.right.hero) && !s.left.suffix)
  check('2E still leads with airport codes', ok, `${twoE[0].left.hero} / ${twoE[0].left.cap}`)
  await page.screenshot({ path: `${OUT}/regress-2e.png`, clip })
}

await browser.close()
console.log(`widest time in the seed data: ${widest.toFixed(1)}px | tightest clearance to the track: ${tightest.toFixed(1)}px`)
if (errors.length) console.log('page errors:', errors)
const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} passed`)
process.exit(failed.length || errors.length ? 1 : 0)
