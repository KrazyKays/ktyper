# Décisions

Une ligne par décision non triviale : `AAAA-MM-JJ — décision — raison`.

- 2026-12-25 — Méthode de travail reprise de KrazyKays/krazyspell (commit `35d09a5`) : skills, agents, règles, hook, permissions, CI, déploiement par GitHub Actions — même façon de travailler d'un jeu à l'autre.
- 2026-12-25 — Jeu gardé en HTML/CSS/JS natifs à la racine ; Node, ESLint, Prettier et Playwright servent seulement au développement — remplace « aucun build, aucune dépendance, pas de workflow » : rien de tout cela n'est publié. Écartés : TypeScript, Vite, Vitest, Phaser.
- 2026-12-25 — Prettier ne couvre pas `index.html`, `script.js` et `style.css` — les reformater changerait un millier de lignes sans bénéfice.
- 2026-12-25 — `SAVE_VERSION` reste incrémenté à chaque version déployée, sans migration — choix du propriétaire : personne d'autre ne joue, perdre les parties en cours n'est pas grave. À revoir si le jeu a des joueurs.
- 2026-12-25 — Livraison automatique avec `/livrer` à la fin de chaque développement demandé, une fois la PR de mise en place mergée — choix du propriétaire.
