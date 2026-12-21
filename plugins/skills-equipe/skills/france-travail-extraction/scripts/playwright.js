#!/usr/bin/env node
// Prepare la route Playwright d'un lot (v10.0, 2026-10-04 ; purge de l'historique v10.6).
//
// Usage : node playwright.js preparer <connus.json> <cible> [--filtre <nom|fichier.json>]
//                                     [--inclure <regex>]... [--exclure <regex>]...
//         (pre-filtre v11.10 : profils sautes dans la page avant tout CV, voir filtres.json)
//         node playwright.js recherche "<nom de la recherche enregistree>"
//         node playwright.js nouvelle "<mot-cle>" "<nom a enregistrer>"   (v11.22, ft-nouvelle.js)
//
// recherche : ecrit ft-recherche.js, qui lance la recherche enregistree de ce nom (Phase 2).
//
// Ecrit quatre fichiers dans <dossier de la session>/.playwright-mcp/, le seul dossier (avec
// celui de la session) que `browser_run_code_unsafe` accepte en `filename`. On les lance par
// leur chemin : `require` n'existe pas dans ce bac a sable, et recopier 17 Ko de script dans
// chaque appel coute des jetons pour rien.
//
//   ft-connexion.js  : branche l'ecouteur de telechargements, ouvre les recherches
//                      sauvegardees et attend que Julien se connecte (4 min au plus) ;
//   ft-extraction.js : ouvre le premier profil, injecte noms connus et extraction-profils.js,
//                      premier tour ;
//   ft-suite.js      : tour suivant, sur les nouveaux profils qui manquent encore ;
//   ft-fin.js        : exporte le journal final (ft-journal.json ; chaque tour l'exporte deja).
//
// Les CV arrivent dans le dossier de telechargements du lot (ci-dessous), nommes comme
// Chrome le faisait : Document.pdf, Document (1).pdf… dans l'ordre reel de telechargement.
// emails-depuis-cv.sh tire le rang de ce numero ; assembler.js rattache par cet ordre.
// Le serveur MCP en garde aussi une copie dans .playwright-mcp/ : nettoyer-cv.sh la vide.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const die = m => { console.error('ERREUR : ' + m); process.exit(1); };
const [cmd, connusF, cibleS] = process.argv.slice(2);

