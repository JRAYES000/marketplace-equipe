#!/usr/bin/env node
// Génère calendrier.json (32 créneaux) à partir d'un fichier de configuration.
//   node generer-calendrier.mjs --config plan-config.json [--sortie calendrier.json] [--ecraser]
// Refuse d'écraser un calendrier existant : celui du test d'octobre a été relevé dans la file, pas généré.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { genererCalendrier } from './lib/calendrier.mjs';
import { DOSSIER_TEST, aideSiDemandee, lireArguments } from './lib/chemins.mjs';

aideSiDemandee(process.argv.slice(2), 'Usage : node generer-calendrier.mjs [--config plan-config.json] [--sortie calendrier.json] [--ecraser]');
const a = lireArguments(process.argv.slice(2));
const sortie = a.sortie || join(DOSSIER_TEST, 'calendrier.json');
if (existsSync(sortie) && !a.ecraser) {
  console.error(`${sortie} existe déjà : rien écrit. Passer --sortie autre.json, ou --ecraser pour le remplacer.`);
  process.exit(1);
}
const config = JSON.parse(readFileSync(a.config || join(DOSSIER_TEST, 'plan-config.json'), 'utf8'));
const calendrier = genererCalendrier(config);
writeFileSync(sortie, JSON.stringify(calendrier, null, 2) + '\n');
console.log(`${calendrier.creneaux.length} créneaux écrits dans ${sortie}`);
