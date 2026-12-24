// Lecture directe des tables n8n (GET seulement), pour `--entree api` de releve-depuis-n8n.mjs et file-depuis-n8n.mjs :
// aucune ligne à recopier dans un fichier. La clé vient de N8N_API_KEY, sinon de ~/.ssh/n8n_api_key.txt ; jamais affichée.
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const TABLES = { stats: 'gjmnMzoFEmbefCtE', publications: 'GCjlt3vNRlqbBfUB' };

function cleApi() {
  if (process.env.N8N_API_KEY) return process.env.N8N_API_KEY;
  try {
    return readFileSync(join(homedir(), '.ssh', 'n8n_api_key.txt'), 'utf8').trim();
  } catch {
    throw new Error('Clé n8n absente (N8N_API_KEY ou ~/.ssh/n8n_api_key.txt) : enregistrer la réponse du MCP n8n et passer --entree fichier.json.');
  }
}

/** Toutes les lignes d'une table (`stats` ou `publications`), page par page. */
export async function lireTable(nom, { cle = cleApi(), recuperer = fetch } = {}) {
  const lignes = [];
  let curseur = '';
  do {
    const suite = curseur ? `&cursor=${encodeURIComponent(curseur)}` : '';
    const r = await recuperer(`https://n8n.claudeagency.fr/api/v1/data-tables/${TABLES[nom]}/rows?limit=250${suite}`, {
      headers: { 'X-N8N-API-KEY': cle }, signal: AbortSignal.timeout(30000),
    });
    if (!r.ok) throw new Error(`n8n répond HTTP ${r.status} pour la table ${nom}.`);
    const page = await r.json();
    if (!Array.isArray(page.data)) throw new Error(`Réponse n8n sans liste de lignes (table ${nom}).`);
    lignes.push(...page.data);
    curseur = page.nextCursor || '';
  } while (curseur);
  return lignes;
}
