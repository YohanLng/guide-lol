// Parcours de bout en bout : NODE_PATH=$(npm root -g) node e2e/parcours.mjs <url-de-base>
// Affiche OK/ÉCHEC pour chaque vérification ; code de sortie 1 si au moins un échec.
import { createRequire } from 'node:module'
const { chromium, devices } = createRequire(import.meta.url)('playwright')

const base = (process.argv[2] ?? 'http://localhost:4173/').replace(/#.*$/, '')
const url = (h = '') => base + h
let echecs = 0

// Serveur joignable ? Sinon on arrête tout de suite (inutile d'afficher 18 échecs en cascade).
try {
  const r = await fetch(base)
  if (!r.ok) throw new Error('HTTP ' + r.status)
} catch (e) {
  console.log(`ÉCHEC  serveur injoignable à ${base} (${e.message})`)
  process.exit(1)
}

async function verif(nom, fn) {
  try {
    await fn()
    console.log(`OK     ${nom}`)
  } catch (e) {
    echecs++
    console.log(`ÉCHEC  ${nom}\n       ${String(e?.message ?? e).split('\n')[0]}`)
  }
}
function attendre(cond, msg) {
  if (!cond) throw new Error(msg)
}
// Surveille erreurs console, exceptions et requêtes réseau en échec sur une page.
function surveiller(page) {
  const s = { erreurs: [], reseau: [] }
  page.on('pageerror', (e) => s.erreurs.push('pageerror: ' + e.message))
  page.on('console', (m) => m.type() === 'error' && s.erreurs.push('console: ' + m.text()))
  page.on('requestfailed', (r) => s.reseau.push(`${r.url()} (${r.failure()?.errorText})`))
  page.on('response', (r) => r.status() >= 400 && s.reseau.push(`${r.url()} (HTTP ${r.status()})`))
  return s
}
async function aller(page, h) {
  await page.goto(url(h))
  await page.waitForLoadState('networkidle')
}

const navigateur = await chromium.launch()
const ctx = await navigateur.newContext({ viewport: { width: 1360, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(5000)
const suivi = surveiller(page)

// 1. Accueil
await verif('1. Accueil : titre visible, 5 liens de sections, aucune erreur', async () => {
  await aller(page, '')
  await page.locator('h1').first().waitFor({ state: 'visible' })
  attendre((await page.title()).includes('Guide LoL'), 'titre du document inattendu : ' + (await page.title()))
  const n = await page.locator('nav.nav-haut a:visible').count()
  attendre(n === 5, `${n} liens de sections visibles dans l'en-tête (5 attendus)`)
  attendre((await page.locator('a.tuile[href^="#/"]').count()) >= 5, 'tuiles de sections manquantes')
  attendre(suivi.erreurs.length === 0, suivi.erreurs.join(' | '))
})

// 2. Guides
await verif('2a. Lien direct #/guides/fizz', async () => {
  await aller(page, '#/guides/fizz')
  await page.getByRole('heading', { level: 1, name: 'Fizz' }).waitFor()
})
await verif('2b. Format court #guides--yone', async () => {
  await aller(page, '#guides--yone')
  await page.getByRole('heading', { level: 1, name: 'Yone' }).waitFor()
})
await verif('2c. Onglet Matchups puis fiche matchup', async () => {
  await aller(page, '#/guides/ahri')
  await page.locator('nav.onglets a', { hasText: 'Matchups' }).click()
  await page.waitForFunction(() => /^#\/guides\/ahri\/(mid\/)?matchups$/.test(location.hash))
  const tuile = page.locator('a.tuile[href*="/matchups/"]').first()
  const titre = (await tuile.locator('.ligne-adv-nom').textContent()).trim()
  await tuile.click()
  await page.locator('h2', { hasText: 'Ahri contre ' + titre }).waitFor()
  attendre(/#\/guides\/ahri\/(mid\/)?matchups\/.+/.test(await page.evaluate(() => location.hash)), 'URL de fiche matchup inattendue')
})
await verif('2d. Lien direct #/guides/ahri/matchups/Zed', async () => {
  await aller(page, '#/guides/ahri/matchups/Zed')
  await page.locator('h2', { hasText: 'Ahri contre Zed' }).waitFor()
})

// 3. Recherche
const palette = page.getByRole('dialog', { name: 'Recherche' })
const champRecherche = page.getByLabel('Rechercher dans le guide')
await verif('3a. Recherche (bouton) « zhonya » → Objet, Entrée → fiche', async () => {
  await aller(page, '')
  await page.getByTestId('ouvrir-recherche').click()
  await champRecherche.waitFor()
  await champRecherche.fill('zhonya')
  const premier = page.getByTestId('resultats-recherche').locator('a.resultat').first()
  await premier.waitFor()
  attendre((await premier.locator('.type').textContent()) === 'Objet', 'premier résultat non « Objet »')
  await champRecherche.press('Enter')
  await page.waitForFunction(() => location.hash === '#/catalogue/sablier-zhonya')
  await palette.waitFor({ state: 'detached' })
  await page.locator('h1').first().waitFor()
})
await verif('3b. Recherche (Ctrl+K) « freeze » → Terme', async () => {
  await page.locator('body').click({ position: { x: 5, y: 300 } })
  await page.keyboard.press('Control+k')
  await champRecherche.waitFor()
  attendre(await champRecherche.evaluate((e) => e === document.activeElement), 'champ de recherche non focalisé')
  await champRecherche.fill('freeze')
  const premier = page.getByTestId('resultats-recherche').locator('a.resultat').first()
  await premier.waitFor()
  attendre((await premier.locator('.type').textContent()) === 'Terme', 'premier résultat non « Terme »')
  await champRecherche.press('Enter')
  await page.waitForFunction(() => location.hash === '#/dictionnaire/freeze')
  await page.keyboard.press('Control+k')
  await champRecherche.waitFor()
  await champRecherche.press('Escape')
  await palette.waitFor({ state: 'detached' })
})

// 4. Favoris
await verif('4. Favoris : ajout champion + terme, persistance après rechargement, retrait', async () => {
  await page.evaluate(() => localStorage.clear())
  await aller(page, '#/guides/fizz')
  const favFizz = page.locator('[data-fav="champion:fizz"]')
  await favFizz.click()
  attendre((await favFizz.getAttribute('aria-pressed')) === 'true', 'étoile Fizz non activée')
  await aller(page, '#/dictionnaire/freeze')
  const favFreeze = page.locator('[data-fav="terme:freeze"]')
  await favFreeze.click()
  attendre((await favFreeze.getAttribute('aria-pressed')) === 'true', 'étoile freeze non activée')
  await aller(page, '#/favoris')
  await page.reload()
  await page.waitForLoadState('networkidle')
  const liste = page.getByTestId('liste-favoris')
  await liste.waitFor()
  for (const cle of ['champion:fizz', 'terme:freeze'])
    attendre((await liste.locator(`[data-fav="${cle}"]`).count()) === 1, `${cle} absent après rechargement`)
  await liste.locator('[data-fav="champion:fizz"]').click()
  await liste.locator('[data-fav="champion:fizz"]').waitFor({ state: 'detached' })
  attendre(page.url().endsWith('#/favoris'), 'clic sur l\'étoile a navigué (propagation non bloquée)')
  await liste.locator('[data-fav="terme:freeze"]').click()
  await liste.waitFor({ state: 'detached' })
  const stocke = await page.evaluate(() => localStorage.getItem('guide-lol:favoris'))
  attendre(stocke === '[]', 'localStorage favoris non vidé : ' + stocke)
})

// 5. Progression
await verif('5a. Progression : valider une étape, rechargement, compteur à jour', async () => {
  await page.evaluate(() => localStorage.clear())
  await aller(page, '#/progression')
  const compteur = page.getByTestId('compteur-etapes')
  const total = Number((await compteur.textContent()).match(/\/\s*(\d+)/)[1])
  attendre((await compteur.textContent()).trim().startsWith('0 /'), 'compteur initial non nul')
  const href = await page.locator('a[href^="#/progression/"]:not([href$="/macro"])').first().getAttribute('href')
  await aller(page, href)
  await page.getByTestId('valider-etape').click()
  await page.getByTestId('valider-etape').filter({ hasText: 'Étape validée' }).waitFor()
  await aller(page, '#/progression')
  await page.reload()
  await page.waitForLoadState('networkidle')
  const texte = (await page.getByTestId('compteur-etapes').textContent()).trim()
  attendre(texte.startsWith(`1 / ${total}`), 'compteur après rechargement : ' + texte)
})
await verif('5b. Progression : cocher depuis la liste incrémente le compteur', async () => {
  await page.locator('button.case[aria-pressed="false"]').first().click()
  await page.getByTestId('compteur-etapes').filter({ hasText: /^2 \// }).waitFor()
})
await verif('5c. Scénario macro : bonne réponse comptée', async () => {
  await aller(page, '#/progression/macro')
  const article = page.locator('article[id^="scenario-"]').first()
  await article.waitFor()
  // Essaie chaque option jusqu'à trouver la bonne (on rejoue après une mauvaise).
  const n = await article.locator('button.tuile').count()
  let reussi = false
  for (let k = 0; k < n && !reussi; k++) {
    await article.locator('button.tuile').nth(k).click()
    await article.locator('text=À retenir').waitFor()
    reussi = (await article.locator('.etiquette.vert', { hasText: 'Réussi' }).count()) === 1
    if (!reussi) await article.getByRole('button', { name: 'Rejouer' }).click()
  }
  attendre(reussi, 'aucune option ne marque le scénario comme réussi')
  const faits = await page.evaluate(() => JSON.parse(localStorage.getItem('guide-lol:progression') ?? '[]'))
  attendre(faits.some((f) => f.startsWith('macro:')), 'scénario non enregistré dans localStorage')
  await aller(page, '#/progression')
  attendre((await page.locator('a.tuile[href="#/progression/macro"]').textContent()).includes('1 / '), 'compteur de scénarios non mis à jour')
})

// 6. Carte
await verif('6. Carte : clic zone fosse-baron → panneau, URL #/carte/fosse-baron', async () => {
  await aller(page, '#/carte')
  await page.getByRole('button', { name: 'Vue 2D' }).click()
  await page.locator('svg.carte-faille [data-zone="fosse-baron"]').click()
  await page.waitForFunction(() => location.hash === '#/carte/fosse-baron')
  const panneau = page.locator('[aria-live="polite"]')
  await panneau.locator('h2').waitFor()
  attendre((await panneau.locator('[data-fav="zone:fosse-baron"]').count()) === 1, 'panneau détail sans la zone fosse-baron')
  attendre((await page.locator('[data-zone="fosse-baron"]').getAttribute('aria-pressed')) === 'true', 'zone non marquée active')
})

await verif('6b. Carte 3D : modèle chargé, clic au centre → fiche, lien direct vers une tour', async () => {
  await aller(page, '#/carte')
  await page.getByRole('button', { name: 'Vue 3D' }).click()
  await page.locator('.carte-3d[data-etat="pret"]').waitFor({ timeout: 30000 })
  const c = await page.locator('.carte-3d canvas').boundingBox()
  attendre(c && c.width > 200, 'canvas 3D trop petit')
  // Le centre de la carte est le croisement mid / rivière : toujours un élément cliquable.
  await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2)
  await page.waitForFunction(() => /^#\/carte\/(voie-mid|riviere)$/.test(location.hash))
  await page.locator('[aria-live="polite"] h2').waitFor()
  await aller(page, '#/carte/tour-bleue-mid-ext')
  attendre((await page.locator('[aria-live="polite"] h2').textContent()).includes('Tour extérieure du milieu'), 'fiche d’élément absente')
  await page.getByRole('button', { name: 'Vue 2D' }).click()
})

// 8. Visuels (PC)
await verif('8a. Visuels : portrait officiel et carte SVG rendus (taille > 0)', async () => {
  await aller(page, '#/guides/fizz')
  const img = page.locator('.portrait-fiche img')
  await page.waitForFunction(() => document.querySelector('.portrait-fiche img')?.complete)
  const p = await img.evaluate((e) => ({ w: e.naturalWidth, src: e.src }))
  attendre(p.w > 0 && p.src.endsWith('/Fizz.png'), 'portrait non rendu ' + JSON.stringify(p))
  await aller(page, '#/carte')
  const carte = await page.locator('svg.carte-faille').boundingBox()
  attendre(carte && carte.width > 50 && carte.height > 50, 'carte non rendue')
  const zone = await page.locator('[data-zone="fosse-baron"]').boundingBox()
  attendre(zone && zone.width > 0, 'zone fosse-baron non rendue')
})
await verif('8b. Aucune requête réseau en échec, aucune erreur console (session PC)', async () => {
  attendre(suivi.reseau.length === 0, suivi.reseau.join(' | '))
  attendre(suivi.erreurs.length === 0, suivi.erreurs.join(' | '))
})
await ctx.close()

// 7. Mobile
const ctxMobile = await navigateur.newContext(devices['iPhone 13'])
const mobile = await ctxMobile.newPage()
mobile.setDefaultTimeout(5000)
const suiviMobile = surveiller(mobile)
const debordement = () => mobile.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
await verif('7a. Mobile : barre du bas visible, 5 liens, pas de débordement', async () => {
  await aller(mobile, '')
  const nav = mobile.locator('nav.nav-bas')
  await nav.waitFor({ state: 'visible' })
  const n = await nav.locator('a:visible').count()
  attendre(n === 5, `${n} liens visibles dans la barre du bas`)
  const d = await debordement()
  attendre(d.sw <= d.iw, `débordement horizontal : scrollWidth ${d.sw} > innerWidth ${d.iw}`)
})
await verif('7b. Mobile : navigation vers Catalogue', async () => {
  await mobile.locator('nav.nav-bas a', { hasText: 'Catalogue' }).click()
  await mobile.waitForFunction(() => location.hash === '#/catalogue')
  await mobile.locator('h1').first().waitFor()
  attendre((await mobile.locator('nav.nav-bas a.actif').textContent()).includes('Catalogue'), 'lien Catalogue non actif')
})
await verif('7c. Mobile : pas de débordement sur les pages principales', async () => {
  const fautifs = []
  for (const h of ['#/catalogue', '#/guides/fizz', '#/guides/ahri/matchups/Zed', '#/dictionnaire/freeze', '#/carte/fosse-baron', '#/progression', '#/progression/macro', '#/favoris']) {
    await aller(mobile, h)
    const d = await debordement()
    if (d.sw > d.iw) fautifs.push(`${h} (${d.sw}>${d.iw})`)
  }
  attendre(fautifs.length === 0, 'débordement : ' + fautifs.join(', '))
})
await verif('7d. Mobile : aucune erreur console ni requête en échec', async () => {
  attendre(suiviMobile.erreurs.length === 0, suiviMobile.erreurs.join(' | '))
  attendre(suiviMobile.reseau.length === 0, suiviMobile.reseau.join(' | '))
})
await ctxMobile.close()
await navigateur.close()

console.log(echecs ? `\n${echecs} échec(s).` : '\nTout est vert.')
process.exit(echecs ? 1 : 0)
