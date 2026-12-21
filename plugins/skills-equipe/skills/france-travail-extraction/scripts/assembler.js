#!/usr/bin/env node
// Assemble le lot a partir du journal de parcours et des CV lus par OCR (v8.0).
// Remplace l'appariement et la mise en forme faits a la main par l'agent.
//
//   node assembler.js revue <cv.tsv>...
//       tableau court des nouveaux profils : pag, nom, titre, CV rattache ou non,
//       debut de presentation. Sert a choisir les profils a garder.
//   node assembler.js lot --choix <choix.json> --requete "<requete>" --date <AAAA-MM-JJ>
//                         --sortie <lot.json> <cv.tsv>...
//       ecrit le lot au format de notion.js (publier).
//
// Option commune : --journal <ft-journal.json>. Par defaut, le plus recent
// `ft-journal*.json` du dossier de telechargements du lot (Downloads en repli) (produit par `window.__exporter()`), refuse s'il a plus de
// 2 h : un export bloque ferait sinon relire, sans le dire, le journal d'un lot precedent.
// Seule la derniere recherche du journal est gardee (--toutes-recherches pour tout garder) :
// deux recherches dans la meme page partagent les numeros de pagination.
//
// choix.json : seulement les profils GARDES, par numero de pagination :
//   { "12": "Aspirante naturopathe", "15": { "Fonction": "Sophrologue", "Nom": "DURAND", "Prenom": "Anne" } }
// La valeur est la Fonction condensee, ou un objet qui peut aussi corriger une
// colonne (profil anonyme identifie par nom-du-cv.sh, par exemple).
//
// Appariement CV -> profil :
//   1. ancres : un CV qui contient le NOM et le prenom d'un profil du lot, son
//      telephone, ou un email qui porte son nom, est rattache a ce profil ;
//   2. entre deux ancres, l'ordre de telechargement (dlRang cote page, rang du
//      fichier cote CV) rattache les CV restants, SEULEMENT si les deux comptes
//      sont egaux. Sinon : « appariement incertain », email laisse vide.
// Jamais d'attribution par elimination : un email au mauvais nom est pire
// qu'un email manquant.
//
// Hors-cible (v9.2) : « lot » range dans ~/.france-travail-extraction/ecartes.json
// l'empreinte de chaque nouveau profil nomme absent de choix.json. « notion.js situer » la
// transmet a la page, qui saute ces profils au lot suivant sans CV ni OCR. Seule l'empreinte
// (SHA-256 tronque du « prenom nom » normalise) est gardee, 180 jours au plus ; jamais un nom,
// et rien n'apparait dans Notion. Un profil anonyme est range par son texte de presentation (v11.15).
//
// CV sur Google Drive (v9.4, demande de Julien du 04/10/2026) : « lot » copie le CV de chaque
// profil garde dans le dossier Drive des CV, renomme « Prenom Nom AAAA-MM-JJ.pdf » (date
// d'extraction, ASCII). Seuls les CV rattaches par nom ou par ordre partent : un CV incertain
// n'a pas de nom sur, il reste hors de Drive. Dossier : --drive, sinon FT_CV_DRIVE, sinon
// « G:/Mon Drive/01 ECOLE NATURO/CV France Travail » (Google Drive pour ordinateur).
// --sans-drive saute cette etape. Un fichier deja present a l'identique n'est pas recopie.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { DOSSIER } = require('./secrets-env');
const { nettoyer, douteux } = require('./email-cv');
const ECARTES = path.join(DOSSIER, 'ecartes.json');
const DUREE_ECARTE_J = 180;
const METIERS = ['Infirmiere', 'Preparatrice en pharmacie', 'Aide-soignante', 'Estheticienne', 'Auxiliaire de vie',
  'Vente bio ou parapharmacie', 'Autre soin ou bien-etre'];
// Meme normalisation que window.__cle dans extraction-profils.js : les deux doivent rester egales.
const cle = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const empreinte = s => crypto.createHash('sha256').update(cle(s)).digest('hex').slice(0, 16);

function die(m) { console.error('ERREUR : ' + m); process.exit(1); }
const args = process.argv.slice(2);
const cmd = args.shift();
const opt = {};
const fichiers = [];
const SANS_VALEUR = ['toutes-recherches', 'sans-drive'];
const DRIVE_DEFAUT = 'G:/Mon Drive/01 ECOLE NATURO/CV France Travail';
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) { const k = args[i].slice(2); opt[k] = SANS_VALEUR.includes(k) ? true : args[++i]; }
  else fichiers.push(args[i]);
}

