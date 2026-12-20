// node --test tests/routine.test.js
const test = require('node:test');
const assert = require('node:assert');
const { choisir, compter, appliquerPasses, plusJours, arbitrer } = require('../scripts/routine.js');

const R = [
  { requete: 'a', filtre: 'ecole', statut: 'validee', rendement: 0.9 },
  { requete: 'b', filtre: 'ecole', statut: 'validee', rendement: null },
  { requete: 'c', filtre: 'ecole', statut: 'proposee', rendement: 0.99 },
  { requete: 'd', filtre: 'ecole', statut: 'abandonnee', rendement: 0.99 },
  { requete: 'e', filtre: 'infirmiere', statut: 'validee', rendement: 0.2 },
];

test('choisir : validees seulement, par rendement decroissant', () => {
  const r = choisir(R, {}, '2026-12-28', { cible: 100, taille: 40 });
  assert.deepStrictEqual(r.passes.map(p => p.requete), ['a', 'b', 'e']);
  assert.strictEqual(r.passes[1].rendement, 0.5);
  assert.strictEqual(r.passes[2].filtre, 'infirmiere');
});

test('choisir : une requete suspendue est sautee, puis revient', () => {
  const etat = { requetes: { a: { suspendue_jusqu: '2027-01-05' } } };
  assert.deepStrictEqual(choisir(R, etat, '2026-12-28').passes.map(p => p.requete), ['b', 'e']);
  assert.deepStrictEqual(choisir(R, etat, '2027-01-05').passes.map(p => p.requete), ['a', 'b', 'e']);
});

test('choisir : le rendement mesure remplace celui du fichier', () => {
  const etat = { requetes: { e: { rendement: 0.95, dernier: '2026-12-28' } } };
  assert.strictEqual(choisir(R, etat, '2026-12-29').passes[0].requete, 'e');
});

test('choisir : s arrete quand le rendement attendu couvre la cible avec marge', () => {
  const beaucoup = Array.from({ length: 12 }, (_, i) => ({ requete: 'r' + i, filtre: 'ecole', statut: 'validee', rendement: 0.9 }));
  const r = choisir(beaucoup, {}, '2026-12-28', { cible: 100, taille: 40 });
  assert.strictEqual(r.passes.length, 6); // 6 x 40 x 0,9 x 0,7 = 151 >= 150
  assert.ok(choisir(beaucoup, {}, '2026-12-28', { cible: 1000, taille: 40 }).passes.length <= 8);
});

test('compter : entree en campagne = email et trois textes', () => {
  const f = (o) => ({ 'Date extraction': '2026-12-28', Requete: 'a', Email: '', Objet: '', Accroche: '', Relance: '', ...o });
  const c = compter([
    f({ Email: 'x@y.fr', Objet: 'o', Accroche: 'a', Relance: 'r' }),
    f({ Email: 'x@y.fr' }),
    f({ Objet: 'o', Accroche: 'a', Relance: 'r' }),
    f({ 'Date extraction': '2026-12-27', Email: 'x@y.fr', Objet: 'o', Accroche: 'a', Relance: 'r' }),
    f({ 'Date extraction': '2026-12-28T07:12:00', Requete: 'b', Email: 'z@y.fr', Objet: 'o', Accroche: 'a', Relance: 'r' }),
  ], '2026-12-28');
  assert.deepStrictEqual([c.total_base, c.fiches, c.avec_email, c.entrees], [5, 4, 3, 2]);
  assert.deepStrictEqual(c.parRequete.a, { fiches: 3, avec_email: 2, entrees: 1 });
});

test('appliquerPasses : rendement, suspension d une requete tarie, entree invalide ignoree', () => {
  const etat = { requetes: { a: { suspendue_jusqu: '2026-12-01' } } };
  const s = appliquerPasses(etat, [
    { requete: 'a', cv: 40, fiches: 30 }, { requete: 'b', cv: 40, fiches: 0 },
    { requete: 'c', cv: 0, fiches: 0 }, { requete: 'd', cv: 'x', fiches: 1 }, null,
  ], '2026-12-28');
  assert.deepStrictEqual(s, ['b', 'c']);
  assert.strictEqual(etat.requetes.a.rendement, 0.75);
  assert.strictEqual(etat.requetes.a.suspendue_jusqu, undefined);
  assert.strictEqual(etat.requetes.b.suspendue_jusqu, '2027-01-11');
  assert.strictEqual(etat.requetes.d, undefined);
  assert.strictEqual(plusJours('2026-12-28', 14), '2027-01-11');
});

test('compter : un verrou ou une fiche TEST- ne compte pas', () => {
  const c = compter([
    { 'Date extraction': '2026-12-28', Requete: 'a', Email: 'x@y.fr', Objet: 'o', Accroche: 'a', Relance: 'r' },
    { Requete: 'TEST-routine-2026-12-28-PC', Nom: 'VERROU ROUTINE' },
  ], '2026-12-28');
  assert.deepStrictEqual([c.total_base, c.fiches, c.entrees], [1, 1, 1]);
});

test('arbitrer : le verrou le plus ancien gagne, un verrou de plus de 6 h ne bloque plus', () => {
  const t = Date.parse('2026-12-28T07:00:10Z');
  const a = { id: 'a', poste: 'FIXE', cree: '2026-12-28T07:00:01.000Z' };
  const b = { id: 'b', poste: 'LAPTOP', cree: '2026-12-28T07:00:03.000Z' };
  assert.strictEqual(arbitrer([b, a], t).id, 'a');
  assert.strictEqual(arbitrer([{ ...b, cree: a.cree }, a], t).id, 'a'); // egalite : plus petit identifiant
  assert.strictEqual(arbitrer([{ ...a, cree: '2026-12-28T00:30:00.000Z' }, b], t).id, 'b');
  assert.strictEqual(arbitrer([], t), null);
});
