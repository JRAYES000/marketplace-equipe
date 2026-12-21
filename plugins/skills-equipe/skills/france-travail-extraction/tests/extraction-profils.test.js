// Essai a blanc du script de parcours (v11.5). Lancer : node --test tests/extraction-profils.test.js
// Page factice, profils inventes. Il execute vraiment extraction-profils.js : `node --check` ne
// voit pas une fonction avalee par un commentaire (bug du 26/11/2026, « boutonCV is not defined »,
// publie en 11.3 et trouve seulement au lot reel suivant).
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'extraction-profils.js'), 'utf8');

// Trois profils : avec CV, sans CV, avec CV et un numero d'outre-mer dans la presentation.
const PROFILS_DEFAUT = [
  { nom: 'Camille EXEMPLE', titre: 'Projet de test', cv: true, pres: 'Presentation un.' },
  { nom: 'Sans CVTHEQUE', titre: 'Profil sans CV', cv: false, pres: 'Presentation deux.' },
  { nom: 'Dominique FICTIF', titre: 'Autre projet', cv: true, pres: 'Joignable au +596 696 00 00 00 pour tout projet de creation en Martinique.' },
];

function pageFactice(PROFILS = PROFILS_DEFAUT) {
  let i = 0;
  const telecharges = [];
  const texte = () => {
    const p = PROFILS[i];
    return 'Profil mis à jour le 01/11/2026\n\n' + p.nom + '\n' + p.titre + '\nDisponibilité immédiate\n' + p.pres + '\nPoints forts\n';
  };
  // Compteur en tete, comme sur le site : le script prend le premier « n / m » de la modale.
  const modale = { get innerText() { return (i + 1) + ' / ' + PROFILS.length + '\n' + texte(); } };
  const corps = {
    get textContent() { return texte(); },
    get innerText() { return texte(); },
    closest: () => modale,
    querySelectorAll: () => PROFILS[i].cv ? [{ textContent: 'Télécharger le CV', click: () => telecharges.push(PROFILS[i].nom) }] : [],
  };
  const suivant = { offsetParent: {}, textContent: 'Suivant', click: () => { if (i < PROFILS.length - 1) i++; } };
  const document = {
    hidden: false,
    body: { innerText: '3 résultats pour : Essai' },
    querySelectorAll: sel => sel === 'div.modal-body' ? [corps] : [suivant],
  };
  const window = { __pause: () => new Promise(r => setTimeout(r, 1)) };
  return { window, document, telecharges };
}

const lancer = (n, connus, filtre, profils) => {
  const { window, document, telecharges } = pageFactice(profils);
  if (connus) window.__connusBruts = connus;
  if (filtre) window.__filtre = filtre;
  const fin = /await window\.__run\(8\)\s*$/;
  assert.ok(fin.test(source), 'le script doit finir par « await window.__run(8) »');
  const corps = source.replace(fin, 'return await window.__run(' + n + ');');
  const f = new Function('window', 'document', 'return (async () => {\n' + corps + '\n})()');
  return f(window, document).then(r => ({ run: JSON.parse(r), journal: window.__log, telecharges }));
};

test('un profil sans CV est saute et ne compte pas dans les nouveaux', async () => {
  const { run, journal, telecharges } = await lancer(2);
  assert.strictEqual(run.nouveaux, 2);
  assert.strictEqual(run.sansCV, 1);
  assert.strictEqual(run.nouveauxTotal, 2);
  assert.deepStrictEqual(telecharges, ['Camille EXEMPLE', 'Dominique FICTIF']);
  const sans = journal.find(r => r.sansCV);
  assert.strictEqual(sans.nom, 'Sans CVTHEQUE');
  assert.strictEqual(sans.deja, true);
  assert.deepStrictEqual(journal.filter(r => !r.deja).map(r => r.dlRang), [0, 1]);
});

test('un profil deja en base est saute sans telechargement', async () => {
  const { run, telecharges } = await lancer(1, { noms: ['Camille EXEMPLE'], ecartes: [] });
  assert.strictEqual(run.sautes, 1);
  assert.strictEqual(run.sansCV, 1);
  assert.deepStrictEqual(telecharges, ['Dominique FICTIF']);
});

test('un numero d outre-mer de la presentation est lu', async () => {
  const { journal } = await lancer(2);
  assert.strictEqual(journal.find(r => r.nom === 'Dominique FICTIF').tel, '+596 696 00 00 00');
});