const norm = s => ' ' + (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
const chiffres = s => (s || '').replace(/\D/g, '').replace(/^33/, '0');
// Format de la table : 06 XX XX XX XX.
const formatTel = s => { const d = chiffres(s).replace(/^(33|590|594|596|262)(?=\d{9}$)/, '0'); return d.length === 10 ? d.replace(/(..)(?!$)/g, '$1 ') : (s || ''); };

// ---- Journal -------------------------------------------------------------------------------
// v10.0 : dossier du lot rempli par l'ecouteur Playwright (playwright.js) d'abord, Downloads en repli.
function dossiersDL() {
  const ft = path.join(DOSSIER, 'telechargements');
  return [ft, path.join(os.homedir(), 'Downloads'), path.join(os.homedir(), 'Téléchargements')].filter(d => fs.existsSync(d));
}
function journal() {
  let f = opt.journal;
  if (!f) {
    const dl = dossiersDL()[0];
    if (!dl) die('Downloads introuvable ; passer --journal <fichier>');
    const c = fs.readdirSync(dl).filter(n => /^ft-journal.*\.json$/i.test(n))
      .map(n => path.join(dl, n)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
    if (!c.length) die('aucun ft-journal*.json dans ' + dl + ' : lancer window.__exporter() dans la page');
    f = c[0];
    const age = (Date.now() - fs.statSync(f).mtimeMs) / 60000;
    if (age > 120) die(path.basename(f) + ' a ' + Math.round(age) + ' min : journal d un lot precedent ? Relancer window.__exporter(), ou passer --journal <fichier>');
  }
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (!Array.isArray(j)) die('journal illisible : tableau attendu');
  const derniere = j.length ? j[j.length - 1].recherche : undefined;
  const garde = opt['toutes-recherches'] || derniere === undefined ? j : j.filter(r => r.recherche === derniere);
  const neufs = garde.filter(r => !r.deja);
  const vus = new Set();
  for (const r of neufs) { if (vus.has(r.pag)) die('pag ' + r.pag + ' en double dans le journal (deux recherches melangees ?) : relancer sans --toutes-recherches'); vus.add(r.pag); }
  console.error('journal : ' + path.basename(f) + ', ' + neufs.length + ' nouveau(x) profil(s), ' + garde.filter(r => r.sansCV).length + ' sans CV ecarte(s)' +
    (garde.length < j.length ? ' (derniere recherche seulement, ' + (j.length - garde.length) + ' ligne(s) plus anciennes ignorees)' : ''));
  return neufs;
}

// « Prenom NOM » -> {Nom, Prenom}. Tokens en capitales = nom, les autres = prenom.
// Sans l'un des deux, c'est un intitule a la place du nom : profil anonyme.
function identite(s) {
  const t = (s || '').trim().split(/\s+/).filter(Boolean);
  const maj = t.filter(x => /[A-ZÀ-Ü]{2}/.test(x) && x === x.toUpperCase());
  const autres = t.filter(x => !maj.includes(x));
  if (!maj.length || !autres.length) return { Nom: (s || '').trim(), Prenom: '', anonyme: true };
  return { Nom: maj.join(' '), Prenom: autres.join(' '), anonyme: false };
}

// ---- CV ------------------------------------------------------------------------------------
function cvs() {
  if (!fichiers.length) die('au moins un fichier cv.tsv (sortie de emails-depuis-cv.sh ou ocr-par-tour.sh)');
  const out = [];
  let tour = 0;
  for (const f of fichiers) {
    for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = l.match(/^=== TOUR (\d+) ===/);
      if (m) { tour = +m[1]; continue; }
      const c = l.split('\t');
      if (c.length < 4 || !/^\d+$/.test(c[0])) continue;
      out.push({ tour, rang: +c[0], fichier: c[1], email: c[2] || '', tel: c[3] || '', texte: c[4] || '', source: c[5] || '' });
    }
  }
  return out.sort((a, b) => a.tour - b.tour || a.rang - b.rang);
}

// Le CV porte-t-il l'identite de ce profil ?
function confirme(p, cv) {
  if (p.anonyme) return false;
  const t = norm(cv.texte);
  const nom = norm(p.Nom), pre = norm(p.Prenom.split(/[\s-]/)[0]);
  if (nom.trim().length >= 3 && t.includes(nom) && t.includes(pre)) return true;
  if (p.tel && cv.tel && chiffres(p.tel) === chiffres(cv.tel)) return true;
  // Nom dans la partie locale de l'email : mot entier, ou accompagne du prenom. Sinon « marin »
  // ancrait le CV de « marine.crette@ » sur Amelie MARIN et decalait 7 profils (08/10/2026).
  const local = norm((cv.email.split('@')[0] || '').replace(/[._-]/g, ' ')).replace(/ /g, '');
  const n = nom.trim().replace(/ /g, ''), i = local.indexOf(n);
  if (n.length < 4 || i < 0) return false;
  const lettre = c => /[a-z]/.test(c || '');
  if (!lettre(local[i - 1]) && !lettre(local[i + n.length])) return true;
  return pre.trim().length >= 3 && local.includes(pre.trim());
}

function apparier(profils, liste) {
  const tel = profils.filter(p => p.telecharge)
    .sort((a, b) => (a.dlRang ?? 1e9) - (b.dlRang ?? 1e9));
  const res = new Map(); // profil -> {cv, mode}
  // 1. ancres, monotones
  const ancres = [];
  liste.forEach((cv, k) => {
    const qui = tel.map((p, i) => confirme(p, cv) ? i : -1).filter(i => i >= 0);
    if (qui.length === 1) ancres.push([k, qui[0]]);
  });
  // Plus longue suite d'ancres croissante des deux cotes : une ancre fausse en tete ne bloque
  // plus toutes les bonnes qui suivent (l'ancien choix glouton gardait la premiere venue).
  const lg = ancres.map(() => 1), prec = ancres.map(() => -1);
  for (let b = 0; b < ancres.length; b++) {
    for (let a = 0; a < b; a++) {
      if (ancres[a][0] < ancres[b][0] && ancres[a][1] < ancres[b][1] && lg[a] + 1 > lg[b]) { lg[b] = lg[a] + 1; prec[b] = a; }
    }
  }
  const sures = [];
  for (let x = lg.indexOf(Math.max(0, ...lg)); x >= 0 && ancres.length; x = prec[x]) sures.unshift(ancres[x]);
  sures.forEach(([k, i]) => res.set(tel[i], { cv: liste[k], mode: 'nom' }));
  // 2. segments entre ancres
  const bornes = [[-1, -1], ...sures, [liste.length, tel.length]];
  for (let s = 0; s < bornes.length - 1; s++) {
    const [k0, i0] = bornes[s], [k1, i1] = bornes[s + 1];
    const segCv = liste.slice(k0 + 1, k1), segP = tel.slice(i0 + 1, i1);
    if (segCv.length === segP.length) segP.forEach((p, j) => res.set(p, { cv: segCv[j], mode: 'ordre' }));
    else segP.forEach(p => res.set(p, { cv: null, mode: segCv.length ? 'incertain' : 'non recu' }));
  }
  return res;
}

// emails-depuis-cv.sh garde le PREMIER email du CV, qui peut etre celui d'un employeur ou d'un
// referent. Si un autre email du CV porte le nom ou le prenom du candidat, c'est lui qu'on prend.
const RE_EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Marques posees par email-cv.js : [RECOLLE], [RECONSTRUIT].
const sansMarques = e => (e || '').replace(/\s*\[[A-Z]+\]/g, '');
function emailAuNom(p, cv) {
  if (p.anonyme) return '';
  const tous = [...new Set([sansMarques(cv.email), ...(cv.texte.match(RE_EMAIL) || []).map(nettoyer)].filter(Boolean))];
  const cles = [norm(p.Nom), norm(p.Prenom.split(/[\s-]/)[0])].map(s => s.replace(/ /g, '')).filter(s => s.length >= 3);
  const porte = e => { const local = norm(e.split('@')[0]).replace(/ /g, ''); return cles.some(c => local.includes(c)); };
  if (tous.length < 2 || porte(tous[0])) return '';  // rien a choisir, ou le premier est deja le bon
  return tous.find(porte) || '';
}

// v11.22 : « rien du nom du candidat » ne suffit pas a douter quand le CV est bien le sien et que
// l'adresse n'a pas pu etre mal lue : CV rattache par nom (nom ET prenom dans le texte), adresse
// prise dans la couche texte du PDF (pas d'OCR), et seule adresse du CV. C'est la relecture a l'oeil
// que demandait la v10.3, faite par le script. Un seul critere manque : le doute reste.
// Mesure du 21/12/2026 : 18 fiches avec email laissees hors campagne pour ce seul motif.
function emailConfirme(p, a, email) {
  if (p.anonyme || a.mode !== 'nom' || a.cv.source !== 'couche' || /\[/.test(a.cv.email)) return false;
  const t = norm(a.cv.texte), nom = norm(p.Nom), pre = norm(p.Prenom.split(/[\s-]/)[0]);
  if (nom.trim().length < 3 || pre.trim().length < 2 || !t.includes(nom) || !t.includes(pre)) return false;
  // Comparaison sans l'extension : « x@gmail.comA » est la meme adresse, collee au mot suivant.
  const sansExt = e => e.toLowerCase().replace(/^([^@]+@[^.]+)\..*$/, '$1');
  const tous = new Set((a.cv.texte.match(RE_EMAIL) || []).map(e => sansExt(nettoyer(e))));
  tous.add(sansExt(email));
  return tous.size === 1;
}

const METIER_COURT = { A: 'Autre soin ou bien-etre', I: 'Infirmiere', S: 'Aide-soignante', P: 'Preparatrice en pharmacie', E: 'Estheticienne', V: 'Auxiliaire de vie', B: 'Vente bio ou parapharmacie' };
const accroche = t => /France Travail/.test(t) ? t : t.trim().replace(/[.\s]+$/, '') + " : c'est ce que j'ai lu sur votre profil France Travail. Il y a des métiers où ces compétences font l'essentiel du travail.";
const relance = t => /^Je vous ai /.test(t) ? t : 'Je vous ai écrit la semaine dernière à propos de ' + t.trim().replace(/[.\s]+$/, '') + '.';

function construire() {
  const profils = journal().map(r => ({ ...r, ...identite(r.nom) }));
  const liste = cvs();
  const app = apparier(profils, liste);
  return profils.map(p => {
    const a = app.get(p) || { cv: null, mode: p.aCV ? 'non recu' : 'pas de CV' };
    const motifs = [];
    let email = '', telCv = '';
    if (!p.aCV) motifs.push('pas de CV');
    else if (a.mode === 'incertain') motifs.push('appariement incertain');
    else if (a.mode === 'non recu') motifs.push('CV non recu');
    else {
      telCv = a.cv.tel;
      const auNom = emailAuNom(p, a.cv);
      if (auNom) email = auNom;
      else {
        email = sansMarques(a.cv.email);
        if (/\[RECONSTRUIT\]/.test(a.cv.email)) motifs.push('email reconstruit');
        if (/\[RECOLLE\]/.test(a.cv.email)) motifs.push('email recolle sur deux morceaux (a relire sur le CV)');
      }
      if (!email) motifs.push(a.cv.texte.trim() ? 'email non trouve' : 'PDF illisible');
      // v10.3 : partie locale trop courte, sans rien du nom, ou « 1 » lu « l » (email-cv.js).
      else {
        const d = douteux(email, p, a.cv.texte);
        motifs.push(...(emailConfirme(p, a, email) ? d.filter(m => !/rien du nom/.test(m)) : d));
      }
    }
    if (p.anonyme) motifs.push('profil anonyme');
    return { p, a, email, tel: formatTel(telCv || p.tel || ''), motifs };
  });
}

// ---- CV sur Google Drive -------------------------------------------------------------------
// Le cv.tsv ne garde que le nom du fichier : il est dans le dossier de son tour
// (ocr-par-tour.sh), ou encore dans Downloads (emails-depuis-cv.sh seul, petit lot).
// v11.11.3 : repli sur les dossiers des autres tours. Le 04/12/2026, un CV fini apres le
// passage de ocr-par-tour.sh est parti dans un autre tour que celui note dans cv.tsv : « fichier
// introuvable », CV non depose sur Drive. Dans un lot, l'ecouteur Playwright numerote les CV
// sans jamais reprendre un nom, et nettoyer-cv.sh vide le dossier entre deux lots : un nom ne
// designe qu'un fichier. Plusieurs candidats malgre tout : aucun n'est pris.
function cheminCv(cv) {
  const dl = dossiersDL()[0] || '';
  const lot = path.join(dl, '_cv-lot100');
  const direct = [path.join(lot, 'tour-' + cv.tour, 'Downloads', cv.fichier), path.join(dl, cv.fichier)].find(f => fs.existsSync(f));
  if (direct || !fs.existsSync(lot)) return direct;
  const autres = fs.readdirSync(lot).filter(d => /^tour-\d+$/.test(d))
    .map(d => path.join(lot, d, 'Downloads', cv.fichier)).filter(f => fs.existsSync(f));
  return autres.length === 1 ? autres[0] : undefined;
}

// « Jean-Pierre », « DUPONT » -> « Jean-Pierre Dupont ». ASCII : pas d'accent dans un nom de fichier.
const casse = s => (s || '').toLowerCase().replace(/(^|[\s'-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
const nomFichier = (prenom, nom, date) => {
  const n = (casse(prenom) + ' ' + casse(nom)).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9' -]+/g, ' ').replace(/\s+/g, ' ').trim();
  return n ? n + ' ' + date + '.pdf' : '';
};

function deposerSurDrive(liste, date) {
  const dossier = opt.drive || process.env.FT_CV_DRIVE || DRIVE_DEFAUT;
  if (!fs.existsSync(path.dirname(dossier))) {
    console.log('ATTENTION : CV non deposes sur Drive, ' + path.dirname(dossier) + ' introuvable (Google Drive pour ordinateur arrete ?). Relancer « lot » une fois Drive monte : rien n est ecrit deux fois.');
    return;
  }
  fs.mkdirSync(dossier, { recursive: true });
  let copies = 0, deja = 0;
  const manques = [];
  for (const { cv, Nom, Prenom } of liste) {
    const src = cheminCv(cv);
    // Sans prenom, le « Nom » est l'intitule du profil : pas un nom de personne.
    const base = Prenom ? nomFichier(Prenom, Nom, date) : '';
    if (!src || !base) { manques.push((Prenom + ' ' + Nom).trim() + (src ? ' (profil anonyme)' : ' (fichier ' + cv.fichier + ' introuvable)')); continue; }
    const taille = fs.statSync(src).size;
    let cible = path.join(dossier, base), k = 2, identique = false;
    while (fs.existsSync(cible)) {
      if (fs.statSync(cible).size === taille) { identique = true; break; }
      cible = path.join(dossier, base.replace(/\.pdf$/, ' (' + k++ + ').pdf'));
    }
    if (identique) { deja++; continue; }
    fs.copyFileSync(src, cible);
    copies++;
  }
  console.log('CV deposes sur Drive : ' + copies + (deja ? ', deja presents : ' + deja : '') + ' -> ' + dossier);
  // Lien web du dossier, pose par le profil (v11.4.1) : a reporter dans le recapitulatif.
  if (process.env.FT_CV_DRIVE_URL) console.log('dossier Drive : ' + process.env.FT_CV_DRIVE_URL);
  if (manques.length) console.log('CV non deposes : ' + manques.join(' ; '));
}

// ---- Commandes -----------------------------------------------------------------------------
if (cmd === 'revue') {
  const r = construire();
  console.log('pag | nom | titre | CV | presentation');
  for (const x of r) {
    const aRelire = x.motifs.filter(m => /^email (douteux|recolle|reconstruit)/.test(m));
    const cv = (!x.p.aCV ? 'pas de CV' : x.a.cv ? (x.email || '(sans email)') + ' [' + x.a.mode + ' ' + x.a.cv.fichier + ']' : x.a.mode) +
      (aRelire.length ? ' A RELIRE SUR LE CV : ' + aRelire.join(', ') : '') +
      // Profil anonyme : le nom est presque toujours en tete du CV, inutile de rouvrir le fichier.
      (x.a.cv && x.motifs.includes('profil anonyme') ? ' debut du CV : ' + String(x.a.cv.texte || '').replace(/\s+/g, ' ').trim().slice(0, 90) : '');
    console.log([x.p.pag, x.p.nom, x.p.titre, cv, (x.p.presentation || '').slice(0, 240)].join(' | '));
  }
  const n = m => r.filter(x => x.a.mode === m).length;
  console.log('--- ' + r.length + ' nouveaux profils ; CV rattaches par nom ' + n('nom') + ', par ordre ' + n('ordre') +
    ', incertains ' + n('incertain') + ', non recus ' + n('non recu') + ', sans CV ' + r.filter(x => !x.p.aCV).length +
    ' ; CV lus ' + cvs().length);
} else if (cmd === 'filtres') {
  // v11.22 : profils sautes avant tout CV par une regle, pour controler le filtre a l'oeil.
  const dl = dossiersDL()[0], f = opt.journal || path.join(dl, 'ft-journal.json');
  const j = JSON.parse(fs.readFileSync(f, 'utf8')).filter(r => r.filtre);
  const c = {}; for (const r of j) c[r.regle || r.filtre] = (c[r.regle || r.filtre] || 0) + 1;
  console.log(j.length + ' profil(s) sautes : ' + Object.entries(c).map(([k, n]) => k + ' ' + n).join(' ; '));
  for (const r of j) console.log([r.pag, r.regle || r.filtre, (r.titre || r.nom || '').slice(0, 80), (r.presentation || '').slice(0, 110)].join(' | '));
} else if (cmd === 'lot') {
  for (const k of ['choix', 'requete', 'date', 'sortie']) if (!opt[k]) die('--' + k + ' manquant');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(opt.date)) die('--date au format AAAA-MM-JJ');
  if (opt.heure && !/^\d{2}:\d{2}$/.test(opt.heure)) die('--heure au format HH:MM');
  // « Date extraction » avec l'heure (v10.5, Julien 08/10/2026), en heure locale et avec son
  // decalage : 2026-10-08T16:20:00+03:00. Heure du `lot` si --date est aujourd'hui, --heure sinon ;
  // sans l'une ni l'autre, le jour seul (lot rejoue un autre jour, heure inconnue).
  const maintenant = new Date(), deux = n => String(n).padStart(2, '0');
  const jourLocal = maintenant.getFullYear() + '-' + deux(maintenant.getMonth() + 1) + '-' + deux(maintenant.getDate());
  const heure = opt.heure || (opt.date === jourLocal ? deux(maintenant.getHours()) + ':' + deux(maintenant.getMinutes()) : '');
  const dec = -maintenant.getTimezoneOffset();
  const dateExtraction = heure ? opt.date + 'T' + heure + ':00' + (dec >= 0 ? '+' : '-') +
    deux(Math.floor(Math.abs(dec) / 60)) + ':' + deux(Math.abs(dec) % 60) : opt.date;
  // v11.22 : forme courte acceptee, une ligne par profil, moins de jetons a ecrire :
  //   [Fonction, Metier, Objet, Accroche, Relance] | [Fonction, Metier, "!motif hors campagne"] | [Fonction, Metier]
  // Metier : le nom entier, ou sa lettre (METIER_COURT). Accroche : le fait lu suffit, la phrase de fin
  // est ajoutee. Relance : « a propos de … » suffit. Un texte deja complet est pris tel quel.
  const choix = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(opt.choix, 'utf8'))).map(([k, v]) => {
    if (!Array.isArray(v)) return [k, v];
    const [Fonction, m0, a, b, c] = v, Metier = METIER_COURT[m0] || m0;
    if (![2, 3, 5].includes(v.length) || (v.length === 3 && !/^!/.test(a))) die('pag ' + k + ' : forme courte attendue avec 2, 3 (« !motif ») ou 5 valeurs');
    return [k, v.length === 5 ? { Fonction, Metier, Objet: a, Accroche: accroche(b), Relance: relance(c) } : v.length === 3 ? { Fonction, Metier, HorsCampagne: a.slice(1).trim() } : { Fonction, Metier }];
  }));
  const r = construire();
  const parPag = new Map(r.map(x => [String(x.p.pag), x]));
  const inconnus = Object.keys(choix).filter(k => !parPag.has(k));
  if (inconnus.length) die('pag absents du journal : ' + inconnus.join(','));
  const pourDrive = [];
  const lot = Object.entries(choix).map(([pag, v]) => {
    const x = parPag.get(pag);
    const surcharge = typeof v === 'string' ? { Fonction: v } : v;
    if (!surcharge.Fonction) die('pag ' + pag + ' : Fonction manquante');
    const pres = (x.p.presentation || '').trim() || 'Pas de texte de presentation';
    // Identite retrouvee (nom-du-cv.sh) : le profil n'est plus anonyme.
    let motifs = surcharge.Prenom ? x.motifs.filter(m => m !== 'profil anonyme') : [...x.motifs];
    // Email relu sur le CV et corrige par choix.json (v10.3) : les motifs de lecture tombent.
    if (surcharge.Email && surcharge.Email !== x.email) {
      motifs = motifs.filter(m => !/^email (douteux|recolle|reconstruit|non trouve)/.test(m));
      motifs.push('email corrige a la main sur le CV');
    }
    // Aucun champ vide sans motif (Julien, 04/10/2026).
    if (!x.tel && !surcharge.Telephone) motifs.push('telephone non trouve');
    const o = {
      Nom: x.p.Nom, Prenom: x.p.Prenom, Email: x.email, Telephone: x.tel,
      Requete: opt.requete, 'Date extraction': dateExtraction, 'Profil mis a jour': x.p.maj,
      Note: motifs.length ? pres + ' — ' + motifs.join(', ') : pres,
      ...surcharge,
    };
    Object.keys(o).forEach(k => { if (o[k] === undefined || o[k] === null || String(o[k]).trim() === '') delete o[k]; });
    if (x.a.cv) pourDrive.push({ cv: x.a.cv, Nom: o.Nom, Prenom: o.Prenom || '' });
    return o;
  });
  // Textes de l'Email 1 (v11.7, Julien 27/11/2026) : sous un profil qui les exige
  // (FT_WARMBLY_REQUIS=objet,accroche), chaque fiche avec email doit les porter, sinon l'e-mail
  // part sans objet (27 envois ainsi le 26-27/11/2026). Ils viennent de choix.json.
  const requis = (process.env.FT_WARMBLY_REQUIS || '').split(',').map(s => s.trim()).filter(Boolean)
    .map(s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase());
  const PLAFOND = { Objet: 40, Accroche: 160 };
  const fautes = [];
  for (const o of lot) {
    if (!o.Email) continue;
    for (const k of requis) {
      const v = String(o[k] || '').trim();
      if (!v) fautes.push(o.Nom + ' : ' + k + ' manquant');
      else if (/[{}]/.test(v)) fautes.push(o.Nom + ' : ' + k + ' contient une accolade');
      else if (PLAFOND[k] && v.length > PLAFOND[k]) fautes.push(o.Nom + ' : ' + k + ' de ' + v.length + ' caracteres (' + PLAFOND[k] + ' au plus)');
    }
  }
  // Textes de la sequence Warmbly de l'Ecole (v11.17, Julien 06/12/2026) : sans profil, chaque
  // fiche avec email porte Objet, Accroche et Relance. Le workflow n8n 43 les recopie dans
  // Warmbly et range le contact dans la campagne A, B ou C : le mail part sans relecture.
  // Lead douteux : « HorsCampagne » (motif) a la place des trois textes ; il reste hors campagne.
  if (!process.env.FT_PROJET) {
    const PLAFOND_ECOLE = { Objet: 40, Accroche: 320, Relance: 160 };
    for (const o of lot) {
      const hors = String(o.HorsCampagne || '').trim();
      delete o.HorsCampagne;
      const textes = Object.keys(PLAFOND_ECOLE).filter(k => String(o[k] || '').trim());
      if (hors) {
        if (textes.length) fautes.push(o.Nom + ' : HorsCampagne et ' + textes.join(', ') + ' ensemble (l un ou l autre)');
        o.Note = o.Note + ' — hors campagne : ' + hors;
        continue;
      }
      if (!o.Email) {
        if (textes.length) fautes.push(o.Nom + ' : ' + textes.join(', ') + ' sans email (a retirer)');
        continue;
      }
      for (const k of Object.keys(PLAFOND_ECOLE)) {
        const v = String(o[k] || '').trim();
        if (!v) fautes.push(o.Nom + ' : ' + k + ' manquant (ou HorsCampagne avec son motif)');
        else if (/[{}]/.test(v)) fautes.push(o.Nom + ' : ' + k + ' contient une accolade');
        else if (/[—–’‘“”\n]/.test(v)) fautes.push(o.Nom + ' : ' + k + ' contient un tiret long, une apostrophe ou un guillemet courbe, ou un saut de ligne');
        else if (/\b(cpf|financement|finance par)\b/i.test(v)) fautes.push(o.Nom + ' : ' + k + ' parle de financement');
        else if (v.length > PLAFOND_ECOLE[k]) fautes.push(o.Nom + ' : ' + k + ' de ' + v.length + ' caracteres (' + PLAFOND_ECOLE[k] + ' au plus)');
      }
    }
  }
  // Metier d'origine (v11.8, Julien 04/12/2026) : obligatoire pour l'Ecole (sans profil), sur
  // chaque fiche gardee ; trois cibles prioritaires, le reste en « Autre soin ou bien-etre ».
  if (!process.env.FT_PROJET) {
    for (const o of lot) {
      if (!o.Metier) fautes.push(o.Nom + ' : Metier manquant');
      else if (!METIERS.includes(o.Metier)) fautes.push(o.Nom + ' : Metier « ' + o.Metier + ' » hors liste (' + METIERS.join(', ') + ')');
    }
  } else lot.forEach(o => { delete o.Metier; });
  if (fautes.length) die('a completer dans choix.json, rien ecrit :\n  ' + fautes.join('\n  '));
  fs.writeFileSync(opt.sortie, JSON.stringify(lot, null, 1));
  console.log('lot ecrit : ' + lot.length + ' fiche(s), dont ' + lot.filter(o => o.Email).length + ' avec email et ' +
    lot.filter(o => o.Telephone).length + ' avec telephone -> ' + opt.sortie);
  if (!opt['sans-drive']) deposerSurDrive(pourDrive, opt.date);

  // Hors-cible : empreintes ajoutees ; un profil garde cette fois en est retire (choix corrige).
  const garde = new Set(Object.keys(choix));
  const nommes = r.filter(x => !x.p.anonyme);
  const aRetirer = new Set(nommes.filter(x => garde.has(String(x.p.pag))).map(x => empreinte(x.p.nom)));
  const aAjouter = nommes.filter(x => !garde.has(String(x.p.pag))).map(x => empreinte(x.p.nom));
  // v11.15 : un anonyme ecarte laisse l'empreinte de son texte de presentation (p: 1), meme calcul
  // que « notion.js situer » (120 premiers caracteres de la cle, 40 au moins). Sans elle, son CV
  // etait retelecharge a chaque lot (5 sur 5 le 05/12/2026). Texte trop court : rien n'est range.
  const clePres = x => cle(x.p.presentation).slice(0, 120);
  const presOk = x => clePres(x).length >= 40 && clePres(x) !== cle('Pas de texte de presentation');
  const anonymes = r.filter(x => x.p.anonyme && presOk(x));
  anonymes.filter(x => garde.has(String(x.p.pag))).forEach(x => aRetirer.add(empreinte(clePres(x))));
  const presAjoutees = anonymes.filter(x => !garde.has(String(x.p.pag))).map(x => empreinte(clePres(x)));
  let liste = [];
  try { liste = JSON.parse(fs.readFileSync(ECARTES, 'utf8')); } catch {}
  const limite = Date.now() - DUREE_ECARTE_J * 864e5;
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const parH = new Map(liste.filter(e => Date.parse(e.d) >= limite && !aRetirer.has(e.h)).map(e => [e.h, e]));
  aAjouter.forEach(h => parH.set(h, { h, d: aujourdhui }));
  presAjoutees.forEach(h => parH.set(h, { h, d: aujourdhui, p: 1 }));
  fs.mkdirSync(DOSSIER, { recursive: true });
  fs.writeFileSync(ECARTES, JSON.stringify([...parH.values()]));
  console.log('hors-cible ranges : ' + aAjouter.length + ' nomme(s), ' + presAjoutees.length + ' anonyme(s) par leur presentation (anonymes non ranges, texte trop court : ' +
    (r.filter(x => x.p.anonyme && !garde.has(String(x.p.pag))).length - presAjoutees.length) + ') ; liste : ' + parH.size + ' empreinte(s), ' + DUREE_ECARTE_J + ' jours au plus');
} else {
  die('commande inconnue. Voir l en-tete du script.');
}
