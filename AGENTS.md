# AGENTS.md — K typer

Jeu incrémental web statique, développé et déployé **par des agents IA**. Ce fichier fait foi : le lire avant toute tâche, le mettre à jour quand une décision change.

**Règle absolue : ne pas complexifier le projet sans bénéfice concret.** Priorités : simplicité, rejouabilité, fiabilité, consommation minimale de tokens et de ressources.

## 1. Vision du jeu
- Boucle, règles et points à clarifier → **`docs/GDD.md`** (source de vérité game design). Il a été déduit du code ; ses points inconnus se complètent avec le propriétaire via `/grilling`.
- Toute nouvelle mécanique doit servir la boucle principale. En cas de doute : `/prototype` jouable sur téléphone, puis itération.
- Interface en français, esthétique cartoon colorée, visuels CSS uniquement, aucun son. Contenu original.
- **Le propriétaire** est développeur : vocabulaire technique bienvenu (sans remplissage). Mais il ne code pas sur ce projet : ne jamais lui demander de modifier du code, de lancer une commande ou d'aller sur GitHub (sauf réglage que lui seul peut changer) ; les agents décident de l'implémentation et lui soumettent les choix de jeu et les arbitrages qui ont un vrai impact.
- **Mobile d'abord** : il teste surtout sur téléphone, un peu sur ordinateur. Les deux doivent marcher, l'arbitrage se fait en faveur du mobile.

## 2. Stack
- **HTML, CSS et JavaScript natifs**, sans moteur ni framework. Le jeu publié n'a **aucune dépendance, aucun backend, aucun appel réseau, aucune ressource externe**.
- Scripts classiques (pas de modules ES) : `index.html` s'ouvre aussi directement, sans serveur.
- Outils de développement seulement, jamais publiés : Node (CI : `.nvmrc` ; minimum `engines.node`), **npm** avec `package-lock.json` commité, `node --test`, **Playwright**, **ESLint**, **Prettier**. Versions dans `package.json`.
- Aucun nouvel outil sans justification. Monter une version majeure = une tâche à part, avec une ligne dans `docs/DECISIONS.md`. Pas de secret ni de donnée personnelle dans le dépôt (tout est public).

## 3. Structure
```
index.html         # page unique
style.css          # tout le rendu (visuels compris)
script.js          # tout le jeu : constantes d'équilibrage et données en tête, puis logique et rendu
debug.js           # mode ?debug=1
scripts/           # build.js (→ dist/), serveur.js (sert dist/ sous /ktyper/)
tests/             # *.test.js (node --test) + e2e/ (Playwright)
docs/              # GDD.md, DECISIONS.md, conseils/
.github/workflows/deploy.yml
.claude/           # settings.json (permissions, hooks), rules/, skills/, agents/
```

## 4. Commandes
```bash
npm ci            # installer
npm run dev       # build puis serveur local : http://localhost:4173/ktyper/
npm run build     # copie le jeu dans dist/ avec la version
npm test          # node --test
npm run e2e       # playwright test --trace off
npm run lint      # eslint + prettier --check
```
Avant chaque commit : `lint`, `test`, `build` doivent passer. Prettier ignore `index.html`, `script.js` et `style.css` : y garder le style en place.

## 5. Déploiement GitHub Pages
- Workflow `.github/workflows/deploy.yml` : sur chaque PR vers `main`, vérifications seules (lint, tests, build, e2e) ; sur push `main` + `workflow_dispatch`, vérifications puis déploiement de `dist/`. **Aucun merge sans CI de la PR verte.**
  Permissions : `contents: read` pour tout le workflow, `pages: write` + `id-token: write` sur le seul job `deploy`.
- Utiliser les dernières versions majeures des actions officielles. Vérifier avec `git ls-remote --tags https://github.com/actions/<nom>`.
- Chemins toujours relatifs (`./script.js`) : le site est servi sous `/ktyper/`. Un nouveau fichier du jeu doit être ajouté à la liste de `scripts/build.js`.
- **`SAVE_VERSION`** (`script.js`) : l'incrémenter à chaque nouvelle version déployée, une fois par livraison. Cela réinitialise les sauvegardes, c'est voulu ; pas de migration à écrire.
- Réglage manuel unique (humain) : *Settings → Pages → Source : GitHub Actions*.

## 6. Règles de dev pour les agents
- **Toujours jouable** : chaque commit laisse le jeu lançable. Petits incréments complets.
- Modifier le minimum de code et de fichiers, réutiliser les fonctions existantes, ne pas réécrire un fichier entier pour une petite modification, préserver les comportements existants.
- Équilibrage dans les constantes et tableaux en tête de `script.js` uniquement.
- Simulation fondée sur le temps écoulé, jamais sur le nombre de ticks ; rendu DOM ciblé (`setText`, `setWidth`), pas de reconstruction à chaque tick. Taille totale < 100 Ko gzip.
- Zones tactiles des nouveaux éléments ≥ 44 px, aucune info au survol seul ni portée par la seule couleur, animations coupées avec `prefers-reduced-motion`.
- Sauvegarde : clé `localStorage` `k_typer_save_v1`, ne pas la renommer. Valider les données lues, éviter les gains hors ligne en double (plafond 8 h). L'origine `krazykays.github.io` est **partagée avec d'autres jeux** : toute nouvelle clé commence par `ktyper.`, et jamais de `localStorage.clear()`.
- **Pas de service worker** tant qu'il n'est pas demandé (risque de version périmée pendant les tests).
- Simplicité (plus petit changement complet, pas de code mort, commentaires pour le *pourquoi*) : `.claude/rules/simplicite.md`, toujours chargé.

