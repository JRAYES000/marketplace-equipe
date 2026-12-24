#!/usr/bin/env node
// Routine quotidienne de l'Ecole (v11.20, Julien 20/12/2026) : choix des requetes du jour,
// compte des entrees en campagne, bilan. Lance par scripts/routine.ps1 (tache planifiee Windows).
//
//   node routine.js choisir [--cible 100] [--taille 40]   requetes du jour (JSON), ecrit routine-jour.json
//   node routine.js compte [AAAA-MM-JJ]                    fiches du jour dans Notion, dont entrees en campagne
//   node routine.js bilan [AAAA-MM-JJ] [--cible 100]       compte + rendement de chaque passe ; code 2 sous la cible
//   node routine.js garde [AAAA-MM-JJ] [--cible 100]       un seul lot par jour, tous postes confondus (v11.21)
//   node routine.js liberer [AAAA-MM-JJ]                   retire le verrou de ce poste
//   node routine.js suivante [--cible 100] [--taille 40] [--parmi "a;b;c"]   prochaine passe (v11.22)
//   node routine.js pause AAAA-MM-JJ                       ce jour-la, pas de lot (v11.22)
//   node routine.js passe '<json>'                         ajoute une passe faite a routine-passes.json
//
// suivante (v11.22, 21/12/2026) : une seule passe par requete s'arretait a 90 entrees sur 100. La passe
// suivante se choisit maintenant apres chaque passe, sur les entrees en campagne par CV mesurees :
// une requete qui rend bien repasse (la suite de la liste, les profils connus sont sautes), une
// requete tarie sort. « fini: true » = cible atteinte, ou plus rien d'utile a lancer.
//
// Garde (v11.21, Julien 20/12/2026) : la tache planifiee peut etre installee sur plusieurs postes.
// Code 10 : la cible du jour est deja atteinte. Code 11 : un lot tourne sur un autre poste.
// Code 0 : ce poste lance le lot. Le verrou est une fiche de la base Notion, Nom « VERROU ROUTINE »,
// Requete « TEST-routine-<date>-<poste> », sans date ni e-mail : aucun compte ni workflow ne la prend
// pour un lead. Deux postes partis ensemble : la fiche creee la premiere gagne, l'autre retire la
// sienne. Un verrou de plus de 6 h (poste plante) ne bloque plus. « liberer » archive la fiche.
//
// Entree en campagne = fiche du jour avec Email, Objet, Accroche et Relance : c'est ce que le
// workflow n8n 43 range dans une campagne Warmbly (si Emailit retient l'adresse). Compte lu dans
// Notion par « notion.js export », fichier supprime aussitot.
//
// Rotation : requetes « validee » de routine/requetes.json, la mieux rendue d'abord (rendement de
// sa derniere passe, a defaut celui du fichier, a defaut 0,5). Une passe sans nouveau CV ou sans
// fiche suspend la requete 14 jours. Le rendement de chaque passe vient de routine-passes.json,
// ecrit par Claude en fin de lot : [{"requete":"…","cv":40,"fiches":31}].
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const SKILL = path.join(__dirname, '..');
const ETAT = process.env.FT_DOSSIER || path.join(os.homedir(), '.france-travail-extraction');
const F_REQUETES = path.join(SKILL, 'routine', 'requetes.json');
const F_SECOURS = path.join(ETAT, 'routine-requetes.json');
const F_ETAT = path.join(ETAT, 'routine-etat.json');
const F_JOUR = path.join(ETAT, 'routine-jour.json');
const F_PASSES = path.join(ETAT, 'routine-passes.json');
const F_PAUSES = path.join(ETAT, 'routine-pauses.json');
const SUSPENSION_JOURS = 14;
const PART_EMAIL = 0.65; // part des fiches qui entrent en campagne : 0,72 au lot du 06/12/2026, 0,65 (90 sur 138) le 21/12
const MARGE = 1.5;
const PASSES_MAX = 8;
const PASSES_JOUR = 14;         // plafond de « suivante », toutes requetes confondues
const PASSES_PAR_REQUETE = 4;
const DECLIN = 0.85;            // rendement attendu d'une passe de plus sur la meme requete le meme jour
const PLANCHER = 0.08;          // moins de 3 entrees pour 40 CV : la requete sort, une passe d'essai 14 jours apres

const jour = d => { const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const plusJours = (j, n) => { const d = new Date(j + 'T12:00:00'); d.setDate(d.getDate() + n); return jour(d); };
const lireJson = (f, defaut) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return defaut; } };

