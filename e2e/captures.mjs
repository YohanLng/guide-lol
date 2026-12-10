// Captures rapides : node e2e/captures.mjs <url-de-base> <dossier>
import { createRequire } from 'node:module'
const { chromium, devices } = createRequire(import.meta.url)('playwright')
const base = process.argv[2] ?? 'http://localhost:4173/'
const dossier = process.argv[3] ?? 'e2e/captures'
const pages = (process.argv[4] ?? "").split(',').filter(Boolean).length ? process.argv[4].split(',') : ['', '#/guides/fizz', '#/guides/ahri/matchups/Zed', '#/carte/fosse-baron', '#/catalogue', '#/progression', '#/dictionnaire/freeze', '#/progression/macro']
const b = await chromium.launch()
for (const [nom, ctx] of [['pc', { viewport: { width: 1360, height: 900 } }], ['mobile', devices['iPhone 13']]]) {
  const c = await b.newContext(ctx)
  const p = await c.newPage()
  const erreurs = []
  p.on('pageerror', (e) => erreurs.push(e.message))
  p.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()))
  for (const h of pages) {
    await p.goto(base + h)
    await p.waitForTimeout(400)
    await p.screenshot({ path: `${dossier}/${nom}-${h.replace(/[#/]+/g, '_') || 'accueil'}.png`, fullPage: false })
  }
  console.log(nom, 'erreurs:', erreurs.length ? erreurs : 'aucune')
  await c.close()
}
await b.close()
