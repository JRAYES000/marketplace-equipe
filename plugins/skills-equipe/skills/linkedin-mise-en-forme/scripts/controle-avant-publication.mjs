// Controle avant publication des regles de Julien du 14/10/2026 (voir regles-julien.mjs) :
// regle 1 (2 posts par jour et par compte au plus), 2 (« invente »), 4 (sujet repete sur 30
// jours ou le meme jour sur les deux comptes), 5 (lien dans le corps, precaution), plus les
// formules du moule de la regle 3. La regle 6 et le reste de la 3 se jugent a l'oeil.
//
//   node controle-avant-publication.mjs [options]
//     --n8n api               lit la table directement (n8n-api.mjs), avec l'heure du serveur, et compte aussi
//                             les posts deja publies du jour (regle 1).
//     --n8n <export.json>     file lue dans la table n8n publications_linkedin (reponse de get_data_table_rows,
//                             MCP n8n, table GCjlt3vNRlqbBfUB) : lignes a_publier, texte complet. Prioritaire sur --file.
//     --file <fichier>        ancienne file Buffer relevee (format de la routine 1 :
//                             « AAAA-MM-JJ HH:MM compte # F debut du texte ») ; defaut :
//                             <livrables>/linkedin/test-formats-2026-10/file-attente-buffer.txt
//     --dossier <dossier>     dossier linkedin/ des livrables (sinon LIVRABLES_LINKEDIN_DIR, sinon
//                             ~/OneDrive/Documents/GitHub/livrables-Claude-Agency/linkedin)
//     --annonces <dossier>    textes des annonces de mission (defaut : ../sortants/annonces-missions/v4)
//     --brouillon <fichier>   post a programmer, controle avec la file (exige --date et --heure ;
//                             compte deduit du nom a<N>/p<N>, sinon --compte)
//     --sujet "<libelle>"     sujet du brouillon (sinon registre sujets.csv, sinon frontmatter `sujet:`)
//     --registre <fichier>    registre des sujets (defaut : <dossier>/sujets.csv, « fichier;sujet »)
//     --maintenant <ISO UTC>  les posts deja partis sont ignores ; defaut : horloge UTC du poste.
//                             Pour une comparaison fiable, passer l'UTC lu sur un serveur
//                             (en-tete Date de https://n8n.claudeagency.fr).
//     --json                  sortie JSON (pour un rapport)
//
// Code de sortie : 0 si aucun constat, 1 sinon, 2 si la file est illisible.
// Le texte complet d'un post de la file est retrouve par son debut dans les .final.txt, sinon pris dans la
// table n8n (--n8n) ; avec l'ancienne file, un post introuvable n'est controle que sur son debut.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, basename, resolve, relative, sep } from "node:path";
import { lireCorpsFichier, compteDepuisNom } from "./precedent.mjs";
import { dossierLivrables } from "../../../lib/livrables.mjs";
import { lignesN8n, fileDepuisN8n } from "../../../lib/file-n8n.mjs";
import { lireTable, depassementsAvecPublies } from "./n8n-api.mjs";
import { controlerTexte, controlerFile, controlerFins, normaliser, JOURS_SANS_REPETITION, MAX_POSTS_PAR_JOUR } from "./regles-julien.mjs";

const brut = process.argv.slice(2);
const opt = {};
for (let i = 0; i < brut.length; i++) {
  if (brut[i] === "--json") opt.json = true;
  else if (brut[i].startsWith("--")) opt[brut[i].slice(2)] = brut[++i];
}
const dossier = resolve(opt.dossier || process.env.LIVRABLES_LINKEDIN_DIR || join(dossierLivrables(), "linkedin"));
const fichierFile = opt.n8n || opt.file || join(dossier, "test-formats-2026-10", "file-attente-buffer.txt");
const dossierAnnonces = opt.annonces || join(dossier, "..", "sortants", "annonces-missions", "v4");
let enDirect;
if (opt.n8n === "api") {
  try { enDirect = await lireTable(); }
  catch (e) { console.error(`ERREUR : table n8n illisible : ${e.message}`); process.exit(2); }
}
const maintenant = Date.parse(opt.maintenant || enDirect?.maintenant || new Date().toISOString());