// Entrees en campagne attendues par CV : mesure de la derniere passe, sinon fiches x PART_EMAIL.
function parCv(r, vu) {
  if (typeof (vu || {}).entrees_par_cv === 'number') return vu.entrees_par_cv;
  const fiches = typeof (vu || {}).rendement === 'number' ? vu.rendement : (typeof r.rendement === 'number' ? r.rendement : 0.5);
  return fiches * PART_EMAIL;
}

// v11.25 (24/12/2026) : une mesure sous le plancher ne vaut que 14 jours. Avant, elle excluait la requete pour
// toujours : « professeur de yoga », 0 entree le 23/12 sur des CV mal lus, ne revenait plus. Une passe d'essai,
// apres toutes les autres, refait la mesure.
function attenduDuJour(r, vu, aujourdhui) {
  const n = parCv(r, vu);
  return n < PLANCHER && vu && vu.dernier && plusJours(vu.dernier, SUSPENSION_JOURS) <= aujourdhui ? PLANCHER : n;
}

// Prochaine passe du jour. `faites` = routine-passes.json : [{ requete, cv, fiches, entrees }], dans l'ordre.
function suivante(requetes, etat, faites, aujourdhui, { cible = 100, taille = 40, parmi = null } = {}) {
  const acquis = faites.reduce((s, p) => s + (p.entrees || 0), 0);
  const base = { acquis, cible, passes: faites.length };
  if (acquis >= cible) return { fini: true, raison: 'cible atteinte', ...base };
  if (faites.length >= PASSES_JOUR) return { fini: true, raison: PASSES_JOUR + ' passes faites', ...base };
  const e = etat.requetes || {};
  const candidates = requetes.filter(r => r.statut === 'validee' && r.requete && r.filtre && (!parmi || parmi.includes(r.requete)))
    .filter(r => !(e[r.requete] && e[r.requete].suspendue_jusqu && e[r.requete].suspendue_jusqu > aujourdhui))
    .map(r => {
      const deja = faites.filter(p => p.requete === r.requete), der = deja[deja.length - 1];
      if (!der) return { requete: r.requete, filtre: r.filtre, attendu: attenduDuJour(r, e[r.requete], aujourdhui) };
      // Moins de la moitie des CV demandes : la liste est au bout.
      if (deja.length >= PASSES_PAR_REQUETE || der.cv < taille / 2) return null;
      return { requete: r.requete, filtre: r.filtre, attendu: (der.entrees || 0) / der.cv * DECLIN, reprise: deja.length };
    })
    .filter(c => c && c.attendu >= PLANCHER)
    .sort((a, b) => b.attendu - a.attendu);
  if (!candidates.length) return { fini: true, raison: 'requetes epuisees', ...base };
  const c = candidates[0];
  return { fini: false, ...c, attendu: Math.round(c.attendu * 100) / 100, ...base, reste: cible - acquis };
}

// Requetes validees, par rendement decroissant ; a egalite, la moins recemment passee d'abord.
function choisir(requetes, etat, aujourdhui, { cible = 100, taille = 40 } = {}) {
  const e = etat.requetes || {};
  const valides = requetes.filter(r => r.statut === 'validee' && r.requete && r.filtre)
    .filter(r => !(e[r.requete] && e[r.requete].suspendue_jusqu && e[r.requete].suspendue_jusqu > aujourdhui))
    .map(r => {
      const vu = e[r.requete] || {};
      const rendement = typeof vu.rendement === 'number' ? vu.rendement : (typeof r.rendement === 'number' ? r.rendement : 0.5);
      return { requete: r.requete, filtre: r.filtre, rendement, dernier: vu.dernier || '' };
    })
    .sort((a, b) => b.rendement - a.rendement || a.dernier.localeCompare(b.dernier));
  const passes = [];
  let attendu = 0;
  for (const r of valides) {
    if (passes.length >= PASSES_MAX || attendu >= cible * MARGE) break;
    passes.push(r);
    attendu += taille * r.rendement * PART_EMAIL;
  }
  return { date: aujourdhui, cible, taille, attendu: Math.round(attendu), passes };
}

