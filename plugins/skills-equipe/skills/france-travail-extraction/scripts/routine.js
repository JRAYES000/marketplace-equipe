#!/usr/bin/env node
// Routine quotidienne de l'Ecole (v11.20, Julien 20/12/2026) : choix des requetes du jour,
// compte des entrees en campagne, bilan. Lance par scripts/routine.ps1 (tache planifiee Windows).
//
//   node routine.js choisir [--cible 100] [--taille 40]   requetes du jour (JSON), ecrit routine-jour.json
//   node routine.js compte [AAAA-MM-JJ]                    fiches du jour dans Notion, dont entrees en campagne
//   node routine.js bilan [AAAA-MM-JJ] [--cible 100]       compte + rendement de chaque passe ; code 2 sous la cible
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
const SUSPENSION_JOURS = 14;
const PART_EMAIL = 0.7; // part des fiches qui entrent en campagne : 299 sur 414 au lot du 06/12/2026 (0,72)
const MARGE = 1.5;
const PASSES_MAX = 8;

const jour = d => { const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const plusJours = (j, n) => { const d = new Date(j + 'T12:00:00'); d.setDate(d.getDate() + n); return jour(d); };
const lireJson = (f, defaut) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return defaut; } };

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
function compter(fiches, date) {
  const duJour = fiches.filter(f => String(f['Date extraction'] || '').slice(0, 10) === date);
  const plein = v => typeof v === 'string' && v.trim() !== '';
  const entree = f => plein(f.Email) && plein(f.Objet) && plein(f.Accroche) && plein(f.Relance);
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
    entrees: duJour.filter(entree).length, parRequete,
  };
}

// Reporte le rendement de chaque passe dans l'etat ; suspend une requete tarie.
function appliquerPasses(etat, passes, date) {
  const e = etat.requetes || (etat.requetes = {});
  const suspendues = [];
  for (const p of passes) {
    if (!p || typeof p.requete !== 'string' || !Number.isFinite(p.cv) || !Number.isFinite(p.fiches)) continue;
    const vu = e[p.requete] || (e[p.requete] = {});
    vu.dernier = date; vu.cv = p.cv; vu.fiches = p.fiches;
    if (p.cv > 0) vu.rendement = Math.round((p.fiches / p.cv) * 100) / 100;
    if (p.cv === 0 || p.fiches === 0) { vu.suspendue_jusqu = plusJours(date, SUSPENSION_JOURS); suspendues.push(p.requete); }
    else delete vu.suspendue_jusqu;
  }
  return suspendues;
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

function exporter() {
  const f = path.join(os.tmpdir(), 'ft-routine-export-' + process.pid + '.json');
  try {
    execFileSync(process.execPath, [path.join(__dirname, 'notion.js'), 'export', f], { stdio: ['ignore', 'ignore', 'inherit'] });
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } finally { try { fs.unlinkSync(f); } catch {} }
}

const option = (nom, defaut) => { const i = process.argv.indexOf(nom); return i > -1 ? Number(process.argv[i + 1]) : defaut; };
const dateArg = () => process.argv.slice(3).find(a => /^\d{4}-\d{2}-\d{2}$/.test(a)) || jour(new Date());
const ligne = c => 'fiches=' + c.fiches + ' avec_email=' + c.avec_email + ' entrees=' + c.entrees + ' total_base=' + c.total_base;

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
    const c = compter(exporter(), dateArg());
    console.log(ligne(c));
    for (const [k, v] of Object.entries(c.parRequete)) console.log('  ' + v.fiches + '\t' + v.avec_email + '\t' + v.entrees + '\t' + k);
  } else if (cmd === 'bilan') {
    const date = dateArg();
    const cible = option('--cible', 100);
    const c = compter(exporter(), date);
    console.log(ligne(c) + ' cible=' + cible);
    for (const [k, v] of Object.entries(c.parRequete)) console.log('  ' + v.fiches + '\t' + v.avec_email + '\t' + v.entrees + '\t' + k);
    const passes = lireJson(F_PASSES, null);
    if (Array.isArray(passes)) {
      const etat = lireJson(F_ETAT, {});
      const s = appliquerPasses(etat, passes, date);
      fs.writeFileSync(F_ETAT, JSON.stringify(etat, null, 1));
      console.log('passes=' + passes.length + ' suspendues=' + (s.length ? s.join(' ; ') : 'aucune'));
    } else {
      console.log('passes=inconnues (routine-passes.json absent ou illisible : rendements non mis a jour)');
    }
    process.exit(c.entrees >= cible ? 0 : 2);
  } else {
    console.error('usage : routine.js choisir|compte|bilan (voir l en-tete)');
    process.exit(1);
  }
}

module.exports = { choisir, compter, appliquerPasses, plusJours };