// Heure de Paris -> instant UTC (gere l'heure d'ete sans dependance).
function parisVersUtc(date, heure) {
  const naif = Date.parse(`${date}T${heure}:00Z`);
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  const lu = (t) => { const p = Object.fromEntries(f.formatToParts(t).map((x) => [x.type, x.value])); return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`); };
  return naif - (lu(naif) - naif);
}

function lireFrontmatterSujet(chemin) {
  const t = readFileSync(chemin, "utf8").replace(/\r\n/g, "\n");
  if (!t.startsWith("---")) return undefined;
  const m = t.slice(0, t.indexOf("\n---", 3)).match(/^sujet\s*:\s*(.+)$/m);
  return m ? m[1].trim() : undefined;
}

// Registre des sujets (regle 4) : <dossier>/sujets.csv, une ligne « fichier;sujet », fichier relatif au
// dossier linkedin/ avec des / (ex. « 2026-10-20/p27.final.txt », « ../sortants/annonces-missions/v4/05.final.txt »).
// Le sujet se nomme court et stable (« facture electronique », « juger un prestataire IA ») : deux posts
// au meme libelle ont le meme sujet. Rien n'est ecrit dans les .final.txt, qui se collent dans Buffer.
// Un post sans fichier (post de Julien) s'etiquette par son creneau : « AAAA-MM-JJ HH:MM compte;sujet ».
const fichierRegistre = opt.registre || join(dossier, "sujets.csv");
const relatif = (chemin) => relative(dossier, chemin).split(sep).join("/");
// Type optionnel en fin de ligne : « fichier;sujet;type=annonce-mission » (les annonces de mission Partners
// sont exclues du controle des fins, voir controlerFins). Le type n'est jamais deduit du texte du post.
const registre = new Map();
const types = new Map();
if (existsSync(fichierRegistre)) {
  for (const l of readFileSync(fichierRegistre, "utf8").replace(/^﻿/, "").split(/\r?\n/)) {
    const i = l.indexOf(";");
    if (i > 0 && !l.startsWith("#") && !/^fichier;/i.test(l)) {
      const cle = l.slice(0, i).trim();
      const m = l.slice(i + 1).match(/^(.*?);\s*type=([a-z-]+)\s*$/);
      registre.set(cle, (m ? m[1] : l.slice(i + 1)).trim());
      if (m) types.set(cle, m[2]);
    }
  }
}

// Tous les textes connus : .final.txt des dossiers dates + annonces.
function indexerTextes() {
  const textes = [];
  const ajouter = (chemin, date) => textes.push({ chemin, date, texte: lireCorpsFichier(chemin), sujet: registre.get(relatif(chemin)) || lireFrontmatterSujet(chemin), type: types.get(relatif(chemin)) });
  if (existsSync(dossier)) for (const d of readdirSync(dossier)) {
    // Dossiers dates (posts) et dossiers de veille (« veille-AAAA-MM-JJ », posts recycles programmes).
    const date = (d.match(/^(?:veille-)?(\d{4}-\d{2}-\d{2})$/) || [])[1];
    if (!date || !statSync(join(dossier, d)).isDirectory()) continue;
    for (const f of readdirSync(join(dossier, d))) if (/\.final\.txt$/i.test(f)) ajouter(join(dossier, d, f), date);
  }
  // posts-nouveaux/ : « AAAA-MM-JJ-agency-q2.final.txt » (date du creneau dans le nom). Oublie jusqu'au 22/10/2026 :
  // ces posts n'etaient jamais retrouves dans la file, donc jamais compares entre eux (complet: false).
  const nouveaux = join(dossier, "posts-nouveaux");
  if (existsSync(nouveaux)) for (const f of readdirSync(nouveaux)) {
    const m = f.match(/^(\d{4}-\d{2}-\d{2})-.+\.final\.txt$/i);
    if (m) ajouter(join(nouveaux, f), m[1]);
  }
  if (existsSync(dossierAnnonces)) for (const f of readdirSync(dossierAnnonces)) if (/\.final\.txt$/i.test(f)) ajouter(join(dossierAnnonces, f), null);
  return textes;
}
const cleDebut = (s) => normaliser(s).replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
function retrouver(debut, textes) {
  const c = cleDebut(debut).slice(0, 60);
  if (c.length < 20) return null;
  const candidats = textes.filter((t) => cleDebut(t.texte.split("\n")[0]).startsWith(c) || cleDebut(t.texte.slice(0, 200)).startsWith(c));
  // Plusieurs versions (a30 et a30-court...) : la premiere trouvee, les autres signalees.
  return candidats.length ? { ...candidats[0], autres: candidats.slice(1).map((x) => x.chemin) } : null;
}

if (!enDirect && !existsSync(fichierFile)) { console.error(`ERREUR : file introuvable : ${fichierFile}`); process.exit(2); }
const textes = indexerTextes();
const LIGNE = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}) (julien-partners|julien-agency) # ([TICV]) (.+)$/;
const file = [];
// texteComplet : texte de la table n8n ; a defaut, seul le debut releve est controle.
const ajouterPost = (compte, date, heure, format, debut, texteComplet) => {
  const trouve = retrouver(debut, textes);
  file.push({ id: `${compte === "julien-agency" ? "A" : "P"} ${date} ${heure}`, compte, date, heure, format, debut,
    texte: trouve ? trouve.texte : texteComplet || debut, complet: !!trouve || !!texteComplet, type: trouve?.type, sujet: trouve?.sujet || registre.get(`${date} ${heure} ${compte}`), source: trouve ? trouve.chemin : null, autres: trouve?.autres || [] });
};
if (opt.n8n) {
  let posts;
  try { posts = fileDepuisN8n(enDirect ? enDirect.lignes : lignesN8n(JSON.parse(readFileSync(fichierFile, "utf8")))); }
  catch (e) { console.error(`ERREUR : export n8n illisible : ${e.message}`); process.exit(2); }
  for (const p of posts) if (Date.parse(p.instant) > maintenant) ajouterPost(p.compte, p.date, p.heure, p.format, p.texte.split("\n")[0], p.texte);
} else for (const l of readFileSync(fichierFile, "utf8").replace(/\r\n/g, "\n").split("\n")) {
  const m = l.match(LIGNE);
  if (!m) continue;
  const [, date, heure, compte, format, debut] = m;
  if (parisVersUtc(date, heure) <= maintenant) continue; // deja parti
  ajouterPost(compte, date, heure, format, debut, null);
}
if (opt.brouillon) {
  if (!opt.date || !opt.heure) { console.error("ERREUR : --brouillon exige --date AAAA-MM-JJ et --heure HH:MM (Paris)"); process.exit(2); }
  const compte = opt.compte || compteDepuisNom(opt.brouillon);
  const texte = lireCorpsFichier(opt.brouillon);
  file.push({ id: `BROUILLON ${basename(opt.brouillon)}`, compte, date: opt.date, heure: opt.heure, format: "?", debut: texte.split("\n")[0], texte,
    sujet: opt.sujet || registre.get(relatif(resolve(opt.brouillon))) || lireFrontmatterSujet(opt.brouillon), source: resolve(opt.brouillon), autres: [] });
}
// Historique : posts des dossiers dates dans les 30 jours avant aujourd'hui, hors posts de la file.
// Limite : un .final.txt retire avant publication y figure aussi ; chaque constat cite son fichier.
const aujourdhui = new Date(maintenant).toISOString().slice(0, 10);
const dansFile = new Set(file.map((p) => p.source).filter(Boolean));
const historique = textes.filter((t) => t.date && t.date < aujourdhui && (Date.parse(aujourdhui) - Date.parse(t.date)) / 86400000 <= JOURS_SANS_REPETITION && !dansFile.has(t.chemin) && compteDepuisNom(t.chemin))
  .map((t) => ({ id: `${basename(t.chemin)} (${t.date}, historique local)`, compte: compteDepuisNom(t.chemin), date: t.date, heure: "", texte: t.texte, sujet: t.sujet, type: t.type, debut: t.texte.split("\n")[0] }));

const parPost = file.map((p) => ({ ...p, constats: controlerTexte(p.texte) }));
// Un brouillon sans etiquette de sujet ne peut pas passer la regle 4 : c'est un constat, pas une info.
for (const p of parPost) if (p.id.startsWith("BROUILLON") && !p.sujet) p.constats.push({ regle: 4, motif: "sujet non étiqueté (option --sujet ou registre sujets.csv) : règle 4 non contrôlable", preuve: p.debut.slice(0, 100) });
const sansSujet = parPost.filter((p) => !p.sujet && !p.id.startsWith("BROUILLON"));
const constatsFile = [...controlerFile(file, { historique }), ...(enDirect ? depassementsAvecPublies(file, enDirect.lignes, MAX_POSTS_PAR_JOUR) : []), ...controlerFins(file, { historique })];
const total = parPost.reduce((n, p) => n + p.constats.length, 0) + constatsFile.length;

if (opt.json) {
  console.log(JSON.stringify({ maintenant: new Date(maintenant).toISOString(), file: fichierFile, registre: existsSync(fichierRegistre) ? fichierRegistre : null,
    posts: parPost.map(({ texte, ...r }) => ({ ...r, longueur: [...texte].length, finQuestion: /\?\s*$/.test(texte.trim()) })), constatsFile }, null, 2));
} else {
  console.log(`Contrôle des règles de Julien (14/10/2026) — file : ${enDirect ? "table n8n publications_linkedin, en direct" : fichierFile}`);
  console.log(`Posts à venir après ${new Date(maintenant).toISOString()} : ${file.length} ; historique local sur ${JOURS_SANS_REPETITION} jours : ${historique.length}`);
  if (!existsSync(dossier)) console.log(`AVERTISSEMENT : dossier des livrables introuvable (${dossier}) : sujets et fins des posts passés non contrôlés (règle 4)`);
  for (const p of parPost) {
    const src = p.source ? basename(p.source) : p.complet ? "texte de la table n8n" : "texte complet introuvable (post de Julien ?) : début seul contrôlé";
    for (const c of p.constats) console.log(`ALERTE règle ${c.regle} : ${p.id} [${src}] ${c.motif} -- « ${c.preuve} »`);
  }
  for (const c of constatsFile) console.log(`ALERTE règle ${c.regle} : ${c.motif} -- ${c.preuve}`);
  if (sansSujet.length) console.log(`INFO règle 4 : ${sansSujet.length} post(s) de la file sans étiquette de sujet (registre ${fichierRegistre}) : contrôlés par similarité de mots seulement, à confirmer à l'oeil.`);
  console.log(`\n${total} constat(s). Règles 3 (hors formules) et 6 : à juger à l'oeil.`);
}
process.exit(total ? 1 : 0);
