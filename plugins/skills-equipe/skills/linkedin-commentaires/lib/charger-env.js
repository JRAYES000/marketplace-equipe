'use strict';

/**
 * Charge le .env local de CETTE skill dans process.env, au demarrage.
 * Mecanisme minimal (24-25/09/2026) :
 * pas de dependance dotenv (voir package.json), lecture minimale, jamais de
 * valeur affichee ni ecrite ailleurs, jamais d'ecrasement d'une variable deja
 * definie dans l'environnement (priorite a l'environnement reel sur le
 * fichier local).
 */
const fs = require('fs');
const { cheminEnv } = require('./chemin-donnees');

function chargerEnvLocal() {
  const chemin = cheminEnv();
  if (!fs.existsSync(chemin)) return;
  // Coupe sur \r?\n (pas seulement \n) : un .env avec fins de ligne Windows
  // (CRLF) laissait un \r final colle a la valeur, invisible pour ".*$" en
  // JS -- piege trouve le 25/09/2026.
  for (const ligne of fs.readFileSync(chemin, 'utf-8').split(/\r?\n/)) {
    const m = ligne.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

module.exports = { chargerEnvLocal };
