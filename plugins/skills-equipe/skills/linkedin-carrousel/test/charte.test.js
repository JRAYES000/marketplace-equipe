'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { construireDocument, genererPdf } = require('../generer-pdf');
const { validerDiapos } = require('../lib/valider-diapos');
const { resoudreMetier } = require('../lib/modeles');

const EXEMPLE = require('../fixtures/diapos-exemple-ai-skills-agency.json');
const avecMetier = (metier) => EXEMPLE.map((d, i) => (i === 0 ? { ...d, metier } : d));

// Charte AI Skills Agency (28/12/2026) : la couleur dit le metier, une par carrousel.
test('le metier de la diapo 1 colore toutes les pages, bleu (auto) par defaut', () => {
  assert.equal(resoudreMetier(avecMetier('clients')), 'clients');
  assert.equal(resoudreMetier(avecMetier(undefined)), 'auto');
  const html = construireDocument('julien-agency', avecMetier('clients'));
  assert.equal(html.match(/<div class="slide clients"/g).length, EXEMPLE.length);
});

test('un metier inconnu est refuse avant tout rendu', () => {
  assert.doesNotThrow(() => validerDiapos(avecMetier('former')));
  assert.throws(() => validerDiapos(avecMetier('terracotta')), /"metier" inconnu/);
});

test('aucune couleur, police ni marque d\'avant la bascule dans les gabarits', () => {
  for (const fichier of fs.readdirSync(path.join(__dirname, '..', 'templates'))) {
    const html = fs.readFileSync(path.join(__dirname, '..', 'templates', fichier), 'utf-8');
    assert.doesNotMatch(html, /#CC785C|#934E3A|#FBF7F1|Bricolage|Schibsted|Claude (Agency|Partners)|box-shadow/i, fichier);
    assert.match(html, /font-family: 'Rubik'/, fichier);
  }
});

test('un mot plus large que la page est refuse, jamais coupe au bord', async () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'linkedin-carrousel-large-'));
  try {
    const diapos = EXEMPLE.map((d, i) => (i === 5
      ? { role: 'contenu', titre: 'Anticonstitutionnellementissimes', texte: 'Un mot seul, trop long.' }
      : d));
    await assert.rejects(
      genererPdf({ compte: 'julien-agency', diapos, sortie: path.join(dossier, 'x.pdf') }),
      /depasse la largeur/
    );
  } finally {
    fs.rmSync(dossier, { recursive: true, force: true });
  }
});