// Fiches du jour : total, avec e-mail, entrees en campagne, et detail par requete.
// Une fiche entre en campagne avec Email et les trois textes, sauf messagerie en attente (v11.22) :
// « messageries_en_attente » de requetes.json, debuts de domaine. Le 21/12/2026, 4 mails d'essai sur 6
// tombaient en indesirable chez Hotmail et n8n 43 garde ces adresses hors campagne : les compter
// ferait croire la cible atteinte. Liste vide = plus aucune messagerie en attente.
const plein = v => typeof v === 'string' && v.trim() !== '';
const complete = f => plein(f.Email) && plein(f.Objet) && plein(f.Accroche) && plein(f.Relance);
const enAttente = (f, attente) => (attente || []).includes(String(f.Email || '').trim().toLowerCase().split('@').pop().split('.')[0]);

function compter(fiches, date, attente = []) {
  fiches = fiches.filter(f => !String(f.Requete || '').startsWith('TEST-')); // verrous et fiches d'essai
  const duJour = fiches.filter(f => String(f['Date extraction'] || '').slice(0, 10) === date);
  const entree = f => complete(f) && !enAttente(f, attente);
  const parRequete = {};
  for (const f of duJour) {
    const k = f.Requete || '(vide)';
    const p = parRequete[k] || (parRequete[k] = { fiches: 0, avec_email: 0, entrees: 0 });
    p.fiches++;
    if (plein(f.Email)) p.avec_email++;
    if (entree(f)) p.entrees++;
  }
  return {
    date, total_base: fiches.length, fiches: duJour.length,
    avec_email: duJour.filter(f => plein(f.Email)).length,
    entrees: duJour.filter(entree).length, en_attente: duJour.filter(f => complete(f) && enAttente(f, attente)).length, parRequete,
  };
}

// Reporte le rendement de chaque passe dans l'etat ; suspend une requete tarie.
function appliquerPasses(etat, passes, date) {
  const e = etat.requetes || (etat.requetes = {});
  const suspendues = [];
  for (const p of passes) {
    if (p && p.date && p.date !== date) continue;   // passe d'un autre jour : son bilan a elle
    if (!p || typeof p.requete !== 'string' || !Number.isFinite(p.cv) || !Number.isFinite(p.fiches)) continue;
    const vu = e[p.requete] || (e[p.requete] = {});
    vu.dernier = date; vu.cv = p.cv; vu.fiches = p.fiches;
    if (p.cv > 0) vu.rendement = Math.round((p.fiches / p.cv) * 100) / 100;
    if (p.cv > 0 && Number.isFinite(p.entrees)) { vu.entrees = p.entrees; vu.entrees_par_cv = Math.round((p.entrees / p.cv) * 100) / 100; }
    if (p.cv === 0 || p.fiches === 0) { vu.suspendue_jusqu = plusJours(date, SUSPENSION_JOURS); suspendues.push(p.requete); }
    else delete vu.suspendue_jusqu;
  }
  return suspendues;
}

// Verrous du jour : [{ id, poste, cree }]. Gagnant = le plus ancien encore vivant (moins de 6 h).
const VERROU_MAX_MS = 6 * 3600 * 1000;
function arbitrer(verrous, maintenant) {
  const vivants = verrous.filter(v => maintenant - new Date(v.cree).getTime() < VERROU_MAX_MS)
    .sort((a, b) => new Date(a.cree) - new Date(b.cree) || a.id.localeCompare(b.id));
  return vivants[0] || null;
}

