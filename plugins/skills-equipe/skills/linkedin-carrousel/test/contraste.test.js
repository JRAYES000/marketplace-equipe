'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { chargerGabarit, injecterDiapo } = require('../generer-pdf');
const { METIERS_VALIDES } = require('../lib/modeles');

/**
 * Brief Julien du 10/09/2026 : "fort contraste". Ratio WCAG calcule sur les couleurs REELLEMENT
 * rendues (getComputedStyle), jamais sur les valeurs lues dans le CSS.
 *
 * Depuis le 28/12/2026 (charte AI Skills Agency) : 4,5:1 au moins pour TOUT texte visible, sur les six
 * mises en page et dans les trois couleurs de metier, contre le premier fond opaque derriere lui.
 */
const SEUIL = 4.5;

const COLONNES = {
  colonneGauche: { titre: 'Avant', items: ['Relance manuelle'] },
  colonneDroite: { titre: 'Après', items: ['Relance automatique'] },
};
const SOURCE = { source: 'Baromètre de mesure, janvier 2026' };
const DIAPOS = {
  couverture: { role: 'hook', titre: 'Titre de mesure', accent: 'mesure' },
  texte: { role: 'contenu', titre: 'Titre de mesure', texte: 'Texte de soutien.', ...SOURCE },
  'gros-chiffre': { role: 'contenu', modele: 'gros-chiffre', titre: 'Titre', chiffre: '4/5', texte: 'Légende.', ...SOURCE },
  comparaison: { role: 'contenu', modele: 'comparaison', titre: 'Titre', ...COLONNES, ...SOURCE },
  checklist: { role: 'contenu', modele: 'checklist', titre: 'Titre', items: ['Un point'], ...SOURCE },
  citation: { role: 'contenu', modele: 'citation', citation: 'Une phrase.', auteur: 'Un auteur', citationSource: 'https://exemple.test', ...SOURCE },
  cta: { role: 'contenu', modele: 'cta', titre: 'Titre de mesure', accent: 'mesure', texte: 'Texte.', bouton: 'Écrivez-moi', ...SOURCE },
  emplacement: { role: 'contenu', titre: 'Titre', texte: 'Texte.', imageEmplacement: true },
};

function luminance([r, g, b]) {
  const f = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function ratio(a, b) {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (sombre + 0.05);
}

/** Chaque element visible qui porte du texte, avec sa couleur et le fond opaque qui est derriere. */
const releverTextes = () => {
  const rgba = (v) => (v.match(/[\d.]+/g) || []).map(Number);
  const marcheur = document.createTreeWalker(document.querySelector('.slide'), NodeFilter.SHOW_TEXT);
  const releve = [];
  while (marcheur.nextNode()) {
    const el = marcheur.currentNode.parentElement;
    if (!marcheur.currentNode.textContent.trim() || !el.checkVisibility({ visibilityProperty: true })) continue;
    let opacite = 1;
    let fond = null;
    for (let n = el; n; n = n.parentElement) {
      opacite *= Number(getComputedStyle(n).opacity);
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (!fond && (c.length === 3 || c[3] === 1)) fond = c.slice(0, 3);
    }
    releve.push({ classe: el.className || el.tagName, couleur: rgba(getComputedStyle(el).color), fond, opacite });
  }
  return releve;
};

for (const metier of METIERS_VALIDES) {
  test(`${metier} -- tout texte visible a un contraste d'au moins ${SEUIL}:1, sur les six mises en page`, async () => {
    const { entete, blocDiapo, pied } = chargerGabarit('julien-agency');
    const navigateur = await chromium.launch();
    try {
      const page = await navigateur.newPage({ viewport: { width: 1080, height: 1350 } });
      for (const [nom, diapo] of Object.entries(DIAPOS)) {
        await page.setContent(`${entete}${injecterDiapo(blocDiapo, diapo, 0, { total: 7, metier })}${pied}`, { waitUntil: 'load' });
        const textes = await page.evaluate(releverTextes);
        assert.ok(textes.length >= 4, `${nom} : ${textes.length} textes releves, la mesure ne prouve rien`);
        for (const { classe, couleur, fond, opacite } of textes) {
          const mesure = ratio(couleur, fond);
          assert.equal(opacite, 1, `${nom} / .${classe} : texte en transparence, contraste non mesurable`);
          assert.ok(mesure >= SEUIL, `${nom} / .${classe} (${metier}) : ${mesure.toFixed(2)}:1, attendu ${SEUIL}:1`);
        }
      }
    } finally {
      await navigateur.close();
    }
  });
}
