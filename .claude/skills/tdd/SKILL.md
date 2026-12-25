---
name: tdd
description: Développement piloté par les tests (rouge → vert) pour la logique du jeu. À utiliser pour toute règle de jeu non triviale (gains, combo, invocation, fusion, Renaissance, sauvegarde, gains hors ligne) et pour verrouiller un bug corrigé.
---

Adapté de `tdd` de Matt Pocock (voir `.claude/CREDITS.md`). Exemples : [tests.md](tests.md).

## Un bon test
Il vérifie un **comportement** tel que le joueur l'observe, pas son implémentation. Il se lit comme la règle du jeu : « l'absence rapporte au plus 8 heures de production ». Il survit à une réécriture interne.

## Où tester : les points d'entrée
La logique est enfermée dans la fonction principale de `script.js` : le point d'entrée est la page, avec Playwright (`tests/e2e/`). On prépare l'état par la sauvegarde `localStorage`, on agit comme le joueur, on lit l'écran ou la sauvegarde. Les fonctions de `scripts/` se testent avec `node --test` (`tests/*.test.js`). Ne pas exposer de fonctions internes juste pour un test ; si une règle devient trop lourde à tester ainsi, proposer d'extraire un module.
Le propriétaire ne code pas sur ce projet : choisir soi-même les points d'entrée testés et les lister en une ligne chacun dans la PR (ce que le test attrape, ce qu'il rate).

## Anti-patterns
- **Couplé à l'implémentation** : mock de modules internes, test de fonctions privées. Indice : le test casse au refactor alors que le comportement n'a pas changé.
- **Tautologique** : la valeur attendue est recalculée comme le code le fait. L'attendu vient d'une source indépendante : un littéral, un exemple chiffré du GDD, les constantes en tête de `script.js` lues comme spec.
- **Mock qui ment** : ne mocker que les frontières (temps, hasard, `localStorage`), avec un comportement réaliste. Hasard : remplacer `Math.random` par `page.addInitScript`. Temps : `page.clock`.
- **Tranches horizontales** : tous les tests puis tout le code. Faire au contraire des tranches verticales : un test → le code minimal → recommencer.

## Règles de la boucle
- Rouge avant vert : test qui échoue d'abord, puis juste assez de code.
- Une tranche à la fois.
- Le refactoring n'est pas dans la boucle : il vient à la relecture (`code-review`).
