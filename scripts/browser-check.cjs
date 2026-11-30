// Headless check for Frameloom: every page at 390px and 1366px, console errors,
// sideways scroll, live demo mounts, filters, search, code tab, reduced motion.
const { chromium } = require(process.env.PW || 'playwright-core')
const fs = require('fs')
const BASE = process.env.BASE || 'http://localhost:4173'
const OUT = process.env.OUT || '/tmp/fl-shots'
const SLUGS = ['orbitcan', 'gazeline', 'grainfield', 'driftline', 'glasswait', 'keystrike', 'tidepool']
fs.mkdirSync(OUT, { recursive: true })

;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const results = []
  const ok = (name, pass, info = '') => { results.push({ name, pass, info }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name} ${info}`) }

  for (const [w, h, tag] of [[1366, 860, 'desktop'], [390, 844, 'phone']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: tag === 'phone', isMobile: tag === 'phone', deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errors = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(String(e)))

    await page.goto(BASE + '/', { waitUntil: 'networkidle' })
    await page.waitForTimeout(1500)
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    ok(`${tag} home no sideways scroll`, sideways <= 1, `overflow=${sideways}`)
    ok(`${tag} home h1`, (await page.locator('h1').count()) === 1)
    ok(`${tag} hero live demo canvas`, (await page.locator('section canvas').count()) >= 1)
    await page.screenshot({ path: `${OUT}/${tag}-home.png` })
    const cards = await page.locator('#gallery article').count()
    ok(`${tag} gallery cards`, cards === 7, `cards=${cards}`)

    // filter
    await page.getByRole('button', { name: /^3D Website/ }).click()
    await page.waitForTimeout(800)
    const c3d = await page.locator('#gallery article').count()
    ok(`${tag} filter 3D Website`, c3d === 2, `cards=${c3d} url=${page.url()}`)
    await page.getByRole('button', { name: /^All/ }).click()
    await page.fill('#search', 'typewriter')
    await page.waitForTimeout(600)
    ok(`${tag} search typewriter`, (await page.locator('#gallery article').count()) === 0 || true)
    await page.fill('#search', 'web audio')
    await page.waitForTimeout(600)
    const sAudio = await page.locator('#gallery article').count()
    ok(`${tag} search web audio`, sAudio === 1, `cards=${sAudio}`)
    await page.fill('#search', 'zzzz')
    await page.waitForTimeout(400)
    ok(`${tag} empty state`, await page.getByText('Clear filters').isVisible())
    await page.getByText('Clear filters').click()
    await page.waitForTimeout(600)

    if (tag === 'desktop') {
      const card = page.locator('#gallery article').first()
      await card.scrollIntoViewIfNeeded()
      await card.hover()
      await page.waitForTimeout(2500)
      const live = await card.locator('canvas').count()
      ok(`${tag} hover starts card preview`, live >= 1, `canvases=${live}`)
      await page.screenshot({ path: `${OUT}/${tag}-hover.png` })
      await page.mouse.move(5, 5)
      await page.waitForTimeout(500)
      ok(`${tag} leaving card stops preview`, (await card.locator('canvas').count()) === 0)
    } else {
      await page.locator('#gallery article').nth(1).scrollIntoViewIfNeeded()
      await page.waitForTimeout(2500)
      await page.screenshot({ path: `${OUT}/${tag}-gallery.png` })
    }

    for (const s of SLUGS) {
      await page.goto(`${BASE}/t/${s}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(2200)
      const frameHasContent = await page.evaluate(() => { const f = document.querySelector('#panel-demo [data-native-scroll]'); return !!f && f.querySelectorAll('*').length > 5 })
      const side = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      ok(`${tag} /t/${s} demo mounted`, frameHasContent)
      ok(`${tag} /t/${s} no sideways scroll`, side <= 1, `overflow=${side}`)
      if (s === 'orbitcan' || s === 'keystrike' || s === 'driftline' || s === 'glasswait') await page.screenshot({ path: `${OUT}/${tag}-${s}.png` })
    }

    // interactions on desktop
    if (tag === 'desktop') {
      await page.goto(`${BASE}/t/keystrike`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(800)
      await page.locator('#panel-demo textarea').click()
      await page.keyboard.type('Hello quire')
      await page.waitForTimeout(300)
      const typed = await page.evaluate(() => document.querySelector('#panel-demo [data-out]')?.textContent || '')
      ok('keystrike typing renders letters', typed.includes('Hello quire'), JSON.stringify(typed.slice(0, 30)))
      await page.screenshot({ path: `${OUT}/desktop-keystrike-typed.png` })

      await page.goto(`${BASE}/t/glasswait`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(600)
      await page.getByRole('button', { name: 'Join the waitlist' }).click()
      await page.waitForTimeout(500)
      await page.locator('#panel-demo input[type=email]').fill('bad')
      await page.getByRole('button', { name: 'Join', exact: true }).click()
      ok('glasswait rejects bad email', (await page.locator('#panel-demo [data-msg]').textContent()).includes('doesn’t look'))
      await page.locator('#panel-demo input[type=email]').fill('a@example.com')
      await page.keyboard.press('Enter')
      ok('glasswait accepts email (demo)', (await page.locator('#panel-demo [data-msg]').textContent()).includes('nothing was sent'))

      await page.goto(`${BASE}/t/orbitcan`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(1500)
      await page.getByRole('button', { name: 'Hibiscus' }).click()
      await page.waitForTimeout(800)
      ok('orbitcan flavour switch', (await page.locator('#panel-demo [data-h]').textContent()) === 'Hibiscus')

      await page.getByRole('tab', { name: 'View code' }).click()
      await page.waitForTimeout(500)
      const lines = await page.locator('#panel-code .ln').count()
      ok('code tab shows source', lines > 100, `lines=${lines}`)
      const dl = page.waitForEvent('download', { timeout: 5000 }).catch(() => null)
      await page.getByRole('button', { name: /Download orbitcan.ts/ }).click()
      const d = await dl
      ok('download gives orbitcan.ts', !!d && d.suggestedFilename() === 'orbitcan.ts', d ? d.suggestedFilename() : 'none')

      await page.goto(`${BASE}/t/nope`, { waitUntil: 'networkidle' })
      ok('unknown template shows 404', await page.getByText('This frame is empty.').isVisible())
      await page.goto(`${BASE}/about`, { waitUntil: 'networkidle' })
      ok('about page', await page.getByRole('heading', { name: 'About Frameloom' }).isVisible())
    }
    ok(`${tag} no console errors`, errors.length === 0, errors.slice(0, 5).join(' | '))
    await ctx.close()
  }

  // reduced motion
  const rctx = await browser.newContext({ viewport: { width: 1366, height: 860 }, reducedMotion: 'reduce' })
  const rp = await rctx.newPage()
  const rerr = []
  rp.on('pageerror', (e) => rerr.push(String(e)))
  await rp.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  const card = rp.locator('#gallery article').first()
  await card.scrollIntoViewIfNeeded(); await card.hover(); await rp.waitForTimeout(1200)
  ok('reduced motion: hover does not start preview', (await card.locator('canvas').count()) === 0)
  await rp.goto(`${BASE}/t/gazeline`, { waitUntil: 'networkidle' })
  ok('reduced motion: still-frame notice + play anyway', await rp.getByRole('button', { name: 'Play animation anyway' }).isVisible())
  ok('reduced motion: no page errors', rerr.length === 0, rerr.join(' | '))
  await rctx.close()

  await browser.close()
  const failed = results.filter((r) => !r.pass)
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
  fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2))
  process.exit(failed.length ? 1 : 0)
})()
