# Mes Cadeaux — Calendrier de l'Avent 3D

Calendrier de l'Avent romantique : 24 coffrets 3D avec des volets qui s'ouvrent, une lueur dorée, un mot doux chaque jour,
le déverrouillage selon la date et un **Mode Test** complet.

## 1. Installation & lancement

Prérequis : **Node.js 18 ou plus récent** (https://nodejs.org).

```bash
cd calendrier-avent
npm install
npm run dev          # → http://localhost:5173  (le Mode Test est toujours visible en local)
```

Build de production : `npm run build` (sortie dans `dist/`), puis `npm run preview` pour la tester.

> Pour tester la vue téléphone depuis ton vrai téléphone : `npm run dev -- --host`, puis ouvre l'adresse « Network » affichée.

## 2. Architecture

```
calendrier-avent/
├─ index.html                     # polices Google (Cormorant Garamond + Inter)
├─ netlify.toml                   # config de déploiement Netlify
├─ public/                        # favicon, mets tes photos dans public/photos/
└─ src/
   ├─ config.ts                   # année, initiales, paramètre ?test
   ├─ data/gifts.ts               # LES 24 MESSAGES (à personnaliser)
   ├─ App.tsx                     # orchestration : clic → secousse ou ouverture + confettis + modale
   ├─ hooks/
   │  ├─ useAdvent.ts             # date effective, coffrets ouverts (localStorage), Mode Test
   │  └─ useMediaQuery.ts         # bascule desktop / mobile (< 768 px)
   ├─ lib/
   │  ├─ dates.ts                 # règles de déverrouillage, libellés FR
   │  ├─ storage.ts               # localStorage sécurisé
   │  └─ celebrate.ts             # confettis discrets
   └─ components/
      ├─ DesktopView.tsx          # en-tête « Mes Cadeaux » + grille 3D
      ├─ MobileView.tsx           # grand coffret, petit mot, « Jour 1 », frise des jours, grille rapide
      ├─ GiftModal.tsx            # carte papier avec le message, veille / lendemain
      ├─ TestPanel.tsx            # tiroir Mode Test
      ├─ Toast.tsx                # « Patience mon cœur… »
      └─ three/
         ├─ GiftBox.tsx           # coffret 3D : 2 volets articulés, 2 rabats, ruban, niche lumineuse
         ├─ GridScene.tsx         # 24 coffrets, 1 seul Canvas, caméra orthographique auto-cadrée
         ├─ SingleBoxScene.tsx    # coffret unique (mobile) avec vraie lumière intérieure
         ├─ Lights.tsx            # éclairage doux et chaud
         └─ textures.ts           # numéros, lueur, ombres générés en canvas (aucun fichier à charger)
```

**Performance** : un seul contexte WebGL pour les 24 coffrets, géométries et matériaux partagés,
textures générées une seule fois, ombres de contact « peintes » au lieu d'ombres temps réel,
`dpr={[1, 2]}` + `AdaptiveDpr`, animations amorties (`damp`) dans `useFrame`.

## 3. Règles de déverrouillage

- Avant le 1er décembre de `ADVENT_YEAR` (dans `src/config.ts`) : tout est verrouillé.
- Du 1er au 24 décembre : le coffret *N* s'ouvre à partir du *N* décembre (heure du téléphone/ordinateur).
- Après le 24 : tout est ouvert.
- Clic sur un coffret futur : secousse + « Patience mon cœur, ce coffret s'ouvrira le 2 décembre ».
- Les coffrets ouverts sont mémorisés dans `localStorage` (par navigateur / appareil).

## 4. Mode Test

Bouton **« Mode test »** en bas à gauche :

1. **Simuler le jour** (curseur 1→24, boutons −/+, « Revenir au réel »).
2. **Tout débloquer (test)** : interrupteur pour ouvrir n'importe quel coffret.
3. **Ouvrir les 24** / **Réinitialiser** la progression (vide le localStorage).
4. **Désactiver tous les réglages de test**.

Le bouton reste discret et le pill devient orange « Mode test · actif » tant qu'une simulation est en cours, pour que tu n'oublies pas.

## Versions test / production

| Branche | Comportement |
|---|---|
| `test` | Tous les coffrets ouverts par défaut + bouton Mode Test |
| `main` (production) | Un coffret par jour selon la vraie date, aucun Mode Test |

La détection est automatique au build (Vercel, Netlify, Cloudflare Pages).
En local : `npm run dev` (normal + Mode Test) ou `npm run dev:test` (version test).

## 5. Personnaliser les messages

Tout se passe dans **`src/data/gifts.ts`** :

```ts
{
  day: 3,
  color: 'kraft',                // 'green' | 'red' | 'kraft' | 'ivory'
  title: 'Un bon pour…',
  message: 'Aujourd’hui, c’est toi qui choisis.',   // \n pour aller à la ligne
  coupon: 'Bon pour un petit-déjeuner au lit',      // optionnel
  imageUrl: '/photos/jour3.jpg',                   // optionnel → fichier dans public/photos/
  link: 'https://open.spotify.com/…', linkLabel: 'Écouter', // optionnel
},
```

Dans `src/config.ts` : initiales (`RECIPIENT_INITIALS`), année.

Photos : compresse-les (≈ 1200 px de large, < 300 Ko) pour un chargement rapide sur mobile.

## 6. Héberger gratuitement

### Vercel (le plus simple)
1. Mets le projet sur GitHub (`git init`, `git add .`, `git commit -m "calendrier"`, puis push vers un dépôt **privé**).
2. Sur https://vercel.com → *Add New Project* → importe le dépôt. Vercel détecte Vite (build `npm run build`, dossier `dist`).
3. *Deploy*. Tu obtiens une URL du type `https://mes-cadeaux.vercel.app` à envoyer à ta copine.

Sans GitHub : `npm i -g vercel` puis `vercel` dans le dossier.

### Netlify
- Glisser-déposer : `npm run build`, puis dépose le dossier **`dist/`** sur https://app.netlify.com/drop.
- Ou relie le dépôt GitHub (le fichier `netlify.toml` est déjà prêt).

Chaque modification des messages → nouveau build/déploiement (automatique avec GitHub).

>Les messages sont inclus dans le code du site : quelqu'un de curieux pourrait les lire dans les outils développeur.
> Pour un calendrier de couple, c'est en général sans importance.
