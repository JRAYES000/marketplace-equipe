#!/usr/bin/env node
'use strict';

/**
 * Rendu LOCAL (Playwright, aucun appel reseau) des diapos en PNG : inspection
 * page par page avant le PDF final (etape 3 du deroule de SKILL.md) et image
 * de couverture unique.
 *
 * Reutilise exactement le meme gabarit/injection que generer-pdf.js
 * (chargerGabarit, injecterDiapo) : le rendu d'une diapo en PNG ne doit
 * jamais diverger visuellement du rendu de la meme diapo en PDF.
 *
 * Deux fonctions :
 *   - genererImagesParDiapo  : une image PNG par diapo (mode "par-diapo").
 *   - genererImageCouverture : une seule image PNG, la diapo hook (ou la
 *     premiere) (mode "couverture").
 *
 * Le mode "par-diapo" ajoute planche.png : toutes les pages sur une image, a la largeur
 * d'un telephone (375 px), pour relire l'ensemble d'un coup.
 *
 * Usage CLI (par-diapo controle d'abord les diapos, comme generer-pdf.js) :
 *   node generer-images.js par-diapo   <compte> <fichier-diapos.json> [dossier-sortie]
 *   node generer-images.js couverture  <compte> <fichier-diapos.json> [sortie.png]
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const {
  chargerGabarit,
  injecterDiapo,
  titreDepuisDiapos,
  validerEspacementReel,
} = require('./generer-pdf');
const { validerDiapos } = require('./lib/valider-diapos');
const { dataUriDepuisChemin } = require('./lib/assets');

const SKILL_DIR = __dirname;
const SORTANTS_DIR = path.join(SKILL_DIR, 'sortants');

const LARGEUR_PX = 1080;
const HAUTEUR_PX = 1350;
const PLANCHE_LARGEUR_PAGE_PX = 375;
const PLANCHE_COLONNES = 4;
const PLANCHE_ECART_PX = 12;

function construireDocumentUneDiapo(compte, diapo, index, { contexte, total } = {}) {
  const { entete, blocDiapo, pied } = chargerGabarit(compte);
  return `${entete}${injecterDiapo(blocDiapo, diapo, index, { contexte, total })}${pied}`;
}

/**
 * Rendu bas niveau : une diapo -> un fichier PNG, via une page Playwright
 * dediee au viewport exact 1080x1350 (meme dimensions que la page PDF, donc
 * meme mise en page CSS -- aucun readapting de gabarit necessaire).
 */
async function rendreDiapoEnPng({ navigateur, compte, diapo, index, cheminSortie, contexte, total, forcerLogoVisible = false }) {
  const diapoRendue = forcerLogoVisible ? { ...diapo, role: 'contenu' } : diapo;
  const html = construireDocumentUneDiapo(compte, diapoRendue, index, { contexte, total });
  const page = await navigateur.newPage({ viewport: { width: LARGEUR_PX, height: HAUTEUR_PX } });
  try {
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await validerEspacementReel(page);
    fs.mkdirSync(path.dirname(cheminSortie), { recursive: true });
    await page.screenshot({ path: cheminSortie, type: 'png' });
    return cheminSortie;
  } finally {
    await page.close();
  }
}

function dossierSortieParDefaut(compte, diapos) {
  const base = titreDepuisDiapos(diapos);
  return path.join(SORTANTS_DIR, compte, `${base} - images par diapo`);
}

function cheminCouvertureParDefaut(compte, diapos) {
  const base = titreDepuisDiapos(diapos);
  return path.join(SORTANTS_DIR, compte, `${base} - couverture.png`);
}

/** Toutes les pages deja rendues sur une seule image, 4 par ligne, a la largeur d'un telephone. */
async function rendrePlanche({ navigateur, chemins, cheminSortie }) {
  const largeur = PLANCHE_COLONNES * PLANCHE_LARGEUR_PAGE_PX + (PLANCHE_COLONNES + 1) * PLANCHE_ECART_PX;
  const images = chemins.map((c) => `<img src="${dataUriDepuisChemin(c)}" alt="">`).join('');
  const page = await navigateur.newPage({ viewport: { width: largeur, height: 600 } });
  try {
    await page.setContent(
      `<style>body{margin:0;padding:${PLANCHE_ECART_PX}px;box-sizing:border-box;background:#777;display:flex;` +
      `flex-wrap:wrap;gap:${PLANCHE_ECART_PX}px}img{width:${PLANCHE_LARGEUR_PAGE_PX}px;display:block}</style>${images}`,
      { waitUntil: 'load' }
    );
    await page.screenshot({ path: cheminSortie, type: 'png', fullPage: true });
    return cheminSortie;
  } finally {
    await page.close();
  }
}

/**
 * Mode "par-diapo" : une image PNG par diapo, numerotees comme dans le PDF
 * (01, 02, ...). Ce script ne fait QUE le rendu local, zero appel reseau.
 */