if (cmd === 'recherche') {
  if (!connusF) die('usage : node playwright.js recherche "<nom de la recherche enregistree>"');
  const motif = connusF.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const dossier = path.join(process.cwd(), '.playwright-mcp');
  fs.mkdirSync(dossier, { recursive: true });
  const f = path.join(dossier, 'ft-recherche.js');
  // v11.12.1 : une fenetre de profil restee ouverte (ou vide) bloque le clic sur la recherche.
  fs.writeFileSync(f, `async (page) => {
  await page.keyboard.press('Escape').catch(() => {});
  await page.evaluate(() => {
    for (const m of document.querySelectorAll('.modal.in, .modal.show')) {
      const b = m.querySelector('[data-dismiss="modal"], [data-bs-dismiss="modal"]');
      if (b) b.click();
    }
  }).catch(() => {});
  await page.locator('.modal.in, .modal.show').first().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
  const nom = new RegExp(${JSON.stringify(motif)}, 'i');
  // v11.22 : la page peut etre restee sur une liste de resultats, ou la liste n'etre pas encore
  // affichee (21/12/2026 : recherche existante declaree « introuvable », recreee en double).
  if (!page.url().includes('recherchessauvegardees')) await page.goto('https://pro.francetravail.fr/recherche-profil/recherchessauvegardees');
  await page.getByText(/Lancer la recherche/i).first().waitFor({ timeout: 25000 }).catch(() => {});
  if (!(await page.getByText(/Lancer la recherche/i).count())) return 'ERREUR : liste des recherches enregistrees non chargee (session expiree ?)';
  const ligne = page.locator('tr, li').filter({ hasText: nom }).filter({ has: page.getByText(/Lancer la recherche/i) }).last();
  if (!(await ligne.count())) return 'ERREUR : recherche enregistree introuvable : ' + nom;
  await ligne.getByText(/Lancer la recherche/i).first().click();
  const entete = page.getByText(/résultats? pour/i).first();
  await entete.waitFor({ timeout: 30000 });
  return (await entete.innerText()).slice(0, 150);
}
`);
  console.log('fichier Playwright : ' + f.split(path.sep).join('/'));
  process.exit(0);
}
if (cmd === 'nouvelle') {
  // v11.22 : creation d'une recherche. On part d'une recherche enregistree qui porte deja les deux
  // filtres, on change son mot-cle, on lance, on enregistre sans abonnement. L'en-tete « N resultats
  // pour : X » fait foi : s'il ne porte pas le mot-cle demande, rien n'est enregistre. Procedure de la
  // v11.19 (21 fois sur 21 a la main), aucun antislash dans le fichier ecrit.
  if (!connusF || !cibleS) die('usage : node playwright.js nouvelle "<mot-cle>" "<nom a enregistrer>"');
  if (connusF.trim().length < 3 || /[<>]/.test(cibleS)) die('mot-cle trop court, ou nom contenant < ou >');
  const base = process.argv[5] || 'Reconversion bien-etre dispo immediate maj 3 mois';
  const dossier = path.join(process.cwd(), '.playwright-mcp');
  fs.mkdirSync(dossier, { recursive: true });
  const f = path.join(dossier, 'ft-nouvelle.js');
  fs.writeFileSync(f, `async (page) => {
  const requete = ${JSON.stringify(connusF.trim())}, nom = ${JSON.stringify(cibleS.trim())}, base = ${JSON.stringify(base)};
  const plat = s => s.normalize('NFD').split('').filter(c => c.charCodeAt(0) < 768 || c.charCodeAt(0) > 879).join('').toLowerCase();
  const chercherCadre = async (sel, ms) => {
    const fin = Date.now() + ms;
    while (Date.now() < fin) {
      for (const c of page.frames()) if (await c.locator(sel).count().catch(() => 0)) return c;
      await page.waitForTimeout(300);
    }
    return null;
  };
  await page.goto('https://pro.francetravail.fr/recherche-profil/recherchessauvegardees');
  const ligne = page.locator('tr, li').filter({ hasText: base }).filter({ has: page.getByText('Lancer la recherche') }).last();
  await ligne.waitFor({ timeout: 20000 });
  await ligne.getByText('Lancer la recherche').first().click();
  await page.getByText('pour :').first().waitFor({ timeout: 30000 });
  const c = await chercherCadre('#lancerRechercheCv', 15000);
  if (!c) return 'ERREUR : formulaire de recherche absent';
  const tagsMots = async () => {
    const l = [];
    const t = c.locator('li.tag:has(span.delete)');
    for (let i = 0; i < await t.count(); i++) l.push((await t.nth(i).innerText()).trim());
    return l;
  };
  const motBase = plat(base.split(' dispo')[0]);
  let tags = await tagsMots();
  // Les mots-cles arrivent apres le formulaire (vu le 21/12/2026 : liste vide lue trop tot).
  for (let k = 0; k < 20 && !tags.some(x => plat(x).includes(motBase)); k++) { await page.waitForTimeout(500); tags = await tagsMots(); }
  let retires = 0;
  for (let i = tags.length - 1; i >= 0; i--) {
    if (plat(tags[i]).includes(motBase)) { await c.locator('li.tag:has(span.delete)').nth(i).locator('span.delete').click(); retires++; await page.waitForTimeout(400); }
  }
  if (!retires) return 'ERREUR : mot-cle de base non trouve parmi les tags : ' + JSON.stringify(tags);
  const champ = c.locator('#token-input-champsMultitagQuoi');
  await champ.fill(requete.slice(0, -1));
  await champ.press(requete.slice(-1));
  const ajout = c.locator('li').filter({ hasText: 'Ajouter :' }).first();
  await ajout.waitFor({ timeout: 10000 });
  await ajout.click();
  await page.waitForTimeout(500);
  const apres = await tagsMots();
  await c.locator('#lancerRechercheCv').evaluate(b => b.click());
  let entete = '';
  for (let k = 0; k < 60; k++) {
    await page.waitForTimeout(500);
    entete = (await page.getByText('pour :').first().innerText().catch(() => '')).split(String.fromCharCode(10)).join(' ').trim();
    if (plat(entete).includes(plat(requete))) break;
  }
  if (!plat(entete).includes(plat(requete))) return 'ERREUR : en-tete inattendu « ' + entete.slice(0, 120) + ' », tags ' + JSON.stringify(apres);
  if (plat(entete).includes(motBase) && !plat(requete).includes(motBase)) return 'ERREUR : l ancien mot-cle est encore dans la recherche : ' + entete.slice(0, 120);
  // Les deux filtres de la recherche de base doivent etre encore la.
  const filtres = (await c.getByRole('button', { name: 'Supprimer le filtre' }).evaluateAll(l => l.map(b => (b.getAttribute('aria-label') || b.title || b.textContent || '').trim()))).join(' ; ').split(String.fromCharCode(10)).join(' ').split(' ').filter(Boolean).join(' ');
  if (!plat(filtres).includes('disponibilite immediate') || !plat(filtres).includes('moins de 3 mois')) return 'ERREUR : filtres perdus, rien d enregistre : ' + filtres.slice(0, 200);
  const e = await chercherCadre('#boutonEnregistrerRecherche', 5000);
  if (!e) return 'ERREUR : bouton d enregistrement absent, recherche lancee : ' + entete.slice(0, 120);
  await e.locator('#boutonEnregistrerRecherche').evaluate(b => b.click());
  const p = await chercherCadre('#search-name', 10000);
  if (!p) return 'ERREUR : fenetre d enregistrement absente, recherche lancee : ' + entete.slice(0, 120);
  await p.locator('#search-name').fill(nom);
  const abo = p.locator('#checkbox-pop-1');
  if (await abo.isChecked().catch(() => false)) await abo.uncheck({ force: true });
  await p.locator('#submitButtonPopinEnregistrer').click();
  await page.waitForTimeout(2000);
  await page.keyboard.press('Escape').catch(() => {});
  for (const fr of page.frames()) await fr.evaluate(() => {
    for (const m of document.querySelectorAll('.modal.in, .modal.show')) {
      const b = m.querySelector('[data-dismiss="modal"], [data-bs-dismiss="modal"]');
      if (b) b.click();
    }
  }).catch(() => {});
  return entete.slice(0, 150) + ' (recherche enregistree : ' + nom + ')';
}
`);
  console.log('fichier Playwright : ' + f.split(path.sep).join('/'));
  process.exit(0);
}
if (cmd !== 'preparer' || !connusF || !cibleS) die('usage : node playwright.js preparer <connus.json> <cible> [--filtre <nom|fichier.json>] [--inclure <regex>]... [--exclure <regex>]... | recherche "<nom>" | nouvelle "<mot-cle>" "<nom>"');
const cible = parseInt(cibleS, 10);
if (!(cible > 0)) die('cible invalide : ' + cibleS);
let connus;
try { connus = JSON.parse(fs.readFileSync(connusF, 'utf8')); } catch (e) { die('connus.json illisible : ' + e.message); }
// v11.22 : profils vus sans CV depuis moins de 30 jours (empreintes seules, ecrites par passe.sh).
if (!Array.isArray(connus)) {
  try {
    const vus = JSON.parse(fs.readFileSync(path.join(require('./secrets-env').DOSSIER, 'sans-cv.json'), 'utf8'));
    connus.sansCV = Object.keys(vus).filter(h => Date.now() - Date.parse(vus[h]) < 30 * 864e5);
  } catch { connus.sansCV = []; }
}

