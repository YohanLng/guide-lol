# Guide LoL

Guide League of Legends pour progresser au **mid** : guides Fizz, Yone et Ahri, dictionnaire, catalogue d'objets, carte cliquable et parcours de progression.

- Site : https://yohanlng.github.io/guide-lol/ (GitHub Pages, une fois le dépôt public)
- Documentation du projet : note d'index dans BRAIN, `01 Projets/Guide LoL/Guide LoL — index.md`

## Démarrer

```bash
npm install
npm run dev        # serveur local
npm test           # tests (recherche, intégrité des données)
npm run build      # build de production dans dist/
```

Contenu : `src/data/` (un fichier par type de données, types dans `src/data/types.ts`).
Guide de fan non officiel, non approuvé par Riot Games. Visuels originaux.

## Mettre à jour les champions

```bash
node scripts/maj-champions.mjs          # dernière version de Data Dragon
node scripts/maj-champions.mjs 16.24.1  # version précise
```

Le script régénère `src/data/generes/` : liste officielle, portraits et sorts (Data Dragon, Riot Games), rôles (Meraki Analytics). Les guides détaillés et analyses de matchups restent rédigés à la main dans `src/data/variantes.ts` et `src/data/champions/`.

Vérification de bout en bout : `node e2e/guides.mjs <url> <dossier-captures>` (Playwright).
