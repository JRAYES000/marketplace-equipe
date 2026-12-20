#!/usr/bin/env node
// Prepare la route Playwright d'un lot (v10.0, 2026-10-04 ; purge de l'historique v10.6).
//
// Usage : node playwright.js preparer <connus.json> <cible> [--filtre <nom|fichier.json>]
//                                     [--inclure <regex>]... [--exclure <regex>]...
//         (pre-filtre v11.10 : profils sautes dans la page avant tout CV, voir filtres.json)
//         node playwright.js recherche "<nom de la recherche enregistree>"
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
if (cmd !== 'preparer' || !connusF || !cibleS) die('usage : node playwright.js preparer <connus.json> <cible> [--filtre <nom|fichier.json>] [--inclure <regex>]... [--exclure <regex>]... | recherche "<nom>"');
const cible = parseInt(cibleS, 10);
if (!(cible > 0)) die('cible invalide : ' + cibleS);
let connus;
try { connus = JSON.parse(fs.readFileSync(connusF, 'utf8')); } catch (e) { die('connus.json illisible : ' + e.message); }

// Pre-filtre (v11.10) : nom d'un filtre de filtres.json, ou fichier { inclure, exclure }, et/ou
// motifs ajoutes un par un. Chaque motif est compile ici : une regex fausse arrete avant la page.
const filtre = { inclure: [], exclure: [] };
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
      nomFiltre = v;
    } else if (k === '--inclure') filtre.inclure.push(v);
    else if (k === '--exclure') filtre.exclure.push(v);
    else die('option inconnue : ' + k);
  }
  for (const m of [...filtre.inclure, ...filtre.exclure]) { try { new RegExp(m); } catch (e) { die('regex invalide « ' + m + ' » : ' + e.message); } }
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
script = '(async () => {\n' + script.replace(fin, 'return await window.__run(' + cible + ');') + '\n})()';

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
// v11.12.1 : fenetre de profil restee vide apres « Suivant » (lot du 05/12/2026, passe preparatrice :
// « panneau absent » au 2e profil, puis page bloquee par la modale vide). On ferme la modale et on
// rouvre d'un vrai clic le profil qui suit le dernier journalise (pag n = n-ieme titre de la liste,
// etendue par « Afficher les 10 profils suivants »). Rien n'est fait hors de la page de resultats
// (session expiree) ni si un profil est deja affiche. Une seule reouverture par tour.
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
  const panneauAbsent = r => /"arret":"panneau absent/.test(typeof r === 'string' ? r : JSON.stringify(r));
  const rouvrir = async () => {
    try {
      if (!/\\/recherche-profil\\/rechercheprofil/.test(page.url())) return null;
      const panneau = page.locator('div.modal-body', { hasText: /Profil mis à jour le/ }).first();
      if (await panneau.isVisible().catch(() => false)) return null;
      await fermerModale();
      const dernier = await page.evaluate(() => Math.max(0, ...(window.__log || []).map(r => r.pag || 0)));
      const titres = page.locator('button.lienclic-profil.text-entreprise');
      for (let k = 0; k < 60 && (await titres.count()) <= dernier; k++) {
        const plus = page.getByRole('button', { name: /profils suivants/i }).first();
        if (!(await plus.isVisible().catch(() => false))) break;
        await plus.click();
        await page.waitForTimeout(800);
      }
      if ((await titres.count()) <= dernier) return 'fin de liste apres le profil ' + dernier;
      await titres.nth(dernier).click();
      await panneau.waitFor({ timeout: 20000 });
      return 'profil ' + (dernier + 1) + ' rouvert';
    } catch (e) { return 'reouverture en echec : ' + e.message.split('\\n')[0]; }
  };
  /*fin rouvrir*/
  // Relance un tour une fois si le precedent s'est arrete sur une fenetre vide.
  const tourAvecReprise = async (cible, premier) => {
    const manque = () => page.evaluate(c => c - window.__log.filter(r => !r.deja).length, cible);
    const rouvert = [];
    let r = await premier();
    if (panneauAbsent(r)) {
      const x = await rouvrir();
      if (x) rouvert.push(x);
      const reste = await manque();
      if (x && /rouvert$/.test(x) && reste > 0) r = await page.evaluate(n => window.__run(n), reste);
    }
    return { r, rouvert };
  };`;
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
  // Premier profil ouvert d'un vrai clic : un .click() JavaScript ne l'ouvre pas.
  const panneau = page.locator('div.modal-body', { hasText: /Profil mis à jour le/ }).first();
  if (!(await panneau.isVisible().catch(() => false))) {
    await fermerModale();
    const titre = page.locator('button.lienclic-profil.text-entreprise').first();
    if (!(await titre.count())) return 'ERREUR : aucune liste de resultats a l ecran : lancer la recherche (Phase 2)';
    await titre.click();
    await panneau.waitFor({ timeout: 20000 });
  }
  await page.evaluate(([c, f]) => { window.__connusBruts = c; window.__filtre = f; }, [${JSON.stringify(connus)}, ${JSON.stringify(filtre)}]);
  const { r, rouvert } = await tourAvecReprise(${cible}, () => page.evaluate(${JSON.stringify(script)}));
  const res = await bilan(ctx, r);
  if (rouvert.length) res.rouvert = rouvert;
  res.connus = await page.evaluate(() => ({ noms: window.__connus.size, ecartes: window.__ecartes.size }));
  return res;
}
`,
  'ft-suite.js': `async (page) => {${GARDE}${BILAN}${ROUVRIR}
  const reste = ${cible} - await page.evaluate(() => window.__log.filter(r => !r.deja).length);
  if (reste <= 0) return { run: 'cible de ${cible} atteinte', cv_enregistres: ctx.__ftN };
  // Fenetre vide laissee par le tour precedent : on rouvre avant de repartir.
  const avant = await rouvrir();
  const { r, rouvert } = await tourAvecReprise(${cible}, () => page.evaluate(n => window.__run(n), reste));
  const res = await bilan(ctx, r);
  if (avant) rouvert.unshift(avant);
  if (rouvert.length) res.rouvert = rouvert;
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
console.log('pre-filtre : ' + (filtre.inclure.length || filtre.exclure.length
  ? (nomFiltre || 'motifs') + ', ' + filtre.inclure.length + ' motif(s) a inclure, ' + filtre.exclure.length + ' a exclure'
  : 'aucun'));
console.log('fichiers Playwright : ' + Object.keys(fichiers).map(n => path.join(sortie, n).split(path.sep).join('/')).join(' '));