// Pre-filtre (v11.10) : nom d'un filtre de filtres.json, ou fichier { inclure, exclure }, et/ou
// motifs ajoutes un par un. Chaque motif est compile ici : une regex fausse arrete avant la page.
const filtre = { inclure: [], exclure: [], regles: [], exiger: [] };
let nomFiltre = '';
{
  const extra = process.argv.slice(5);
  for (let i = 0; i < extra.length; i++) {
    const k = extra[i], v = extra[++i];
    if (v === undefined) die('valeur manquante apres ' + k);
    if (k === '--filtre') {
      const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'filtres.json'), 'utf8'));
      let f = ref.filtres[v];
      if (!f) { try { f = JSON.parse(fs.readFileSync(v, 'utf8')); } catch { die('filtre inconnu : ' + v + ' (connus : ' + Object.keys(ref.filtres).join(', ') + ', ou un fichier JSON)'); } }
      filtre.inclure.push(...(f.inclure || []));
      filtre.exclure.push(...(f.exclure || []), ...(f.exclureNaturopathes ? ref.naturopathes : []));
      // v11.22 : regles sur titre et presentation, et groupes de motifs partages entre filtres.
      for (const g of f.regles || []) {
        const regle = typeof g === 'string' ? ref.regles[g] : g;
        if (!regle) die('regle inconnue dans filtres.json : ' + g);
        filtre.regles.push({ nom: typeof g === 'string' ? g : g.nom, ...regle, sauf: (regle.sauf || []).flatMap(s => s.startsWith('@') ? (ref.listes[s.slice(1)] || die('liste inconnue : ' + s)) : [s]) });
      }
      filtre.exiger.push(...(f.exiger || []).flatMap(s => s.startsWith('@') ? (ref.listes[s.slice(1)] || die('liste inconnue : ' + s)) : [s]));
      nomFiltre = v;
    } else if (k === '--inclure') filtre.inclure.push(v);
    else if (k === '--exclure') filtre.exclure.push(v);
    else die('option inconnue : ' + k);
  }
  for (const m of [...filtre.inclure, ...filtre.exclure, ...filtre.exiger, ...filtre.regles.flatMap(g => [...g.motifs, ...g.sauf])]) { try { new RegExp(m); } catch (e) { die('regex invalide « ' + m + ' » : ' + e.message); } }
}