test('v11.6 : un profil deja en base est reconnu a son texte de presentation', async () => {
  const cle = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const h = s => require('crypto').createHash('sha256').update(cle(cle(s).slice(0, 120))).digest('hex').slice(0, 16);
  const { run, journal, telecharges } = await lancer(2, { noms: [], ecartes: [], presentations: [h(PROFILS_DEFAUT[2].pres)] });
  assert.strictEqual(run.sautesPres, 1);
  assert.strictEqual(run.nouveaux, 1);
  assert.deepStrictEqual(telecharges, ['Camille EXEMPLE']);
  assert.strictEqual(journal.find(r => r.dejaPres).nom, 'Dominique FICTIF');
});

test('v11.6 : un texte de presentation court ne fait jamais sauter un profil', async () => {
  const cle = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const h = s => require('crypto').createHash('sha256').update(cle(s)).digest('hex').slice(0, 16);
  const { run } = await lancer(2, { noms: [], ecartes: [], presentations: [h(PROFILS_DEFAUT[0].pres)] });
  assert.strictEqual(run.sautesPres, 0);
  assert.strictEqual(run.nouveaux, 2);
});

// v11.10 : pre-filtre dans la page, avant tout CV.
const REF = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'filtres.json'), 'utf8'));
const dev = l => (l || []).flatMap(m => m.startsWith('@') ? REF.listes[m.slice(1)] : [m]);
const filtreDe = nom => {
  const f = REF.filtres[nom];
  return {
    inclure: f.inclure, exclure: [...(f.exclure || []), ...(f.exclureNaturopathes ? REF.naturopathes : [])],
    regles: (f.regles || []).map(n => ({ nom: n, ...REF.regles[n], sauf: dev(REF.regles[n].sauf) })), exiger: dev(f.exiger),
  };
};
const SOIN = [
  { nom: 'Alice INFIRMIERE', titre: 'Infirmière diplômée', cv: true, pres: 'Infirmière en reconversion, je veux devenir naturopathe certifiée.' },
  { nom: 'Bruno VENDEUR', titre: 'Vendeur', cv: true, pres: 'Vendeur en magasin, reconversion envisagée.' },
  { nom: 'Chloe NATURO', titre: 'Infirmière', cv: true, pres: 'Ancienne infirmière, naturopathe certifiée depuis 2021.' },
  { nom: 'Denise FORMEE', titre: 'Infirmière', cv: true, pres: 'Infirmière, actuellement en formation de naturopathie.' },
  { nom: 'Emma PHARMA', titre: 'Préparatrice en pharmacie', cv: true, pres: 'Préparatrice en pharmacie, cherche un nouveau projet.' },
];

test('v11.10 : le filtre infirmiere saute hors-metier et naturopathes, garde « devenir naturopathe »', async () => {
  const { run, journal, telecharges } = await lancer(5, null, filtreDe('infirmiere'), SOIN);
  assert.deepStrictEqual(telecharges, ['Alice INFIRMIERE']);
  assert.strictEqual(run.filtresHorsMetier, 2);
  assert.strictEqual(run.filtresExclus, 2);
  assert.strictEqual(run.nouveaux, 1);
  assert.deepStrictEqual(journal.filter(r => r.filtre === 'exclu').map(r => r.nom), ['Chloe NATURO', 'Denise FORMEE']);
  assert.ok(journal.filter(r => r.filtre).every(r => r.deja), 'un profil filtre ne compte pas dans la cible');
});

test('v11.10 : le filtre preparatrice garde la preparatrice seule', async () => {
  const { telecharges } = await lancer(5, null, filtreDe('preparatrice'), SOIN);
  assert.deepStrictEqual(telecharges, ['Emma PHARMA']);
});

test('v11.10 : le filtre ecole n exclut que les naturopathes', async () => {
  const { telecharges } = await lancer(5, null, filtreDe('ecole'), SOIN);
  assert.deepStrictEqual(telecharges, ['Alice INFIRMIERE', 'Bruno VENDEUR', 'Emma PHARMA']);
});

test('v11.10 : sans filtre, aucun profil n est filtre', async () => {
  const { run } = await lancer(5, null, null, SOIN);
  assert.strictEqual(run.filtresExclus + run.filtresHorsMetier, 0);
  assert.strictEqual(run.nouveaux, 5);
});

