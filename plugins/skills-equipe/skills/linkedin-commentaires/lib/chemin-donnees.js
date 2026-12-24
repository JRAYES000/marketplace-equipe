'use strict';

/**
 * Dossier des donnees d'usage (.env, registres), hors du depot public.
 *
 * Le plugin s'execute depuis ~/.claude/plugins/cache/.../<version>/ : tout ce
 * qui est ecrit dans le dossier de la skill disparait a la version suivante,
 * et le quota de 5 par jour repartait de zero. Ordre : LINKEDIN_COMMENTAIRES_DOSSIER
 * s'il est defini, un fichier deja present dans la skill (clone de travail),
 * puis ~/.linkedin-commentaires.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const RACINE_SKILL = path.join(__dirname, '..');

function dossierUtilisateur() {
  return process.env.LINKEDIN_COMMENTAIRES_DOSSIER || path.join(os.homedir(), '.linkedin-commentaires');
}

function choisir(local, nomFichier) {
  const garderLocal = !process.env.LINKEDIN_COMMENTAIRES_DOSSIER && fs.existsSync(local);
  return garderLocal ? local : path.join(dossierUtilisateur(), nomFichier);
}

const cheminDonnees = (nomFichier) => choisir(path.join(RACINE_SKILL, 'data', nomFichier), nomFichier);
const cheminEnv = () => choisir(path.join(RACINE_SKILL, '.env'), '.env');

module.exports = { cheminDonnees, cheminEnv, dossierUtilisateur };