// Meme racine que secrets.env et ecartes.json.
const racine = require('./secrets-env').DOSSIER;
const dl = path.join(racine, 'telechargements');
const restes = fs.existsSync(dl) ? fs.readdirSync(dl).filter(n => /^(Document.*\.pdf|ft-journal.*\.json)$/i.test(n)) : [];
if (restes.length) die(restes.length + ' fichier(s) d un lot precedent dans ' + dl + ' : lancer nettoyer-cv.sh avant un nouveau lot');
fs.mkdirSync(dl, { recursive: true });

// Purge de l'historique des telechargements du profil Playwright (v10.6). Chrome 154 plantait a
// chaque telechargement une fois cet historique rempli (04/10 et 08/10/2026, annexes.md, Replis).
// Il ne sert a rien ici. Navigateur ouvert (base verrouillee) : purge reportee, sans bloquer le lot.
// SQLite rejoue un History-journal laisse par un plantage a l'ouverture, avant la purge : c'est
// ce journal qui avait annule la premiere purge a la main le 08/10.
const PROFIL = process.env.FT_PROFIL_PLAYWRIGHT || path.join(os.homedir(), '.chromium-claude');
const HISTORY = path.join(PROFIL, 'Default', 'History');
if (fs.existsSync(HISTORY)) {
  try {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(HISTORY);
    db.exec('PRAGMA busy_timeout = 0');
    const n = db.prepare('SELECT COUNT(*) AS n FROM downloads').get().n;
    if (n) {
      db.exec('BEGIN; DELETE FROM downloads; DELETE FROM downloads_url_chains; DELETE FROM downloads_slices; COMMIT; VACUUM;');
      const reste = db.prepare('SELECT COUNT(*) AS n FROM downloads').get().n;
      console.log('historique des telechargements du profil Playwright : ' + n + ' ligne(s) purgee(s), reste ' + reste);
    }
    db.close();
  } catch (e) {
    console.log('historique des telechargements non purge (' + e.message.split('\n')[0] + ') : navigateur Playwright ouvert ? Le lot continue');
  }
}
const DIR =JSON.stringify(dl.split(path.sep).join('/') + '/');

const sortie = path.join(process.cwd(), '.playwright-mcp');
fs.mkdirSync(sortie, { recursive: true });

