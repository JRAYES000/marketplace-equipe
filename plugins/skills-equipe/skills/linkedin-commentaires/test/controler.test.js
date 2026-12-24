'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const { controlerLot } = require('../controler');

const SCRIPT = path.join(__dirname, '..', 'controler.js');
const MAINTENANT = new Date('2026-12-24T12:00:00.000Z');
const TEXTE = "Le tri des demandes me paraît plus dur que l'envoi. Comment repérez-vous une demande urgente ?";

function commentaire(ecart = {}) {
  return {
    compte: 'julien-agency', genre: 'vraie_question', texte: TEXTE, auteur: 'Ines Verlaine',
    postedAt: '2026-12-24T10:00:00.000Z', shareUrn: 'urn:li:share:1', ...ecart,
  };
}
const controler = (lot, registre = {}) => controlerLot(lot, { maintenant: MAINTENANT, registre });

test('un commentaire conforme passe et rend ses arguments', () => {
  const [r] = controler([commentaire()]);
  assert.equal(r.ok, true, r.raison);
  assert.equal(r.args.target_urn, 'urn:li:share:1');
  assert.equal(r.alerte, null);
});

test('deux commentaires pour la meme personne dans le meme lot : le second est refuse', () => {
  const r = controler([commentaire(), commentaire({ auteur: 'INES  Verlaine', shareUrn: 'urn:li:share:2' })]);
  assert.deepEqual(r.map((x) => x.ok), [true, false]);
  assert.match(r[1].raison, /jamais deux fois la meme personne/);
});

test('le quota compte le registre et le lot ensemble', () => {
  const registre = { 'julien-agency': [1, 2, 3, 4].map((n) => ({ date: '2026-12-24', auteurCible: `P${n}` })) };
  const r = controler([commentaire(), commentaire({ auteur: 'Autre Personne' })], registre);
  assert.deepEqual(r.map((x) => x.ok), [true, false]);
  assert.match(r[1].raison, /quota journalier atteint/);
});

test('fraicheur : alerte au-dela de 4 h, refus au-dela de 48 h ou sans date', () => {
  const [a] = controler([commentaire({ postedAt: '2026-12-24T02:00:00.000Z' })]);
  assert.equal(a.ok, true);
  assert.match(a.alerte, /10\.0 h/);
  assert.equal(controler([commentaire({ postedAt: '2026-12-20T02:00:00.000Z' })])[0].ok, false);
  assert.equal(controler([commentaire({ postedAt: undefined })])[0].ok, false);
});

test('sans shareUrn : controle le texte, sans arguments d\'API', () => {
  const [r] = controler([commentaire({ shareUrn: undefined })]);
  assert.equal(r.ok, true, r.raison);
  assert.equal(r.args, null);
});

test('compte ferme refuse', () => {
  assert.match(controler([commentaire({ compte: 'julien-partners' })])[0].raison, /canal de publication reel/);
});

test('reponse : ni fraicheur ni quota, mais commentaire parent obligatoire et promesse refusee', () => {
  const plein = { 'julien-agency': [1, 2, 3, 4, 5].map((n) => ({ date: '2026-12-24', auteurCible: `P${n}` })) };
  const reponse = {
    compte: 'julien-agency', genre: 'reponse', shareUrn: 'urn:li:share:1',
    texte: "Merci pour ce retour. Le tri reste l'étape la plus longue à régler.",
    commentaireParent: 'urn:li:comment:(urn:li:activity:1,2)',
  };
  const [r] = controler([reponse], plein);
  assert.equal(r.ok, true, r.raison);
  assert.equal(r.args.target_urn, reponse.commentaireParent);
  assert.match(controler([{ ...reponse, commentaireParent: undefined }])[0].raison, /commentaireParent manquant/);
  assert.match(controler([{ ...reponse, texte: 'Merci pour ce retour. Je reviens vers vous demain.' }])[0].raison, /promesse/);
});

test('CLI : --enregistrer ecrit le registre hors de la skill, un second passage est refuse', () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'lc-controler-'));
  const env = { ...process.env, LINKEDIN_COMMENTAIRES_DOSSIER: dossier };
  try {
    const lot = path.join(dossier, 'lot.json');
    fs.writeFileSync(lot, JSON.stringify([commentaire({ postedAt: new Date(Date.now() - 3600000).toISOString() })]));
    assert.match(execFileSync('node', [SCRIPT, lot, '--enregistrer'], { env, encoding: 'utf8' }), /1 commentaire\(s\) ajoute/);
    const registre = JSON.parse(fs.readFileSync(path.join(dossier, 'registre-commentaires.json'), 'utf8'));
    assert.equal(registre['julien-agency'].length, 1);
    const second = spawnSync('node', [SCRIPT, lot], { env, encoding: 'utf8' });
    assert.equal(second.status, 1);
    assert.match(second.stdout, /REFUS 1 Ines Verlaine/);
  } finally {
    fs.rmSync(dossier, { recursive: true, force: true });
  }
});
