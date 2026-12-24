'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { normaliser, ratioAuteur, lireVeille, releverPosts, trierReleve, identifiantDe } = require('../relever');

const MAINTENANT = new Date('2026-12-24T12:00:00.000Z');
const COEFFICIENTS = { reactions: 1, commentaires: 3, partages: 5 };
const utc = (joursAvant) => MAINTENANT / 1000 - joursAvant * 86400;
const brut = (id, joursAvant, reactions, extra = {}) => ({
  id, url: `https://www.linkedin.com/posts/${id}`, text: `texte ${id}`, createdUtc: utc(joursAvant),
  author: { name: 'Auteur A', handle: 'auteur-a' }, engagement: { reactions, comments: 0, reposts: 0 }, ...extra,
});
const reponse = (corps, status = 200) => ({ ok: status < 400, status, json: async () => corps, text: async () => JSON.stringify(corps) });
// 12 posts ordinaires à 10 réactions, vieux de 10 à 21 jours.
const ordinaires = Array.from({ length: 12 }, (_, i) => brut(`o${i}`, 10 + i, 10));

test('normaliser rend la forme attendue par trierPosts', () => {
  const p = normaliser(brut('x', 1, 7, { engagement: { reactions: 7, comments: 2, reposts: 1 } }), 'auteur-a');
  assert.deepEqual([p.id, p.authorPublicIdentifier, p.reactionsCount, p.commentsCount, p.sharesCount], ['x', 'auteur-a', 7, 2, 1]);
  assert.equal(p.postedAt, '2026-12-23T12:00:00.000Z');
  assert.equal(p.sansMedia, true);
  assert.equal(normaliser(brut('y', 1, 0, { engagement: undefined, videoUrl: 'https://v' }), 'auteur-a').sansMedia, false);
});

test('ratioAuteur compare à la médiane des autres posts, et se tait sous 10 posts', () => {
  const posts = [brut('fort', 1, 40), ...ordinaires].map((b) => normaliser(b, 'auteur-a'));
  assert.equal(ratioAuteur(posts[0], posts, { coefficients: COEFFICIENTS, maintenant: MAINTENANT }), 4);
  assert.equal(ratioAuteur(posts[0], posts.slice(0, 10), { coefficients: COEFFICIENTS, maintenant: MAINTENANT }), null);
});

test('lireVeille compte la semaine de Paris et ignore brouillons supprimés, autres comptes et autres skills', () => {
  const l = (source, statut, publier_le, compte = 'agency') => ({ source, statut, publier_le, compte });
  const { semaines, sources, actifs } = lireVeille([
    l('agent-veille-virale 111 https://x', 'publie', '2026-12-22T07:45:00.000Z'),
    l('linkedin-veille-virale 222 https://x', 'a_publier', '2026-12-27T23:30:00.000Z'), // lundi 28 à Paris
    l('agent-veille-virale 333 https://x', 'idee_supprimee', '2026-12-23T07:45:00.000Z'),
    l('agent-veille-virale 444 https://x', 'publie', '2026-12-23T07:45:00.000Z', 'partners'),
    l('contenu-linkedin', 'publie', '2026-12-23T07:45:00.000Z'),
  ], 'julien-agency');
  assert.deepEqual(semaines, { '2026-12-21': 1, '2026-12-28': 1 });
  assert.deepEqual(actifs.map((a) => `${a.jour} ${a.statut}`), ['2026-12-22 publie', '2026-12-28 a_publier']);
  for (const id of ['111', '222', '333', '444']) assert.ok(sources.includes(id));
});

test('releverPosts : un compte en échec est nommé, les autres sont lus', async () => {
  const appels = [];
  const recuperer = async (url, { body }) => {
    appels.push(url);
    return JSON.parse(body).url.includes('refuse')
      ? reponse({ error: 'invalid' }, 400)
      : reponse({ output: { found: true, data: { items: [brut('a', 1, 5), null] } }, costUsd: 0.004 });
  };
  const r = await releverPosts(['https://www.linkedin.com/in/auteur-a/', 'https://www.linkedin.com/in/refuse/'], { cle: 'k', recuperer });
  assert.equal(r.nbLus, 1);
  assert.equal(r.posts.length, 1);
  assert.equal(r.cout, 0.004);
  assert.match(r.echecs[0], /^refuse : HTTP 400/);
  assert.ok(appels.every((u) => u.includes('max_cost_usd=0.006')), 'chaque appel est plafonné');
});

test('trierReleve garde le seuil du score, ajoute le ratio et écarte un post source déjà traité', () => {
  const posts = [brut('neuf', 1, 40), brut('deja', 2, 50), brut('faible', 1, 2), ...ordinaires].map((b) => normaliser(b, 'auteur-a'));
  const r = trierReleve(posts, { abonnes: { 'auteur-a': 10000 }, sources: 'agent-veille-virale deja https://x', maintenant: MAINTENANT });
  assert.deepEqual(r.nouveaux.map((p) => p.id), ['neuf']);
  assert.equal(r.dejaTraites, 1);
  assert.equal(r.nouveaux[0].ratio, 4);
});

test('identifiantDe lit le pseudo dans l\'URL du profil', () => {
  assert.equal(identifiantDe('https://www.linkedin.com/in/matt-wolfe-30841712/'), 'matt-wolfe-30841712');
});
