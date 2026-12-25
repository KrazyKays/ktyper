import { expect, test } from '@playwright/test';

const CLE_SAUVEGARDE = 'k_typer_save_v1';

// Toute erreur console ou exception fait échouer le test, sauf celles qu'il provoque.
let erreurs;
test.beforeEach(({ page }) => {
  erreurs = [];
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  page.on('pageerror', (e) => erreurs.push(e.message));
});
test.afterEach(() => expect(erreurs).toEqual([]));

const lireSauvegarde = (page) =>
  page.evaluate((cle) => JSON.parse(localStorage.getItem(cle)), CLE_SAUVEGARDE);

test('le jeu se charge, affiche sa version et tient dans l’écran', async ({ page }, testInfo) => {
  await page.goto('./');
  await expect(page.locator('.word').first()).toBeVisible();
  await expect(page.locator('#version')).toHaveText(/^[0-9a-f]{7}$/);
  await expect(page.locator('#debug')).toHaveCount(0);
  const debordement = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(debordement).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}.png` });
});

test('un mot tapé rapporte de l’Essence, conservée après rechargement', async ({ page }) => {
  await page.goto('./');
  const mot = await page.locator('.word').first().textContent();
  await page.locator('#word-input').fill(mot);
  await expect(page.locator('#word-input')).toHaveValue('');
  await expect(page.locator('#essence-value')).not.toHaveText('0');
  await page.reload();
  await expect(page.locator('#essence-value')).not.toHaveText('0');
  expect((await lireSauvegarde(page)).stats.words).toBe(1);
});

test('l’absence rapporte au plus 8 heures de production', async ({ page }) => {
  await page.goto('./');
  const save = await lireSauvegarde(page);
  // Une Gelée (0,5 Essence/s), partie quittée il y a 10 h : 8 h × 3600 × 0,5 = 14 400.
  save.collection.gelee = 1;
  save.savedAt = Date.now() - 10 * 60 * 60 * 1000;
  await page.addInitScript(
    ([cle, valeur]) => localStorage.setItem(cle, valeur),
    [CLE_SAUVEGARDE, JSON.stringify(save)],
  );
  await page.reload();
  await expect(page.locator('#notice-text')).toContainText('récolté 14,4 k Essence');
});

test('le tirage gratuit donne une créature', async ({ page }) => {
  await page.goto('./');
  await page.locator('#pull-button').click();
  await expect(page.locator('#pull-result .chip')).toHaveCount(1);
  const { collection } = await lireSauvegarde(page);
  expect(Object.values(collection).filter((nombre) => nombre > 0)).toEqual([1]);
});

test('?debug=1 affiche les erreurs et copie un rapport complet', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (texte) => void (window.copie = texte) },
    });
  });
  await page.goto('./?debug=1');
  const panneau = page.locator('#debug');
  await expect(panneau).toContainText(/[0-9a-f]{7} · [1-9]\d* FPS/);
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error('panne simulée');
    });
  });
  await expect(panneau).toContainText('panne simulée');
  await page.screenshot({ path: `test-results/captures/${testInfo.project.name}-debug.png` });
  await panneau.getByRole('button', { name: 'Copier le rapport' }).click();
  await expect(panneau.getByRole('button')).toHaveText('Copié !');
  const rapport = await page.evaluate(() => window.copie);
  expect(rapport).toMatch(/^K typer [0-9a-f]{7}\nAppareil : .+\nÉcran : \d+×\d+ @[\d.]+x\n/);
  expect(rapport).toContain('Erreurs (1) :\n- Uncaught Error: panne simulée');
  expect(erreurs).toEqual(['panne simulée']);
  erreurs = [];
});
