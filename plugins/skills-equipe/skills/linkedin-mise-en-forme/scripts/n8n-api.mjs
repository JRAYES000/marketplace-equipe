// Lecture directe de la table n8n publications_linkedin (24/12/2026), pour `--n8n api` de
// controle-avant-publication.mjs : jusque-la, chaque session exportait la table a la main et lisait
// l'heure du serveur dans une commande a part. Lecture seule. La cle vient de N8N_API_KEY, sinon de
// ~/.ssh/n8n_api_key.txt ; elle n'est jamais affichee.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileDepuisN8n } from "../../../lib/file-n8n.mjs";

const TABLE = "https://n8n.claudeagency.fr/api/v1/data-tables/GCjlt3vNRlqbBfUB/rows";

function cleApi() {
  if (process.env.N8N_API_KEY) return process.env.N8N_API_KEY;
  try { return readFileSync(join(homedir(), ".ssh", "n8n_api_key.txt"), "utf8").trim(); }
  catch { throw new Error("clé n8n absente (N8N_API_KEY ou ~/.ssh/n8n_api_key.txt) : passer un export, --n8n <fichier.json>"); }
}

/** Toutes les lignes, page par page, et l'heure du serveur : { lignes, maintenant (ISO UTC) }. */
export async function lireTable({ cle = cleApi(), recuperer = fetch } = {}) {
  const lignes = [];
  let curseur = "", maintenant;
  do {
    const r = await recuperer(`${TABLE}?limit=250${curseur && `&cursor=${encodeURIComponent(curseur)}`}`, { headers: { "X-N8N-API-KEY": cle }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`n8n répond HTTP ${r.status}`);
    maintenant = new Date(r.headers.get("date") || Date.now()).toISOString();
    const page = await r.json();
    if (!Array.isArray(page.data)) throw new Error("réponse n8n sans liste de lignes");
    lignes.push(...page.data);
    curseur = page.nextCursor || "";
  } while (curseur);
  return { lignes, maintenant };
}

const ANNONCE = /^(annonce-mission|signal-linkedin)/;
const cleTexte = (s) => String(s || "").normalize("NFKC").normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 60);

/** Variété : les n derniers posts réellement publiés ou programmés du compte, avant le brouillon, du plus récent au
 * plus ancien. Les annonces de mission (structure imposée) sont exclues, comme dans controlerFins. `jour` : date du
 * brouillon (AAAA-MM-JJ) ; un brouillon déjà dans la table se compare à ceux d'avant lui. */
export function precedentsTable(lignes, { compte, corps, jour, n = 5 }) {
  const suivies = lignes.filter((l) => `julien-${String(l.compte || "").replace(/^julien-/, "")}` === compte
    && !ANNONCE.test(l.source || "") && !/^(💼 Mission|\**(Micro-mission|Mission (freelance|sprint)))/u.test(l.texte || ""));
  const posts = ["publie", "a_publier", "a_publier_commentaire"].flatMap((statut) => fileDepuisN8n(suivies, { statut }))
    .sort((a, b) => a.instant.localeCompare(b.instant));
  const moi = posts.findIndex((p) => cleTexte(p.texte) === cleTexte(corps));
  const avant = moi >= 0 ? posts.slice(0, moi) : jour ? posts.filter((p) => p.date <= jour) : posts;
  return avant.slice(-n).reverse();
}

/** Règle 1 : jours où les posts à venir, ajoutés à ceux déjà partis, dépassent le plafond du compte. */
export function depassementsAvecPublies(file, lignes, plafond) {
  // Seuls les deux comptes suivis : la table garde des lignes d'anciens comptes (mdc).
  const publies = fileDepuisN8n(lignes.filter((l) => /^(julien-)?(agency|partners)$/.test(l.compte)), { statut: "publie" });
  const constats = [];
  for (const k of new Set(file.map((p) => `${p.compte} ${p.date}`))) {
    const duJour = (l) => l.filter((p) => `${p.compte} ${p.date}` === k);
    const [aVenir, partis] = [duJour(file), duJour(publies)];
    if (partis.length && aVenir.length <= plafond && aVenir.length + partis.length > plafond) {
      constats.push({ regle: 1, ids: aVenir.map((p) => p.id), motif: `${aVenir.length + partis.length} posts le même jour (${k}), dont ${partis.length} déjà publié(s)`,
        preuve: [...partis, ...aVenir].map((p) => `${p.heure} « ${[...p.texte.split("\n")[0]].slice(0, 60).join("")} »`).join(" ; ") });
    }
  }
  return constats;
}
