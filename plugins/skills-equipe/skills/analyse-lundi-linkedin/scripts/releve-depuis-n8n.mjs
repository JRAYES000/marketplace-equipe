#!/usr/bin/env node
// Relevé du lundi : table n8n stats_linkedin (workflow 39) → releve-buffer-AAAA-MM-JJ.csv dans le dossier du test.
//   node releve-depuis-n8n.mjs --entree api [--tous | --date AAAA-MM-JJ] [--sortie dossier] [--a-blanc]
//   node releve-depuis-n8n.mjs --entree stats.json [--publications publications.json] [mêmes options]
// api : lit les tables stats_linkedin et publications_linkedin en direct (lib/n8n-api.mjs).
// stats.json, publications.json : réponse(s) de get_data_table_rows (MCP n8n), enregistrée(s) telle(s) quelle(s).
// --tous : un fichier par relevé de la table qui n'est pas encore dans le dossier (lundis sautés).
// Avec les publications : notre premier commentaire est retiré du compte et les posts jamais relevés sont listés.
// N'écrase jamais un relevé existant. Pas d'impressions : colonnes vides (aucune source automatique).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOSSIER_TEST, aideSiDemandee, lireArguments } from './lib/chemins.mjs';
import { lireTable } from './lib/n8n-api.mjs';
import { absentsDuReleve, convertirStatsN8n, joursDeReleve, lignesDe, postsAvecNotreCommentaire } from './lib/releve-n8n.mjs';

const USAGE = 'Usage : node releve-depuis-n8n.mjs --entree api|stats.json [--publications publications.json] [--tous | --date AAAA-MM-JJ] [--sortie dossier] [--a-blanc]';
aideSiDemandee(process.argv.slice(2), USAGE);
const a = lireArguments(process.argv.slice(2));
if (!a.entree || a.entree === true) {
  console.error(USAGE);
  process.exit(2);
}
try {
  const lireFichier = (f) => lignesDe(JSON.parse(readFileSync(f, 'utf8')));
  const direct = a.entree === 'api';
  const [lignes, publications] = direct
    ? await Promise.all([lireTable('stats'), lireTable('publications')])
    : [lireFichier(a.entree), a.publications && a.publications !== true ? lireFichier(a.publications) : null];
  const notreCommentaire = publications ? postsAvecNotreCommentaire(publications) : new Set();
  const dossier = a.sortie && a.sortie !== true ? a.sortie : DOSSIER_TEST;
  const jours = a.tous ? joursDeReleve(lignes) : [a.date || null];
  if (!jours.length) throw new Error('Aucune ligne stats_linkedin avec releve_le : rien à convertir.');
  for (const jour of jours) {
    const { date, csv, n, corriges } = convertirStatsN8n(lignes, { date: jour, notreCommentaire });
    const fichier = join(dossier, `releve-buffer-${date}.csv`);
    const bilan = `${n} post(s), relevé du ${date}${publications ? `, notre premier commentaire retiré sur ${corriges}` : ''} → ${fichier}`;
    if (a['a-blanc']) {
      process.stdout.write(csv);
      console.error(`${bilan} (rien écrit)`);
    } else if (existsSync(fichier)) {
      if (!a.tous) throw new Error(`${fichier} existe déjà : un relevé ne s'écrase jamais. Le renommer à la main ou passer --date.`);
      console.log(`Déjà là : ${fichier}`);
    } else {
      mkdirSync(dossier, { recursive: true });
      writeFileSync(fichier, csv);
      console.log(bilan);
    }
  }
  if (a.tous) console.error(`Dernier relevé de la table : ${jours.at(-1)}`);
  if (publications) {
    const { aReprendre, tropAnciens } = absentsDuReleve(publications, lignes);
    console.error(`Posts publiés absents du relevé : ${aReprendre.length}`);
    for (const p of aReprendre) console.error(`  ${p.compte} ${p.publie_le.slice(0, 10)} ${p.format} ${p.post_url || p.post_id}`);
    if (tropAnciens.length) console.error(`  et ${tropAnciens.length} de plus de 28 jours, que le workflow 39 ne relira plus : ${tropAnciens.map((p) => `${p.compte} ${p.publie_le.slice(0, 10)}`).join(', ')}`);
  } else {
    console.error('Sans --publications : notre premier commentaire reste compté et les posts absents du relevé ne sont pas cherchés.');
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