// Le dernier appel du script est remplace : il rend le resultat au lieu de le jeter.
let script = fs.readFileSync(path.join(__dirname, 'extraction-profils.js'), 'utf8');
const fin = /await window\.__run\(8\)\s*$/;
if (!fin.test(script)) die('extraction-profils.js ne finit plus par « await window.__run(8) » : adapter playwright.js');
// Lignes de commentaire retirees (v11.5) : le serveur MCP renvoie le code execute dans chaque
// reponse, et les commentaires en faisaient plus de la moitie (mesure le 26/11/2026).
script = script.split(/\r?\n/).filter(l => !/^\s*\/\//.test(l)).join('\n');
// v11.22 : injection seule (__run(0) lit la signature de la recherche) ; le premier profil a ouvrir est choisi ensuite.
script = '(async () => {\n' + script.replace(fin, 'return await window.__run(0);') + '\n})()';

// Partage : attend les CV en cours d'enregistrement, exporte le journal (ft-journal.json, ecrase a
// chaque tour : il est cumulatif), puis resume. Exporter a chaque tour garde les profils deja lus
// si la session tombe : la page repart alors sur la connexion et window.__log est perdu.
const BILAN = `
  const exporter = async () => {
    const attendu = page.waitForEvent('download', { timeout: 15000 });
    const msg = await page.evaluate(() => window.__exporter());
    await attendu;
    await Promise.all(ctx.__ftEnCours);
    return msg;
  };
  const bilan = async (ctx, r) => {
    await Promise.all(ctx.__ftEnCours);
    let run = r; try { run = JSON.parse(r); } catch {}
    const journal = await exporter().catch(e => 'EXPORT EN ECHEC : ' + e.message);
    return { run, cv_enregistres: ctx.__ftN, erreurs: ctx.__ftErreurs, journal };
  };`;
// v11.12.1 : fenetre de profil restee vide apres « Suivant » (« panneau absent », puis page bloquee par
// la modale vide). On ferme la modale et on rouvre d'un vrai clic le prochain profil a lire (pag n =
// n-ieme titre de la liste). Rien n'est fait hors de la page de resultats (session expiree).
// v11.22 : le meme geste sert a sauter les profils deja juges depuis la liste (`__juger`), par groupes
// de 10 (« Afficher les 10 profils suivants »), au lieu de les rouvrir un par un.
const FERMER_MODALE = `
  const fermerModale = async () => {
    await page.keyboard.press('Escape').catch(() => {});
    await page.evaluate(() => {
      for (const m of document.querySelectorAll('.modal.in, .modal.show')) {
        const b = m.querySelector('[data-dismiss="modal"], [data-bs-dismiss="modal"]');
        if (b) b.click();
      }
    }).catch(() => {});
    await page.locator('.modal.in, .modal.show').first().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
  };`;
const ROUVRIR = FERMER_MODALE + `
  /*rouvrir*/
  const BUDGET_TOUR = 30000;
  const depart = Date.now();
  const arretDe = r => { try { return (typeof r === 'string' ? JSON.parse(r) : r).arret || ''; } catch { return ''; } };
  const panneau = page.locator('div.modal-body', { hasText: /Profil mis à jour le/ }).first();
  const surListe = () => page.url().includes('/recherche-profil/rechercheprofil');
  // Ouvre le prochain profil a lire. Rend '' (ouvert), 'budget', 'fin de liste' ou le motif de l'echec.
  const sauter = async () => {
    try {
      if (!surListe()) return 'page de resultats quittee (session expiree ?)';
      await fermerModale();
      const titres = page.locator('button.lienclic-profil.text-entreprise');
      // Avance la liste jusqu'a 12 profils a ouvrir (ou la fin), puis ouvre le premier.
      let j = await page.evaluate(() => window.__juger()), bout = false, bloque = false;
      while (j.aOuvrir < 12 && !bout && !bloque && Date.now() - depart < BUDGET_TOUR) {
        const plus = page.getByRole('button', { name: /profils suivants/i }).first();
        if (!(await plus.isVisible().catch(() => false))) { bout = true; break; }
        await plus.click({ timeout: 5000 }).catch(() => plus.evaluate(b => b.click()));
        for (let n = 0; n < 50 && (await titres.count()) <= j.titres; n++) await page.waitForTimeout(200);
        // Bouton encore la mais rien de plus : le site n'a pas repondu, ce n'est pas la fin (20 profils sur 9 968, 21/12/2026).
        if ((await titres.count()) <= j.titres) { if (await plus.isVisible().catch(() => false)) bloque = true; else bout = true; }
        j = await page.evaluate(() => window.__juger());
      }
      if (!j.suivant) return bout ? 'fin de liste' : bloque ? 'liste bloquee' : 'budget';
      await titres.nth(j.suivant - 1).click({ timeout: 10000 });
      await panneau.waitFor({ timeout: 20000 });
      // Le rang s'affiche apres le panneau : lu trop tot il valait 0, et le profil sortait en double (21/12/2026).
      for (let n = 0; n < 40; n++) {
        if ((await page.evaluate(() => window.__rang())) === j.suivant) return '';
        await page.waitForTimeout(200);
      }
      return 'profil ' + j.suivant + ' demande, rang affiche ' + (await page.evaluate(() => window.__rang()));
    } catch (e) { return 'reouverture en echec : ' + e.message.split('\\n')[0]; }
  };
  /*fin rouvrir*/
  // Un tour : parcours dans la page, sauts par la liste, une reprise si la fenetre reste vide.
  const tour = async cible => {
    const manque = () => page.evaluate(c => c - window.__log.filter(r => !r.deja).length, cible);
    let sauts = 0, reprises = 0, r = JSON.stringify({ arret: 'budget' });
    if (!(await panneau.isVisible().catch(() => false))) {
      const x = await sauter();
      if (x) return { r: await etat(x), sauts, reprises };
    }
    for (;;) {
      const reste = await manque();
      if (reste <= 0) return { r: await etat('batch atteint'), sauts, reprises };
      r = await page.evaluate(([n, b]) => window.__run(n, b), [reste, Math.max(4000, BUDGET_TOUR - (Date.now() - depart))]);
      const a = arretDe(r), vide = a.startsWith('panneau absent');
      if (a !== 'saut' && !(vide && !reprises)) return { r, sauts, reprises };
      if (vide) reprises++; else sauts++;
      if (Date.now() - depart > BUDGET_TOUR) return { r: await etat('budget'), sauts, reprises };
      const x = await sauter();
      if (x) return { r: await etat(x), sauts, reprises };
    }
  };
  const etat = arret => page.evaluate(a => ({
    total: window.__log.length, nouveauxTotal: window.__log.filter(r => !r.deja).length,
    liste: window.__log.filter(r => r.liste).length, sansCV: window.__log.filter(r => r.sansCV).length,
    filtres: window.__log.filter(r => r.filtre).length, arret: a }), arret);`;
const GARDE = `
  const ctx = page.context();
  if (!ctx.__ftHook) return 'ERREUR : ecouteur de telechargements absent (navigateur relance ?) : relancer ft-connexion.js';`;

const fichiers = {
  'ft-connexion.js': `async (page) => {
  const ctx = page.context();
  ctx.__ftDir = ${DIR};
  if (!ctx.__ftHook) {
    ctx.__ftHook = true;
    const brancher = p => p.on('download', d => {
      const nom = d.suggestedFilename();
      let cible;
      if (/^ft-journal/i.test(nom)) cible = ctx.__ftDir + 'ft-journal.json';
      else {
        const k = ctx.__ftN++;
        const ext = (nom.match(/\\.[A-Za-z0-9]+$/) || ['.pdf'])[0];
        cible = ctx.__ftDir + (k ? 'Document (' + k + ')' : 'Document') + ext;
      }
      ctx.__ftEnCours.push(d.saveAs(cible).catch(e => { ctx.__ftErreurs.push(nom + ' : ' + e.message); }));
    });
    ctx.pages().forEach(brancher);
    ctx.on('page', brancher);
  }
  ctx.__ftN = 0; ctx.__ftEnCours = []; ctx.__ftErreurs = [];
  await page.goto('https://pro.francetravail.fr/recherche-profil/recherchessauvegardees');
  // entreprise.francetravail.fr renvoie vers pro (308, mesure le 12/10/2026) ; /auth/ = callback OAuth, pas encore connecte.
  const connecte = () => /^https:\\/\\/(pro|entreprise)\\.francetravail\\.fr\\/recherche-profil(?!\\/auth\\/)/.test(page.url());
  let attente = 0, clic = 'inutile';
  if (!connecte()) {
    // Fenetre rendue visible pour que Julien tape son mot de passe ; jamais de focus force.
    try {
      const cdp = await ctx.newCDPSession(page);
      const { windowId } = await cdp.send('Browser.getWindowForTarget');
      await cdp.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } });
    } catch {}
    const t0 = Date.now();
    // Mot de passe prerempli par le navigateur : un seul clic sur « Se connecter » (Julien,
    // 05/12/2026). Rien n'est tape ; champ vide, code ou autre ecran : Julien reprend la main.
    try {
      const bouton = page.getByRole('button', { name: /^\\s*se connecter\\s*$/i }).first();
      await bouton.waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(1500);
      const rempli = await page.locator('input[type="password"]:-webkit-autofill').count();
      if (rempli) { await bouton.click(); clic = 'fait'; } else clic = 'mot de passe non prerempli';
    } catch { if (!connecte()) clic = 'bouton absent'; }
    // v11.21.1 : apres le clic, France Travail affiche parfois « Fatigue des codes et des mots de
    // passe ? » (connexion sans mot de passe). Sans geste, la page y reste et la connexion echoue
    // (mesure le 20/12/2026 : 241 s d'attente). Un seul clic sur « Peut-etre plus tard » ; jamais
    // « Activer » ni « Ne plus me proposer » : ce choix de compte revient a Julien.
    let plusTard = false;
    while (!connecte() && Date.now() - t0 < 240000) {
      if (!plusTard) {
        try {
          const b = page.getByRole('button', { name: /peut-.tre plus tard/i }).first();
          if (await b.isVisible()) { await b.click(); plusTard = true; }
        } catch {}
      }
      await page.waitForTimeout(1000);
    }
    attente = Math.round((Date.now() - t0) / 1000);
    if (!connecte()) return { connecte: false, clic, attente_s: attente, page: await page.title() };
    await page.goto('https://pro.francetravail.fr/recherche-profil/recherchessauvegardees');
  }
  await page.waitForLoadState('networkidle').catch(() => {});
  const recherches = await page.locator('a').filter({ hasText: /maj \\d+ mois|dispo immediate/i }).allInnerTexts().catch(() => []);
  return { connecte: true, clic, attente_s: attente, telechargements: ctx.__ftDir, recherches };
}
`,
  'ft-extraction.js': `async (page) => {${GARDE}${BILAN}${ROUVRIR}
  if (!(await page.locator('button.lienclic-profil.text-entreprise').count())) return 'ERREUR : aucune liste de resultats a l ecran : lancer la recherche (Phase 2)';
  await page.evaluate(([c, f]) => { window.__connusBruts = c; window.__filtre = f; }, [${JSON.stringify(connus)}, ${JSON.stringify(filtre)}]);
  await page.evaluate(${JSON.stringify(script)});
  const { r, sauts, reprises } = await tour(${cible});
  const res = await bilan(ctx, r);
  res.sauts = sauts; if (reprises) res.reprises = reprises;
  res.connus = await page.evaluate(() => ({ noms: window.__connus.size, ecartes: window.__ecartes.size, sansCV: window.__sansCV.size }));
  return res;
}
`,
  'ft-suite.js': `async (page) => {${GARDE}${BILAN}${ROUVRIR}
  if (!(await page.evaluate(() => typeof window.__run === 'function'))) return 'ERREUR : script de parcours absent de la page (session expiree ?) : relancer ft-connexion.js puis la recherche';
  const { r, sauts, reprises } = await tour(${cible});
  const res = await bilan(ctx, r);
  res.sauts = sauts; if (reprises) res.reprises = reprises;
  return res;
}
`,
  'ft-fin.js': `async (page) => {${GARDE}${BILAN}
  return { export: await exporter(), cv_enregistres: ctx.__ftN, erreurs: ctx.__ftErreurs };
}
`,
};
for (const [n, c] of Object.entries(fichiers)) fs.writeFileSync(path.join(sortie, n), c);
console.log('telechargements du lot : ' + dl);
console.log('pre-filtre : ' + (filtre.inclure.length || filtre.exclure.length || filtre.regles.length
  ? (nomFiltre || 'motifs') + ', ' + filtre.inclure.length + ' motif(s) a inclure, ' + filtre.exclure.length + ' a exclure, ' +
    filtre.regles.length + ' regle(s), ' + (filtre.exiger.length ? 'depart du metier exige' : 'rien d exige')
  : 'aucun'));
console.log('fichiers Playwright : ' + Object.keys(fichiers).map(n => path.join(sortie, n).split(path.sep).join('/')).join(' '));
