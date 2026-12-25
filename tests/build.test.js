import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { injecterVersion } from '../scripts/build.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('la page publiée affiche la version et charge ses fichiers dans cette version', () => {
  const page = injecterVersion(html, 'abc1234');
  assert.match(page, /<span id="version"[^>]*>abc1234<\/span>/);
  for (const fichier of ['script.js', 'debug.js', 'style.css']) {
    assert.ok(page.includes(`"./${fichier}?v=abc1234"`), fichier);
  }
});

test('le build échoue si la page n’a pas d’emplacement pour la version', () => {
  assert.throws(() => injecterVersion('<html></html>', 'abc1234'), /introuvable/);
});
