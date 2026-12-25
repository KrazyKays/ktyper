# Bons et mauvais tests (Playwright, `node --test`)

Adapté de Matt Pocock (voir `.claude/CREDITS.md`).

## Bon : comportement observable, attendu indépendant
```js
test('l’absence rapporte au plus 8 heures de production', async ({ page }) => {
  // Sauvegarde préparée : une Gelée (0,5 Essence/s), partie quittée il y a 10 h.
  await ouvrirAvec(page, (save) => ({ ...save, collection: { gelee: 1 }, savedAt: Date.now() - 10 * HEURE }));
  await expect(page.locator('#notice-text')).toContainText('14,4 k'); // 8 h × 3600 × 0,5
});
```
Passe par la page comme le joueur, décrit le QUOI, une assertion logique. Exemple réel : `tests/e2e/demarrage.spec.js`.

## Mauvais : détail d'implémentation
```js
test('validateWord appelle wordGain', async ({ page }) => {
  await page.evaluate(() => { window.wordGain = espion; }); // fonction interne exposée pour le test
  // …
  expect(appels).toBe(1);
});
```
Signaux : fonction interne exposée, nombre ou ordre d'appels, nom qui décrit le COMMENT.

## Mauvais : tautologique
```js
expect(cout).toBe(PULL_BASE_COST * PULL_GROWTH ** 3); // recalcule comme le code
```
## Bon : attendu indépendant
```js
expect(cout).toBe('86'); // 50 × 1,2³ = 86,4, arrondi en dessous
```

## Hasard et temps
`page.addInitScript(() => { Math.random = () => 0.5; })` et `page.clock` plutôt que le vrai hasard et l'horloge réelle : les tests restent déterministes. `Math.random` constant : vérifier que le jeu n'attend pas une valeur différente.