async function genererImagesParDiapo({ compte, diapos, dossierSortie }) {
  if (!Array.isArray(diapos) || diapos.length === 0) {
    throw new Error('La liste de diapos est vide.');
  }
  const dossier = dossierSortie || dossierSortieParDefaut(compte, diapos);
  fs.mkdirSync(dossier, { recursive: true });

  const navigateur = await chromium.launch();
  try {
    const chemins = [];
    for (let index = 0; index < diapos.length; index += 1) {
      const numero = String(index + 1).padStart(2, '0');
      const cheminSortie = path.join(dossier, `diapo-${numero}.png`);
      chemins.push(await rendreDiapoEnPng({ navigateur, compte, diapo: diapos[index], index, cheminSortie, total: diapos.length }));
    }
    const planche = await rendrePlanche({ navigateur, chemins, cheminSortie: path.join(dossier, 'planche.png') });
    return { dossier, chemins, planche, nombreImages: chemins.length };
  } finally {
    await navigateur.close();
  }
}

/**
 * Mode "couverture" : une seule image PNG, la diapo "hook" si presente sinon
 * la premiere diapo de la liste (perd le format feuilletable).
 *
 * Rendue avec `contexte: 'image-seule'` (ajoute le 18/09/2026) : masque la
 * fleche "Balayez" et le numero de page, reperes de carrousel qui n'ont pas
 * de sens sur une seule image sans suite -- incident reel du meme jour
 * (premiere publication image-seule pour julien-partners, "Balayez" visible
 * sans rien a balayer). Le rendu PDF multi-pages (genererPdf) et le mode
 * "par-diapo" ci-dessus gardent le contexte "carrousel" par defaut, inchange.
 *
 * Rendue avec `forcerLogoVisible: true` (ajoute le 18/09/2026, second
 * incident du meme jour) : les trois gabarits masquent le logo Claude Agency
 * sur la diapo `role: "hook"` (`.slide[data-role="hook"] .logo { display:
 * none; }`), correct pour un vrai carrousel feuilletable (le logo apparait
 * a partir de la page 2) mais faux ici -- une "couverture" est une image
 * UNIQUE, il n'y a jamais de page 2, le logo doit rester visible des la
 * premiere et seule image. Seul le rendu est modifie (clone de la diapo
 * avec `role: 'contenu'` juste avant le rendu Playwright) : le fichier de
 * diapos source, lui, garde `role: "hook"` intact -- ce champ reste correct
 * et utile ailleurs (ex. detection de l'index dans genererImageCouverture
 * ci-dessous, mode "par-diapo" qui doit garder le vrai role). Voir
 * SKILL.md pour le detail de l'incident.
 */
async function genererImageCouverture({ compte, diapos, sortie }) {
  if (!Array.isArray(diapos) || diapos.length === 0) {
    throw new Error('La liste de diapos est vide.');
  }
  const indexHook = diapos.findIndex((d) => d.role === 'hook');
  const index = indexHook === -1 ? 0 : indexHook;
  const cheminSortie = sortie || cheminCouvertureParDefaut(compte, diapos);

  const navigateur = await chromium.launch();
  try {
    await rendreDiapoEnPng({
      navigateur,
      compte,
      diapo: diapos[index],
      index,
      cheminSortie,
      contexte: 'image-seule',
      total: diapos.length,
      forcerLogoVisible: true,
    });
    return { cheminSortie, indexDiapoUtilisee: index };
  } finally {
    await navigateur.close();
  }
}

/**
 * Lit les dimensions d'un PNG directement depuis son chunk IHDR (8 octets de
 * signature + 4 octets de longueur + "IHDR" + largeur/hauteur sur 4 octets
 * chacun, big-endian) -- pas de dependance externe pour un controle qualite
 * aussi simple.
 */
function lireDimensionsPng(cheminFichier) {
  const buffer = fs.readFileSync(cheminFichier);
  const signatureAttendue = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!buffer.subarray(0, 8).equals(signatureAttendue)) {
    throw new Error(`${cheminFichier} n'est pas un PNG valide (signature absente).`);
  }
  return {
    largeur: buffer.readUInt32BE(16),
    hauteur: buffer.readUInt32BE(20),
    tailleOctets: buffer.length,
  };
}

async function main() {
  const [, , mode, compte, cheminDiapos, sortie] = process.argv;
  if (!mode || !compte || !cheminDiapos || !['par-diapo', 'couverture'].includes(mode)) {
    console.error('Usage : node generer-images.js <par-diapo|couverture> <compte> <fichier-diapos.json> [sortie]');
    process.exitCode = 1;
    return;
  }
  const diapos = JSON.parse(fs.readFileSync(cheminDiapos, 'utf-8'));

  if (mode === 'par-diapo') {
    validerDiapos(diapos);
    const resultat = await genererImagesParDiapo({ compte, diapos, dossierSortie: sortie });
    for (const chemin of resultat.chemins) {
      const { largeur, hauteur, tailleOctets } = lireDimensionsPng(chemin);
      console.log(`${chemin} -- ${largeur}x${hauteur}px, ${tailleOctets} octets`);
    }
    console.log(`Planche (toutes les pages, largeur telephone) : ${resultat.planche}`);
  } else {
    const resultat = await genererImageCouverture({ compte, diapos, sortie });
    const { largeur, hauteur, tailleOctets } = lireDimensionsPng(resultat.cheminSortie);
    console.log(`${resultat.cheminSortie} -- ${largeur}x${hauteur}px, ${tailleOctets} octets`);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}

module.exports = {
  genererImagesParDiapo,
  genererImageCouverture,
  lireDimensionsPng,
  dossierSortieParDefaut,
  cheminCouvertureParDefaut,
};