const POSTE = (process.env.FT_POSTE || os.hostname()).replace(/[^A-Za-z0-9_-]/g, '');
const DB = process.env.NOTION_DB_FT || '42ce7fe5dbf88158b7b4c02bc4e866de';
function jeton() {
  if (process.env.NOTION_TOKEN_FT) return process.env.NOTION_TOKEN_FT;
  const m = (lireTexte(path.join(ETAT, 'secrets.env')) || '').match(/^NOTION_TOKEN_FT=(.*)$/m);
  if (!m) { console.error('ERREUR : NOTION_TOKEN_FT absent (lancer charger-secrets.sh)'); process.exit(1); }
  return m[1].trim().replace(/^['"]|['"]$/g, '');
}
function lireTexte(f) { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } }
async function notion(method, p, body) {
  const r = await fetch('https://api.notion.com/v1' + p, {
    method, headers: { Authorization: 'Bearer ' + jeton(), 'Notion-Version': '2022-06-28', 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(30000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error('Notion ' + method + ' ' + p + ' -> HTTP ' + r.status + ' ' + t.slice(0, 200));
  return JSON.parse(t);
}
const prefixeVerrou = date => 'TEST-routine-' + date + '-';
async function verrous(date) {
  const d = await notion('POST', '/databases/' + DB + '/query', { page_size: 100, filter: { property: 'Requete', rich_text: { starts_with: prefixeVerrou(date) } } });
  return d.results.map(pg => ({ id: pg.id, cree: pg.created_time, poste: (pg.properties.Requete.rich_text || []).map(t => t.plain_text).join('').slice(prefixeVerrou(date).length) }));
}
const archiver = id => notion('PATCH', '/pages/' + id, { archived: true });
const pause = ms => new Promise(r => setTimeout(r, ms));

async function garde(date, cible) {
  if (lireJson(F_PAUSES, []).includes(date)) { console.log('garde : jour en pause (' + date + ', routine-pauses.json), pas de lot'); return 10; }
  const c = compter(exporter(), date, attente());
  if (c.entrees >= cible) { console.log('garde : cible deja atteinte (' + c.entrees + ' entrees en campagne le ' + date + '), pas de lot'); return 10; }
  const maintenant = Date.now();
  let liste = await verrous(date);
  for (const v of liste.filter(v => v.poste === POSTE)) await archiver(v.id); // reste d'un lancement plante de ce poste
  const autre = arbitrer(liste.filter(v => v.poste !== POSTE), maintenant);
  if (autre) { console.log('garde : un lot tourne deja sur ' + autre.poste + ' (verrou du ' + autre.cree + '), pas de lot ici'); return 11; }
  const txt = s => [{ type: 'text', text: { content: s } }];
  const moi = await notion('POST', '/pages', { parent: { database_id: DB }, properties: {
    Nom: { title: txt('VERROU ROUTINE') }, Requete: { rich_text: txt(prefixeVerrou(date) + POSTE) },
    Note: { rich_text: txt('Verrou de la routine quotidienne France Travail : un lot tourne sur le poste ' + POSTE + '. Fiche archivee en fin de lot. Ce n est pas un candidat.') },
  } });
  await pause(4000);
  liste = await verrous(date);
  const gagnant = arbitrer(liste, Date.now());
  if (!gagnant || gagnant.id !== moi.id) {
    await archiver(moi.id);
    console.log('garde : ' + (gagnant ? gagnant.poste : 'un autre poste') + ' est parti avant, pas de lot ici');
    return 11;
  }
  console.log('garde : verrou pris par ' + POSTE + ' (' + c.entrees + ' entrees deja la, cible ' + cible + ')');
  return 0;
}
async function liberer(date) {
  const miens = (await verrous(date)).filter(v => v.poste === POSTE);
  for (const v of miens) await archiver(v.id);
  console.log('verrou libere : ' + miens.length + ' fiche(s) archivee(s)');
}

function lireRequetes() {
  const d = lireJson(F_REQUETES, null);
  if (d && Array.isArray(d.requetes) && d.requetes.length) {
    fs.mkdirSync(ETAT, { recursive: true });
    fs.writeFileSync(F_SECOURS, JSON.stringify(d));
    return d.requetes;
  }
  const s = lireJson(F_SECOURS, null);
  if (s && Array.isArray(s.requetes) && s.requetes.length) {
    console.error('ATTENTION : routine/requetes.json illisible, derniere copie valide utilisee (' + F_SECOURS + ')');
    return s.requetes;
  }
  console.error('ERREUR : routine/requetes.json illisible et aucune copie de secours');
  process.exit(1);
}

const attente = () => (lireJson(F_REQUETES, {}).messageries_en_attente || []);

function exporter() {
  const f = path.join(os.tmpdir(), 'ft-routine-export-' + process.pid + '.json');
  try {
    execFileSync(process.execPath, [path.join(__dirname, 'notion.js'), 'export', f], { stdio: ['ignore', 'ignore', 'inherit'] });
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } finally { try { fs.unlinkSync(f); } catch {} }
}

const option = (nom, defaut) => { const i = process.argv.indexOf(nom); return i > -1 ? Number(process.argv[i + 1]) : defaut; };
const dateArg = () => process.argv.slice(3).find(a => /^\d{4}-\d{2}-\d{2}$/.test(a)) || jour(new Date());
const ligne = c => 'fiches=' + c.fiches + ' avec_email=' + c.avec_email + ' entrees=' + c.entrees + ' messagerie_en_attente=' + c.en_attente + ' total_base=' + c.total_base;

if (require.main === module) {
  const cmd = process.argv[2];
  if (cmd === 'choisir') {
    const r = choisir(lireRequetes(), lireJson(F_ETAT, {}), jour(new Date()), { cible: option('--cible', 100), taille: option('--taille', 40) });
    if (!r.passes.length) { console.error('ERREUR : aucune requete validee disponible (toutes suspendues ou aucune au statut validee)'); process.exit(1); }
    fs.mkdirSync(ETAT, { recursive: true });
    fs.writeFileSync(F_JOUR, JSON.stringify(r));
    try { fs.unlinkSync(F_PASSES); } catch {}
    console.log(JSON.stringify(r));
  } else if (cmd === 'compte') {
    const c = compter(exporter(), dateArg(), attente());
    console.log(ligne(c));
    for (const [k, v] of Object.entries(c.parRequete)) console.log('  ' + v.fiches + '\t' + v.avec_email + '\t' + v.entrees + '\t' + k);
  } else if (cmd === 'bilan') {
    const date = dateArg();
    const cible = option('--cible', 100);
    const c = compter(exporter(), date, attente());
    console.log(ligne(c) + ' cible=' + cible);
    for (const [k, v] of Object.entries(c.parRequete)) console.log('  ' + v.fiches + '\t' + v.avec_email + '\t' + v.entrees + '\t' + k);
    const passes = lireJson(F_PASSES, null);
    if (Array.isArray(passes)) {
      const etat = lireJson(F_ETAT, {});
      const s = appliquerPasses(etat, passes, date);
      fs.writeFileSync(F_ETAT, JSON.stringify(etat, null, 1));
      console.log('passes=' + passes.filter(p => !p.date || p.date === date).length + ' suspendues=' + (s.length ? s.join(' ; ') : 'aucune'));
    } else {
      console.log('passes=inconnues (routine-passes.json absent ou illisible : rendements non mis a jour)');
    }
    process.exit(c.entrees >= cible ? 0 : 2);
  } else if (cmd === 'suivante') {
    const i = process.argv.indexOf('--parmi');
    const parmi = i > -1 ? process.argv[i + 1].split(';').map(s => s.trim()).filter(Boolean) : null;
    const toutes = lireRequetes();
    const inconnues = (parmi || []).filter(q => !toutes.some(r => r.requete === q && r.statut === 'validee'));
    if (inconnues.length) { console.error('ERREUR : requete(s) absente(s) ou non validee(s) : ' + inconnues.join(' ; ')); process.exit(1); }
    console.log(JSON.stringify(suivante(toutes, lireJson(F_ETAT, {}), lireJson(F_PASSES, []).filter(p => !p.date || p.date === dateArg()), dateArg(), { cible: option('--cible', 100), taille: option('--taille', 40), parmi })));
  } else if (cmd === 'passe') {
    const p = JSON.parse(process.argv[3]);
    if (typeof p.requete !== 'string' || !Number.isFinite(p.cv) || !Number.isFinite(p.fiches)) { console.error('ERREUR : passe invalide (requete, cv, fiches)'); process.exit(1); }
    fs.mkdirSync(ETAT, { recursive: true });
    // La veille reste jusqu'au bilan : un lot qui passe minuit perdait ses rendements (22/12/2026).
    fs.writeFileSync(F_PASSES, JSON.stringify([...lireJson(F_PASSES, []).filter(q => !q.date || !p.date || q.date >= plusJours(p.date, -3)), p], null, 1));
    console.log('passe notee : ' + JSON.stringify(p));
  } else if (cmd === 'pause') {
    const d = process.argv[3];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) { console.error('ERREUR : date AAAA-MM-JJ attendue'); process.exit(1); }
    const l = [...new Set([...lireJson(F_PAUSES, []), d])].filter(x => x >= jour(new Date())).sort();
    fs.mkdirSync(ETAT, { recursive: true });
    fs.writeFileSync(F_PAUSES, JSON.stringify(l));
    console.log('jours en pause : ' + l.join(', '));
  } else if (cmd === 'garde') {
    garde(dateArg(), option('--cible', 100)).then(code => { process.exitCode = code; }, e => { console.error('ERREUR : ' + e.message); process.exitCode = 1; });
  } else if (cmd === 'liberer') {
    liberer(dateArg()).catch(e => { console.error('ERREUR : ' + e.message); process.exitCode = 1; });
  } else {
    console.error('usage : routine.js choisir|suivante|passe|pause|compte|bilan|garde|liberer (voir l en-tete)');
    process.exit(1);
  }
}

module.exports = { complete, enAttente, attente, choisir, suivante, compter, appliquerPasses, plusJours, arbitrer };