### Économie des requêtes
- Demande claire : agir directement, sans plan détaillé, en une passe cohérente si possible.
- Lire uniquement les fichiers nécessaires ; pas de sous-agents pour une tâche simple ; ne pas répéter les consignes.
- Vérifier les points pertinents ; pas de passes de correction ou d'optimisation sans problème identifié.
- Poser une question uniquement si une ambiguïté importante bloque l'implémentation.

## 7. Tests par le propriétaire (sur téléphone)
Il n'a pas de console sur téléphone : le jeu lui donne les infos lui-même.
- Version (hash court du commit) à côté du titre, inscrite par le build ; `dev` si le jeu est ouvert sans build.
- `?debug=1` : FPS, erreurs JS affichées à l'écran, bouton « Copier le rapport » (version, appareil, taille d'écran, erreurs) à coller dans le chat.
- Playwright émule iPhone 15, Pixel 7 et un ordinateur, sur `dist/` servi sous `/ktyper/`. Captures dans `test-results/` (ignoré par git).
  - Sessions cloud : **seul Chromium** est installé (`/opt/pw-browsers/chromium`), `npx playwright install` y est inutile. Le vrai Safari iOS n'est donc jamais couvert : le dire.
- Fin de livraison : donner l'URL en ligne, ce qu'il faut tester (2 à 5 points concrets) et ce qui n'a pas été vérifié.

## 8. Sessions cloud (claude.ai/code)
- Conteneur neuf à chaque session : le hook `.claude/hooks/session-start.sh` lance `npm ci`. Ne pas le contourner par un `npm install` qui réécrirait le lockfile.
- Pousser uniquement sur la branche de travail désignée par la session ; jamais sur `main` directement (bloqué par `.claude/settings.json`).
- Le propriétaire ne peut tester sur téléphone qu'après merge sur `main` (un seul site Pages). Donc : PR petites, mergeables vite, et le jeu reste jouable à chaque merge.

## 9. Skills, règles et personas
| Outil | Quand | Déclenchement |
|---|---|---|
| `/grilling` | Compléter le GDD, clarifier une idée floue avec le propriétaire | demande ou auto |
| `/conseil` | Avis de personas experts sur une décision | demande seulement |
| `/prototype` | Trancher une question de design avant de l'intégrer | demande ou auto |
| `tdd` | Toute règle de jeu non triviale | auto |
| `diagnostic` | Bug signalé, rapport `?debug=1`, lenteur | auto |
| `/livrer` | Mettre en ligne (vérifs → merge → Pages → rapport) | auto à la fin de chaque développement, ou demande |
| `/passation` | Repartir dans une nouvelle session | demande seulement |
| `rules/simplicite.md` | Tout code | toujours |
- Personas de `/conseil` dans `.claude/agents/` : `game-designer`, `ux-mobile`, `tech-lead`, `directeur-artistique`, `joueur-critique` (consultatifs, lecture seule). Un persona demandé qui n'existe pas est créé sur le même modèle. Comptes rendus : `docs/conseils/`.
- Skills intégrés à Claude Code utiles ici : `code-review` (utilisé par `/livrer`), `simplify`, `security-review`.
- Skill tiers : copie adaptée et figée dans le dépôt, lue en entier avant intégration, licence compatible, provenance dans `.claude/CREDITS.md`. Pas de plugin avec hooks ou scripts non lus.

## 10. Workflow Git
- Branche de travail → PR vers `main` → CI de la PR verte → merge = déploiement automatique. Le skill `.claude/skills/livrer/` fait tout ce trajet. **Livraison automatique** (décidée par le propriétaire le 2026-12-25) : à la fin de chaque développement qu'il a demandé, l'agent lance `/livrer` lui-même, sans attendre. Le skill s'arrête sans merger si une vérification échoue (lint, tests, build, e2e, revue de code, captures, CI de la PR) et l'agent explique ce qui bloque. Hors de ce cas (travail exploratoire, question), ne pas merger sans demande explicite.
- Commits courts, impératifs, en français (`Ajoute une bulle bonus`).
- Décision d'architecture ou de design non triviale → une ligne datée dans `docs/DECISIONS.md`.
- Vérifier le jeu en vrai (Playwright / capture d'écran) avant d'annoncer une feature terminée ; signaler honnêtement ce qui n'a pas été testé.

## 11. Definition of Done
1. Conforme au GDD (ou GDD mis à jour).
2. Lint, tests, build, e2e (mobile + desktop, aucune erreur console) verts en CI.
3. Déployé sur `https://krazykays.github.io/ktyper/`, points à tester sur téléphone fournis au propriétaire.
4. Réponse finale de 3 à 5 lignes : fichiers modifiés, vérifications réellement faites, problème restant. Le rapport de `/livrer` suit son propre format.
