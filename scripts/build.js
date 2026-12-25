// Copie le jeu dans dist/ et y inscrit la version (hash court du commit).
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Affiche la version et l'ajoute aux URL locales, pour ne pas mélanger deux versions en cache. */
export function injecterVersion(html, version) {
  const resultat = html
    .replace(/(<span id="version"[^>]*>)[^<]*/, `$1${version}`)
    .replace(/((?:src|href)="\.\/[^"?]+\.(?:js|css))"/g, `$1?v=${version}"`);
  if (!resultat.includes(`>${version}</span>`)) {
    throw new Error('index.html : <span id="version"> introuvable');
  }
  return resultat;
}

function commitCourt() {
  try {
    return execSync('git rev-parse --short=7 HEAD').toString().trim();
  } catch {
    return process.env.GITHUB_SHA?.slice(0, 7) ?? 'dev';
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const version = commitCourt();
  rmSync('dist', { recursive: true, force: true });
  mkdirSync('dist');
  for (const fichier of ['script.js', 'debug.js', 'style.css']) cpSync(fichier, `dist/${fichier}`);
  // Prototypes jetables du skill /prototype, s'il y en a.
  if (existsSync('prototypes')) cpSync('prototypes', 'dist/prototypes', { recursive: true });
  writeFileSync('dist/index.html', injecterVersion(readFileSync('index.html', 'utf8'), version));
  console.log(`dist/ prêt, version ${version}`);
}
