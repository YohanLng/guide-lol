// Effets et habillage (aimant, halo, inclinaison, apparition, barre, ornements, mouvement réduit, mobile).
// Usage : NODE_PATH=$(npm root -g) node e2e/effets.mjs <url-de-base> <dossier-captures>
import { createRequire } from 'node:module'
const { chromium, devices } = createRequire(import.meta.url)('playwright')
const base = process.argv[2], dir = process.argv[3]
let ko = 0
const v = async (n, f) => { try { await f(); console.log('OK    ', n) } catch (e) { ko++; console.log('ÉCHEC ', n, '—', String(e.message).split('\n')[0]) } }
const ok = (c, m) => { if (!c) throw new Error(m) }
const b = await chromium.launch()
const erreurs = []
const suivre = (p) => { p.on('pageerror', e => erreurs.push(e.message)); p.on('console', m => m.type() === 'error' && erreurs.push(m.text())) }

// ---- Ordinateur
const ctx = await b.newContext({ viewport: { width: 1360, height: 860 }, deviceScaleFactor: 2 })
const p = await ctx.newPage(); suivre(p)
await p.goto(base); await p.waitForLoadState('networkidle')
await p.screenshot({ path: dir + '/pc-accueil.png' })
await v('Hero lisible dès le chargement (h1 opaque, pas d’état caché)', async () => {
  const o = await p.$eval('.heros h1', e => getComputedStyle(e).opacity); ok(o === '1', 'opacité ' + o)
  ok(await p.$eval('.heros', e => !e.closest('[data-apparition]')), 'hero dans une apparition')
})
await v('Apparition : sections sous le hero en attente puis visibles une fois', async () => {
  const etats = await p.$$eval('section.apparition', l => l.map(e => e.dataset.apparition)); ok(etats.length === 2, 'sections: ' + etats)
  for (let y = 0; y < 2000; y += 300) { await p.mouse.wheel(0, 300); await p.waitForTimeout(120) }
  await p.waitForTimeout(900)
  const apres = await p.$$eval('section.apparition', l => l.map(e => e.dataset.apparition)); ok(apres.every(x => x === 'vu'), 'après: ' + apres)
  const op = await p.$$eval('.apparition .grille > *', l => l.map(e => getComputedStyle(e).opacity)); ok(op.every(x => x === '1'), 'opacités ' + op)
  await p.mouse.wheel(0, -3000); await p.waitForTimeout(500)
  const re = await p.$$eval('section.apparition', l => l.map(e => e.dataset.apparition)); ok(re.every(x => x === 'vu'), 'rejoué: ' + re)
})
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300)
await v('Aimant : contenu suit le pointeur, ancre fixe, retour au centre', async () => {
  const a = p.locator('a.aimant.principal'); ok(await a.evaluate(e => e.classList.contains('aimant-actif')), 'non actif')
  const r0 = await a.boundingBox()
  await p.mouse.move(r0.x + r0.width - 20, r0.y + 10); await p.waitForTimeout(80); await p.mouse.move(r0.x + r0.width - 2, r0.y + 2); await p.waitForTimeout(250)
  const t = await a.locator('.aimant-contenu').evaluate(e => e.style.transform); ok(/translate3d\(\d/.test(t), 'transform ' + t)
  const r1 = await a.boundingBox(); ok(r1.x === r0.x && r1.y === r0.y, 'ancre a bougé')
  await p.screenshot({ path: dir + '/pc-aimant.png', clip: { x: r0.x - 40, y: r0.y - 30, width: 520, height: 110 } })
  await p.mouse.move(5, 500); await p.waitForTimeout(100)
  ok((await a.locator('.aimant-contenu').evaluate(e => e.style.transform)) === '', 'pas de retour')
})
await v('CTA « Commencer le parcours » cliqué au bord → progression', async () => {
  const r = await p.locator('a.aimant.principal').boundingBox()
  await p.mouse.click(r.x + 3, r.y + r.height / 2); await p.waitForTimeout(300)
  ok(p.url().includes('#/progression'), p.url()); await p.goBack(); await p.waitForTimeout(400)
})
await v('CTA « Voir les guides » → liste des guides', async () => {
  await p.locator('a.aimant:not(.principal)').click(); await p.waitForTimeout(300)
  ok(p.url().endsWith('#/guides'), p.url()); await p.goBack(); await p.waitForTimeout(400)
})
await v('Halo : visible au survol du hero, disparaît à la sortie, derrière le contenu', async () => {
  const h = await p.locator('.heros').boundingBox()
  await p.mouse.move(h.x + 200, h.y + 120); await p.mouse.move(h.x + 260, h.y + 140); await p.waitForTimeout(900)
  const s = await p.$eval('.heros', e => ({ c: e.classList.contains('halo-visible'), x: e.style.getPropertyValue('--halo-x'), pe: getComputedStyle(e, '::before').pointerEvents, z: getComputedStyle(e, '::before').zIndex }))
  ok(s.c && s.x && s.pe === 'none' && s.z === '-1', JSON.stringify(s))
  await p.screenshot({ path: dir + '/pc-halo.png' })
  await p.mouse.move(h.x + 200, h.y + h.height + 400); await p.waitForTimeout(100)
  ok(!(await p.$eval('.heros', e => e.classList.contains('halo-visible'))), 'reste visible')
})
await v('Carte du hero cliquable sous le halo (zone → page Carte)', async () => {
  await p.locator('.heros [data-zone="fosse-baron"]').first().click(); await p.waitForTimeout(400)
  ok(p.url().includes('#/carte/'), p.url()); await p.goBack(); await p.waitForTimeout(500)
})
await v('Inclinaison Fizz : s’incline, bouton favori séparé, lien ouvre le guide', async () => {
  const cadre = p.locator('.carte-champion[data-champion=fizz]'); await cadre.scrollIntoViewIfNeeded(); await p.waitForTimeout(700)
  const r = await cadre.boundingBox()
  await p.mouse.move(r.x + r.width * 0.8, r.y + r.height * 0.2); await p.mouse.move(r.x + r.width * 0.85, r.y + r.height * 0.15); await p.waitForTimeout(250)
  const rx = await cadre.evaluate(e => e.style.getPropertyValue('--rx')); ok(rx && rx !== '0.00deg', 'rx ' + rx)
  await p.screenshot({ path: dir + '/pc-tilt.png', clip: { x: r.x - 20, y: r.y - 20, width: Math.min(1300, r.width * 3 + 80), height: r.height + 40 } })
  const fav = cadre.locator('button.fav'); const avant = p.url()
  await fav.click(); await p.waitForTimeout(200)
  ok((await fav.getAttribute('aria-pressed')) === 'true' && p.url() === avant, 'favori ' + (await fav.getAttribute('aria-pressed')) + ' ' + p.url())
  await fav.click()
  await p.mouse.move(5, 5); await p.waitForTimeout(700)
  ok(!(await cadre.evaluate(e => e.classList.contains('incline'))), 'pas revenue au repos')
  await cadre.locator('a.tuile .carte-cat-nom').click(); await p.waitForTimeout(400); ok(p.url().includes('#/guides/fizz'), p.url())
})
await v('Fiche Fizz : barre sticky, ornements, onglets non masqués au défilement', async () => {
  await p.goto(base + '#/guides/fizz/matchups'); await p.waitForTimeout(600)
  await p.screenshot({ path: dir + '/pc-fizz.png' })
  await p.mouse.wheel(0, 1400); await p.waitForTimeout(700)
  const e = await p.locator('header.entete').boundingBox(); ok(Math.round(e.y) === 0, 'barre y=' + e.y)
  const o = await p.locator('nav.onglets').boundingBox(); ok(o.y >= e.height - 1, `onglets ${o.y} sous barre ${e.height}`)
  const bg = await p.$eval('header.entete', x => getComputedStyle(x).backdropFilter); ok(bg.includes('blur(12px)'), bg)
  await p.screenshot({ path: dir + '/pc-fizz-defile.png' })
})
await v('Ornements : aria-hidden et transparents aux clics', async () => {
  await p.goto(base + '#/carte'); await p.waitForTimeout(600)
  const l = await p.$$eval('.orn', l => l.map(e => [e.getAttribute('aria-hidden'), getComputedStyle(e).pointerEvents]))
  ok(l.length > 2 && l.every(([a, pe]) => a === 'true' && pe === 'none'), JSON.stringify(l.slice(0, 4)))
  // clic sur un coin de la carte : c'est la carte/zone en dessous qui reçoit le clic, pas l'ornement
  const c = await p.locator('.orn-coin-hg').first().boundingBox()
  const cible = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e.closest('.orn') ? 'orn' : e.tagName }, [c.x + 4, c.y + 4])
  ok(cible !== 'orn', 'ornement intercepte'); await p.screenshot({ path: dir + '/pc-carte.png' })
})
await v('Page longue (Dictionnaire) défilée : barre en haut, lisible', async () => {
  await p.goto(base + '#/dictionnaire'); await p.waitForTimeout(600); await p.screenshot({ path: dir + '/pc-dico.png' })
  await p.mouse.wheel(0, 3000); await p.waitForTimeout(600)
  ok(Math.round((await p.locator('header.entete').boundingBox()).y) === 0, 'barre partie'); await p.screenshot({ path: dir + '/pc-dico-defile.png' })
})
await v('Clavier : Tab atteint les CTA avec un contour de focus sur l’ancre fixe', async () => {
  await p.goto(base); await p.waitForTimeout(500)
  let trouve = null
  for (let i = 0; i < 20; i++) { await p.keyboard.press('Tab'); const r = await p.evaluate(() => { const a = document.activeElement; return a?.classList.contains('aimant') ? getComputedStyle(a).outlineStyle + ' ' + a.textContent : null }); if (r) { trouve = r; break } }
  ok(trouve && trouve.startsWith('solid'), 'focus ' + trouve)
  await p.screenshot({ path: dir + '/pc-focus.png', clip: { x: 0, y: 0, width: 1360, height: 560 } })
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok(p.url().includes('#/progression'), p.url())
})
await v('Recherche depuis la barre puis Entrée', async () => {
  await p.goto(base + '#/guides/fizz'); await p.waitForTimeout(400)
  await p.getByTestId('ouvrir-recherche').click(); await p.keyboard.type('ahri'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(400)
  ok(p.url().includes('ahri'), p.url())
})
await v('Aucune erreur console (ordinateur)', async () => ok(erreurs.length === 0, erreurs.join(' | ')))

// ---- Mouvement réduit
const rc = await b.newContext({ viewport: { width: 1360, height: 860 }, reducedMotion: 'reduce' })
const pr = await rc.newPage(); suivre(pr); await pr.goto(base); await pr.waitForLoadState('networkidle')
await v('Mouvement réduit : ni aimant, ni inclinaison, ni état caché, halo inactif', async () => {
  const s = await pr.evaluate(() => ({ aim: document.querySelectorAll('.aimant-actif').length, inc: document.querySelectorAll('.inclinable').length, app: document.querySelectorAll('[data-apparition]').length }))
  ok(s.aim === 0 && s.inc === 0 && s.app === 0, JSON.stringify(s))
  const h = await pr.locator('.heros').boundingBox(); await pr.mouse.move(h.x + 200, h.y + 100); await pr.mouse.move(h.x + 220, h.y + 110); await pr.waitForTimeout(200)
  ok(!(await pr.$eval('.heros', e => e.classList.contains('halo-visible'))), 'halo actif')
  ok((await pr.$$eval('.grille > *', l => l.every(e => getComputedStyle(e).opacity === '1'))), 'contenu caché')
})

// ---- Mobile
const mc = await b.newContext({ ...devices['iPhone 13'] })
const m = await mc.newPage(); suivre(m); await m.goto(base); await m.waitForLoadState('networkidle')
await m.screenshot({ path: dir + '/mobile-accueil.png' })
await v('Mobile : pas d’effet pointeur, apparition au défilement, pas de débordement', async () => {
  const s = await m.evaluate(() => ({ aim: document.querySelectorAll('.aimant-actif').length, inc: document.querySelectorAll('.inclinable').length, large: document.documentElement.scrollWidth - innerWidth }))
  ok(s.aim === 0 && s.inc === 0 && s.large <= 0, JSON.stringify(s))
  for (let i = 0; i < 8; i++) { await m.mouse.wheel(0, 400); await m.waitForTimeout(150) }
  await m.waitForTimeout(900)
  ok((await m.$$eval('section.apparition', l => l.every(e => e.dataset.apparition === 'vu'))), 'non révélé')
  await m.screenshot({ path: dir + '/mobile-champions.png' })
})
await v('Mobile : CTA tapé → progression ; barre du haut et du bas visibles', async () => {
  await m.evaluate(() => scrollTo(0, 0)); await m.waitForTimeout(300)
  await m.locator('a.aimant.principal').tap(); await m.waitForTimeout(400); ok(m.url().includes('#/progression'), m.url())
  await m.goto(base + '#/guides/fizz/matchups'); await m.waitForTimeout(500)
  await m.mouse.wheel(0, 1500); await m.waitForTimeout(600)
  const e = await m.locator('header.entete').boundingBox(), o = await m.locator('nav.onglets').boundingBox(), nb = await m.locator('nav.nav-bas').boundingBox()
  ok(Math.round(e.y) === 0 && o.y >= e.height - 1 && nb.y + nb.height <= 845, JSON.stringify({ e, o, nb }))
  await m.screenshot({ path: dir + '/mobile-fizz-defile.png' })
  await m.locator('nav.nav-bas a', { hasText: 'Carte' }).tap(); await m.waitForTimeout(400); ok(m.url().includes('#/carte'), m.url())
  await m.screenshot({ path: dir + '/mobile-carte.png' })
})
await v('Aucune erreur console (mobile + réduit)', async () => ok(erreurs.length === 0, erreurs.join(' | ')))
await b.close()
console.log(ko ? ko + ' échec(s)' : 'Tout est vert.'); process.exit(ko ? 1 : 0)
