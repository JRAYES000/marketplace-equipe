// node --test tests/routine.test.js
const test = require('node:test');
const assert = require('node:assert');
const { choisir, suivante, compter, appliquerPasses, plusJours, arbitrer } = require('../scripts/routine.js');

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
  assert.strictEqual(r.passes.length, 7); // 7 x 40 x 0,9 x 0,65 = 164 >= 150 ; 6 passes = 140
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

// v11.22 : choix de la passe suivante.
const S = [
  { requete: 'a', filtre: 'ecole', statut: 'validee', rendement: 0.9 },
  { requete: 'b', filtre: 'ecole', statut: 'validee', rendement: 0.5 },
  { requete: 'c', filtre: 'ecole', statut: 'validee', rendement: 0.1 },
  { requete: 'd', filtre: 'ecole', statut: 'proposee', rendement: 0.99 },
];
const J = '2026-12-28';

test('v11.22 suivante : la meilleure requete validee d abord, jamais une proposee', () => {
  const s = suivante(S, {}, [], J, { cible: 100, taille: 40 });
  assert.deepStrictEqual([s.fini, s.requete, s.reste], [false, 'a', 100]);
});

test('v11.22 suivante : une bonne requete repasse avant une moins bonne jamais faite', () => {
  const s = suivante(S, {}, [{ requete: 'a', cv: 40, fiches: 37, entrees: 25 }], J);
  assert.deepStrictEqual([s.requete, s.attendu, s.reste], ['a', 0.53, 75]);
});

test('v11.22 suivante : la decote fait passer a la requete suivante', () => {
  const s = suivante(S, {}, [{ requete: 'a', cv: 40, fiches: 20, entrees: 14 }], J);
  assert.strictEqual(s.requete, 'b'); // a : 14 / 40 x 0,85 = 0,30 ; b : 0,5 x 0,65 = 0,33
});

test('v11.22 suivante : liste au bout, plafond par requete, plancher', () => {
  assert.strictEqual(suivante(S, {}, [{ requete: 'a', cv: 12, fiches: 12, entrees: 12 }], J).requete, 'b');
  const a = { requete: 'a', cv: 40, fiches: 30, entrees: 20 };
  assert.strictEqual(suivante(S, {}, [a, a, a, a], J, { cible: 1000 }).requete, 'b');
  const nul = q => ({ requete: q, cv: 40, fiches: 2, entrees: 1 });
  const s = suivante(S, {}, [nul('a'), nul('b')], J);
  assert.deepStrictEqual([s.fini, s.raison], [true, 'requetes epuisees']);
});

test('v11.22 suivante : cible atteinte, requete suspendue, liste restreinte, plafond du jour', () => {
  assert.strictEqual(suivante(S, {}, [{ requete: 'a', cv: 40, fiches: 40, entrees: 100 }], J).raison, 'cible atteinte');
  assert.strictEqual(suivante(S, { requetes: { a: { suspendue_jusqu: '2027-01-05' } } }, [], J).requete, 'b');
  assert.strictEqual(suivante(S, {}, [], J, { parmi: ['b', 'c'] }).requete, 'b');
  const p = Array.from({ length: 14 }, () => ({ requete: 'z', cv: 40, fiches: 5, entrees: 5 }));
  assert.strictEqual(suivante(S, {}, p, J).fini, true);
});

test('v11.22 suivante : les entrees mesurees un autre jour l emportent sur le rendement en fiches', () => {
  const etat = { requetes: { b: { rendement: 0.5, entrees_par_cv: 0.8 } } };
  assert.strictEqual(suivante(S, etat, [], J).requete, 'b');
});

test('v11.22 appliquerPasses : garde les entrees par CV', () => {
  const etat = {};
  appliquerPasses(etat, [{ requete: 'a', cv: 40, fiches: 30, entrees: 20 }], J);
  assert.strictEqual(etat.requetes.a.entrees_par_cv, 0.5);
});

test('v11.22 compter : une messagerie en attente ne compte pas comme entree', () => {
  const f = e => ({ 'Date extraction': J, Requete: 'a', Email: e, Objet: 'o', Accroche: 'a', Relance: 'r' });
  const c = compter([f('x@Hotmail.fr'), f('y@gmail.com'), f('z@outlook-coiffure.fr')], J, ['hotmail', 'outlook']);
  assert.deepStrictEqual([c.fiches, c.entrees, c.en_attente], [3, 2, 1]);
  assert.strictEqual(compter([f('x@hotmail.fr')], J).entrees, 1);
});

test('v11.22.1 appliquerPasses : une passe d un autre jour ne compte pas dans ce bilan', () => {
  const etat = {};
  appliquerPasses(etat, [{ date: '2026-12-21', requete: 'a', cv: 40, fiches: 30, entrees: 20 }, { date: '2026-12-22', requete: 'b', cv: 40, fiches: 40, entrees: 29 }], '2026-12-22');
  assert.deepStrictEqual(Object.keys(etat.requetes), ['b']);
  assert.strictEqual(etat.requetes.b.entrees_par_cv, 0.73);
});

test('v11.25 suivante : une requete mesuree sous le plancher revient au bout de 14 jours, en dernier', () => {
  const etat = { requetes: { a: { dernier: '2026-12-20', entrees_par_cv: 0 }, b: { dernier: '2026-12-14', entrees_par_cv: 0 }, c: { dernier: '2026-12-27', entrees_par_cv: 0.1 } } };
  assert.strictEqual(suivante(S, etat, [], J).requete, 'c');
  const apresC = [{ requete: 'c', cv: 40, fiches: 2, entrees: 1 }];
  assert.strictEqual(suivante(S, etat, apresC, J).requete, 'b');
  assert.strictEqual(suivante(S, etat, [...apresC, { requete: 'b', cv: 40, fiches: 2, entrees: 1 }], J).fini, true); // a : mesuree il y a 8 jours
  assert.strictEqual(suivante(S, etat, apresC, '2027-01-03').requete, 'a'); // egalite : ordre du fichier
});

test('v11.25 suivante : une requete suspendue 14 jours revient vraiment', () => {
  const etat = {};
  appliquerPasses(etat, [{ requete: 'a', cv: 40, fiches: 0, entrees: 0 }], '2026-12-14');
  assert.strictEqual(suivante([S[0]], etat, [], '2026-12-27').fini, true);
  assert.strictEqual(suivante([S[0]], etat, [], J).requete, 'a');
});
