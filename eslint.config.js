import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'test-results/', 'playwright-report/'] },
  js.configs.recommended,
  { languageOptions: { globals: globals.node } },
  // Les fichiers du jeu sont des scripts classiques : le jeu s'ouvre aussi sans serveur.
  {
    files: ['script.js', 'debug.js'],
    languageOptions: { sourceType: 'script', globals: globals.browser },
  },
  { files: ['tests/e2e/**'], languageOptions: { globals: globals.browser } },
];
