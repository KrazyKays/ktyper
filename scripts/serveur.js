// Sert dist/ sous /ktyper/, comme GitHub Pages (développement et tests e2e).
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const BASE = '/ktyper/';
const PORT = 4173;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

createServer(async (requete, reponse) => {
  try {
    const { pathname } = new URL(requete.url, 'http://localhost');
    if (!pathname.startsWith(BASE)) throw new Error('hors base');
    const chemin = normalize(decodeURIComponent(pathname.slice(BASE.length)) || 'index.html');
    if (chemin.startsWith('..')) throw new Error('hors dist');
    const contenu = await readFile(join('dist', chemin));
    const type = TYPES[extname(chemin)] ?? 'application/octet-stream';
    reponse.writeHead(200, { 'content-type': `${type}; charset=utf-8` }).end(contenu);
  } catch {
    reponse.writeHead(404).end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}${BASE}`));
