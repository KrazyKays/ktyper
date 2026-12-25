'use strict';

// Mode `?debug=1` : FPS, erreurs JS et bouton « Copier le rapport » (pas de console sur téléphone).
// Chargé avant script.js pour capter aussi ses erreurs de démarrage.
(() => {
  if (new URLSearchParams(location.search).get('debug') !== '1') return;

  const MAX_ERREURS = 20;
  const version = document.getElementById('version').textContent;
  // Les premières erreurs sont gardées (la première est souvent la cause), les suivantes comptées.
  const erreurs = [];
  let surplus = 0;
  let images = 0;
  let fps = 0;

  const panneau = document.createElement('div');
  panneau.id = 'debug';
  panneau.style.cssText =
    'position:fixed;left:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:99;' +
    'max-width:calc(100vw - 16px);padding:6px 8px;border-radius:8px;background:#000c;color:#fff;' +
    'font:12px monospace';
  const etat = document.createElement('pre');
  etat.style.cssText = 'margin:0 0 4px;max-height:30vh;overflow:auto;white-space:pre-wrap';
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.textContent = 'Copier le rapport';
  bouton.style.cssText = 'min-height:44px;padding:0 12px;color:#000;background:#fff';
  const secours = document.createElement('textarea');
  secours.readOnly = true;
  secours.hidden = true;
  panneau.append(etat, bouton, secours);
  document.body.append(panneau);

  function lignesErreurs() {
    return surplus ? [...erreurs, `… ${surplus} erreur(s) de plus`] : erreurs;
  }

  function afficher() {
    etat.textContent = [`${version} · ${fps} FPS`, ...lignesErreurs()].join('\n');
  }

  function noter(message) {
    if (erreurs.length < MAX_ERREURS) erreurs.push(message);
    else surplus += 1;
    afficher();
  }

  function rapport() {
    return [
      `K typer ${version}`,
      `Appareil : ${navigator.userAgent}`,
      `Écran : ${window.innerWidth}×${window.innerHeight} @${window.devicePixelRatio}x`,
      erreurs.length ? `Erreurs (${erreurs.length + surplus}) :` : 'Erreurs : aucune',
      ...lignesErreurs().map((erreur) => `- ${erreur}`),
    ].join('\n');
  }

  window.addEventListener('error', (e) => noter(`${e.message} (${e.filename}:${e.lineno})`));
  window.addEventListener('unhandledrejection', (e) =>
    noter(`Promesse rejetée : ${String(e.reason)}`),
  );

  bouton.addEventListener('click', () => {
    const texte = rapport();
    // Appel synchrone (Safari exige le geste) ; sans contexte sécurisé, navigator.clipboard est absent.
    const copie =
      navigator.clipboard?.writeText(texte) ?? Promise.reject(new Error('presse-papiers absent'));
    copie
      .then(() => {
        bouton.textContent = 'Copié !';
        setTimeout(() => (bouton.textContent = 'Copier le rapport'), 1500);
      })
      // Presse-papiers refusé : on montre le texte à copier à la main.
      .catch(() => {
        secours.value = texte;
        secours.hidden = false;
        secours.select();
      });
  });

  function compter() {
    images += 1;
    requestAnimationFrame(compter);
  }
  requestAnimationFrame(compter);
  setInterval(() => {
    fps = images;
    images = 0;
    afficher();
  }, 1000);
  afficher();
})();
