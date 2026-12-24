'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { choisirCandidats, dateExacte } = require('../relever');

const MAINTENANT = new Date('2026-12-24T12:00:00.000Z');
const post = (nom, heures, extra = {}) => ({
  id: nom, authorName: nom, authorPublicIdentifier: nom, url: `https://www.linkedin.com/posts/${nom}`, text: 't',
  postedAt: new Date(MAINTENANT - heures * 3600000).toISOString(), commentsCount: 0, ...extra,
});
const noms = (r) => r.candidats.map((p) => p.id);

test('dateExacte lit l\'instant dans l\'identifiant à 19 chiffres, sinon garde la date reçue', () => {
  const id = String(BigInt(MAINTENANT.getTime()) << 22n);
  assert.equal(id.length, 19);
  assert.equal(dateExacte({ id, postedAt: 'x' }), MAINTENANT.toISOString());
  assert.equal(dateExacte({ id: 'abc', postedAt: 'x' }), 'x');
});

test('sous 4 h, du plus récent au plus ancien, une fois par personne, sans groupe ni post trop commenté', () => {
  const r = choisirCandidats([
    post('b', 3), post('a', 1), post('a-ancien', 2, { authorName: 'A ' }), post('vieux', 10), post('pris', 1),
    post('groupe', 1, { url: 'https://www.linkedin.com/feed/update/urn:li:groupPost:1-2' }), post('foule', 1, { commentsCount: 31 }),
  ], { maintenant: MAINTENANT, dejaPris: ['PRIS'], maxCommentaires: 30 });
  assert.equal(r.frais, true);
  assert.deepEqual(noms(r), ['a', 'b']);
});

test('aucun post sous 4 h : un seul candidat de moins de 48 h, et rien au-delà', () => {
  const options = { maintenant: MAINTENANT, maxCommentaires: 30 };
  const r = choisirCandidats([post('hier', 20), post('avant-hier', 40)], options);
  assert.deepEqual([r.frais, noms(r)], [false, ['hier']]);
  assert.deepEqual(noms(choisirCandidats([post('vieux', 49)], options)), []);
});
