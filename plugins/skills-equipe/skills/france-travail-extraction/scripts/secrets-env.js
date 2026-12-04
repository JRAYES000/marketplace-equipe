// Complete l'environnement avec le fichier ecrit par charger-secrets.sh (v9.2).
// Une variable deja presente dans l'environnement l'emporte toujours sur le fichier.
// Rien n'est jamais affiche. Le fichier part a la corbeille avec le lot (nettoyer-cv.sh).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

// v11.2 : un dossier par projet (FT_PROJET=mdc -> france-travail-extraction-mdc). File d'attente,
// hors-cible et telechargements ne se melangent plus entre deux bases Notion. Sans FT_PROJET :
// le dossier historique, celui de l'Ecole.
const PROJET = (process.env.FT_PROJET || '').toLowerCase();
if (PROJET && !/^[a-z0-9-]{1,30}$/.test(PROJET)) { console.error('ERREUR : FT_PROJET invalide (lettres, chiffres, tirets)'); process.exit(1); }
// v11.10 : dossier d'etat unique, dans le dossier personnel. %LOCALAPPDATA% ne l'etait pas : Claude
// Desktop (MSIX) le redirige vers son cache, la CLI non, et ecartes.json existait en deux copies qui
// divergeaient (939 et 926 empreintes le 04/12/2026). FT_DOSSIER impose un autre chemin.
const NOM = 'france-travail-extraction' + (PROJET ? '-' + PROJET : '');
const DOSSIER = process.env.FT_DOSSIER || path.join(os.homedir(), '.' + NOM);
// Reprise unique de l'ancien dossier : chaque fichier absent ici y est recopie, puis un temoin
// empeche de recommencer. Les deux copies du 04/12/2026 ont ete fusionnees a la main.
const ANCIEN = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, NOM) : '';
const TEMOIN = path.join(DOSSIER, '.repris-de-localappdata');
if (ANCIEN && !process.env.FT_DOSSIER && fs.existsSync(ANCIEN) && !fs.existsSync(TEMOIN)) {
  try {
    fs.mkdirSync(DOSSIER, { recursive: true });
    fs.cpSync(ANCIEN, DOSSIER, { recursive: true, force: false, errorOnExist: false });
    // ecartes.json deja present ici (charger-secrets.sh passe parfois avant) : union des empreintes.
    const lire = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return []; } };
    const parH = new Map();
    for (const e of [...lire(path.join(ANCIEN, 'ecartes.json')), ...lire(path.join(DOSSIER, 'ecartes.json'))]) {
      const x = parH.get(e.h); if (!x || e.d > x.d) parH.set(e.h, e);
    }
    if (parH.size) fs.writeFileSync(path.join(DOSSIER, 'ecartes.json'), JSON.stringify([...parH.values()]));
    fs.writeFileSync(TEMOIN, new Date().toISOString() + ' ' + ANCIEN + '\n');
    console.error('dossier d etat repris de ' + ANCIEN + ' vers ' + DOSSIER);
  } catch (e) { console.error('reprise de ' + ANCIEN + ' en echec : ' + e.message); }
}
const FICHIER = process.env.FT_SECRETS || path.join(DOSSIER, 'secrets.env');
try {
  for (const l of fs.readFileSync(FICHIER, 'utf8').split(/\r?\n/)) {
    const i = l.indexOf('=');
    if (i < 1) continue;
    const k = l.slice(0, i).trim();
    if (!process.env[k]) process.env[k] = l.slice(i + 1);
  }
} catch {}

module.exports = { DOSSIER, FICHIER, PROJET };