test('v11.11 : les filtres metier sautent les aspirants au metier', async () => {
  const P = [
    { nom: 'Fanny ASPIRANTE', titre: 'Aspirante aide-soignante', cv: true, pres: 'Formation aide soignante a partir de janvier.' },
    { nom: 'Gaelle FUTURE', titre: 'Aide-soignant', cv: true, pres: "Auxiliaire de vie en reconversion vers le métier d'aide-soignante." },
    { nom: 'Helene ANCIENNE', titre: 'Aide-soignante', cv: true, pres: 'Aide-soignante depuis 12 ans, je veux changer de voie et me former au bien-être.' },
    { nom: 'Ines DEUST', titre: 'Préparatrice en pharmacie', cv: true, pres: 'Je cherche une alternance pour préparer le DEUST préparateur en pharmacie.' },
  ];
  const as = await lancer(5, null, filtreDe('aide-soignante'), P);
  assert.deepStrictEqual(as.telecharges, ['Helene ANCIENNE']);
  assert.strictEqual(as.run.filtresExclus, 2);
  const pp = await lancer(5, null, filtreDe('preparatrice'), P);
  assert.deepStrictEqual(pp.telecharges, []);
});

// v11.22 : regles sur le titre, depart du metier exige.
test('v11.22 : le filtre ecole saute ingenieurs, administratif et naturopathes en titre, garde la cible', async () => {
  const P = [
    { nom: 'Ali THERMIQUE', titre: 'Ingénieur efficacité énergétique', cv: true, pres: 'Audit énergétique de bâtiments tertiaires.' },
    { nom: 'Bea SECRETAIRE', titre: 'Secrétaire de direction', cv: true, pres: 'Gestion des agendas et des déplacements.' },
    { nom: 'Cleo SOIN', titre: 'Énergéticienne', cv: true, pres: 'Soins énergétiques et magnétisme en cabinet.' },
    { nom: 'Dora BUREAU', titre: 'Assistante administrative', cv: true, pres: 'En reconversion vers le bien-être après 20 ans de bureau.' },
    { nom: 'Elsa NATURO', titre: 'Naturopathe, conseillère en magasin', cv: true, pres: 'Je cherche un poste de vendeuse conseil.' },
    { nom: 'Fred FUTUR', titre: 'Vendeur, projet de devenir naturopathe', cv: true, pres: 'Vendeur en magasin de sport.' },
  ];
  const { run, journal, telecharges } = await lancer(10, null, filtreDe('ecole'), P);
  assert.deepStrictEqual(telecharges, ['Cleo SOIN', 'Dora BUREAU', 'Fred FUTUR']);
  assert.strictEqual(run.filtresHorsCible + run.filtresExclus, 3);
  assert.ok(journal.filter(r => r.filtre).every(r => r.regle && r.titre), 'la regle et le titre sont au journal');
});

test('v11.22 : une requete metier exige que le depart soit dit, presentation vide gardee', async () => {
  const P = [
    { nom: 'Gina RESTE', titre: 'Infirmière', cv: true, pres: 'Infirmière diplômée, je recherche un poste en EHPAD.' },
    { nom: 'Hana PART', titre: 'Infirmière', cv: true, pres: 'Infirmière, je souhaite me réorienter vers la prévention.' },
  ];
  const { run, telecharges } = await lancer(10, null, filtreDe('infirmiere'), P);
  assert.deepStrictEqual(telecharges, ['Hana PART']);
  assert.strictEqual(run.filtresHorsMetier, 1);
});

test('v11.22 : filtre metier, projet hors cible et entree dans le metier sautes, bien-etre et animal gardes', async () => {
  const P = [
    { nom: 'Ida BANQUE', titre: 'Infirmière en reconversion', cv: true, pres: 'Je souhaite me reconvertir vers le secteur bancaire.' },
    { nom: 'Jade SECRETARIAT', titre: 'Infirmière en reconversion', cv: true, pres: 'Projet de reconversion dans le secrétariat médical.' },
    { nom: 'Kim ENTRE', titre: 'Commerciale en reconversion infirmière', cv: true, pres: 'Après la vente, je me tourne vers le soin.' },
    { nom: 'Lou REVIENT', titre: 'Infirmière', cv: true, pres: 'Après une reconversion dans la création, je souhaite retrouver un poste d infirmière.' },
    { nom: 'Mia BIENETRE', titre: 'Infirmière en reconversion', cv: true, pres: 'Dix ans de soins, un passage dans la vente, je me forme au massage.' },
    { nom: 'Nour ANIMAL', titre: 'Infirmière en reconversion', cv: true, pres: 'Je m oriente vers les métiers du soin animalier.' },
    { nom: 'Ona LIBRE', titre: 'Infirmière en reconversion', cv: true, pres: 'Je souhaite changer de voie, je reste ouverte aux propositions.' },
  ];
  const { telecharges } = await lancer(10, null, filtreDe('infirmiere'), P);
  assert.deepStrictEqual(telecharges, ['Mia BIENETRE', 'Nour ANIMAL', 'Ona LIBRE']);
});
