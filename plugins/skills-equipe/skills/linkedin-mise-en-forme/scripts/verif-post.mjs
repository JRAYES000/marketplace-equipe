// Controle de forme d'un post LinkedIn de Julien, deux comptes confondus.
// Reecrit le 2026-09-18 : la version precedente a quitte ~/.claude/skills/ en cours de
// session, et il n'en subsistait qu'une copie dans un dossier de transit que le prochain
// nettoyage effacera (AppData/Local/Temp/skill-stage/). Relue depuis, elle portait deux
// criteres devenus faux — une fourchette de 900-1300 caracteres abandonnee le 09/09 au
// profit de 1300-1900, et un refus du lien dans le corps que la consigne de Julien du
// 03/09 impose au contraire. Les deux sont corriges ici.
//
// Recoupe le 2026-09-22 contre les 3 posts de veille deja publies : la mesure du gras
// deja converti manquait une des deux polices "gras" Unicode reellement en usage dans le
// depot, et trois criteres mecanisables manquaient (police de gras, formulations
// interdites, accroche degeneree) -- voir lib.mjs pour le detail et les mesures. Le
// coeur de la logique vit desormais dans lib.mjs (fonctions pures, testees par
// test/verif-post.test.mjs) ; ce fichier reste le seul point d'entree CLI, chemins et
// usage inchanges.
//
//   node verif-post.mjs gras "Trois mois pour rien"     -> le segment en gras Unicode
//   node verif-post.mjs verif "C:/chemin/a6.final.txt" [options]
//       -> les criteres, code 1 si un echoue. Le post precedent du MEME compte est trouve
//          tout seul (voir precedent.mjs : .final.txt le plus recent du compte dans
//          livrables-Claude-Agency/linkedin/). Sans
//          post precedent : un AVERTISSEMENT, jamais un echec (regle du 30/09/2026).
//   options : --precedent <fichier>  post precedent donne a la main (prioritaire)
//             --compte <julien-agency|julien-partners>  sinon deduit du nom a<N>/p<N>.final.txt
//             --dossier <dossier>    dossier des livrables (sinon LIVRABLES_LINKEDIN_DIR, sinon
//                                    ~/OneDrive/Documents/GitHub/livrables-Claude-Agency/linkedin)
//             --sans-precedent       ne mesure pas la regle de variete
//             --n8n api              variete contre les posts reellement publies ou programmes (table n8n), et non
//                                    contre les fichiers, dont certains n'ont jamais ete programmes. Table
//                                    illisible : avertissement, puis les fichiers.
//             --offre <url>             exception « offre » : les chiffres de la page d'offre citee ne demandent
//                                    pas de « (source : ...) » ; exige la ligne « Page d'offre : <url> » dans le
//                                    .md voisin du brouillon (voir controlerOffre)
//             --noms-propres <fichier>  noms propres a chiffre exemptes du critere « aucun
//                                    chiffre sans source » (sinon <LIVRABLES_LINKEDIN_DIR ou
//                                    dossier par defaut ci-dessus>/noms-propres-autorises.txt)
//   (un second chemin positionnel reste accepte comme --precedent, comme avant le 30/09)
//
// Le brouillon se donne en markdown (**ainsi**) ou deja converti en gras Unicode : les
// deux formes comptent. Chemins en C:/... — node ne resout pas la forme /c/Users/...
import { readFileSync, existsSync } from "node:fs";
import { basename, join } from "node:path";
import { enGras, ACCENTUE, verifierTexte, lireNomsPropres, controlerOffre, LIMITES_PAR_COMPTE } from "./lib.mjs";
import { lireCorpsFichier, resoudrePrecedent, compteDepuisNom } from "./precedent.mjs";
import { dossierLivrables } from "../../../lib/livrables.mjs";
import { lireTable, precedentsTable } from "./n8n-api.mjs";

const OPTIONS_AVEC_VALEUR = ["--precedent", "--compte", "--dossier", "--noms-propres", "--offre", "--n8n"];
const brut = process.argv.slice(2);
const options = {};
const positionnels = [];
for (let i = 0; i < brut.length; i++) {
  if (OPTIONS_AVEC_VALEUR.includes(brut[i])) options[brut[i].slice(2)] = brut[++i];
  else if (brut[i] === "--sans-precedent") options.sansPrecedent = true;
  else positionnels.push(brut[i]);
}
const [action, arg, precedentPositionnel] = positionnels;

if (action === "gras") {
  if (!arg) { console.error("usage : verif-post.mjs gras \"segment sans accent\""); process.exit(1); }
  const faute = [...arg].find((c) => ACCENTUE.test(c));
  if (faute) {
    console.error(`REFUSE : « ${faute} » est accentue, le gras Unicode n'a pas cette lettre.`);
    console.error("Reformuler le segment jusqu'a en trouver un sans accent.");
    process.exit(1);
  }
  console.log(enGras(arg));
  process.exit(0);
}

if (action !== "verif" || !arg) {
  console.error("usage : verif-post.mjs gras \"segment\" | verif \"chemin/brouillon.txt\" [--precedent f] [--compte c] [--dossier d] [--sans-precedent]");
  process.exit(1);
}

// Exception « offre » (21/10/2026) : --offre <url de la page d'offre> n'est accordee que si le .md voisin du
// brouillon (meme nom, .final.txt -> .md) contient la ligne « Page d'offre : <url> » et que l'URL est une page
// d'aiskills-agency.fr. Un post sans cette ligne, ou sans --offre, garde le critere « aucun chiffre sans source ».
let offre;
if (options.offre) {
  const refus = controlerOffre(arg, options.offre);
  if (refus) {
    console.error(`REFUSE : exception « offre » non applicable : ${refus}`);
    process.exit(1);
  }
  offre = options.offre;
  console.log(`Exception « offre » accordee : page ${offre}`);
}

const corps = lireCorpsFichier(arg);

let precedent;
let precedents;
if (options.n8n && options.n8n !== "api") { console.error("usage : --n8n api"); process.exit(1); }
async function precedentsEnDirect() {
  const compte = options.compte || compteDepuisNom(arg);
  if (!compte) return [];
  try {
    const { lignes } = await lireTable();
    return precedentsTable(lignes, { compte, corps, jour: basename(arg).match(/^\d{4}-\d{2}-\d{2}/)?.[0] });
  } catch (e) {
    console.log(`AVERTISSEMENT : table n8n illisible (${e.message}) : variete mesuree sur les fichiers`);
    return [];
  }
}
const aLaMain = options.precedent || precedentPositionnel;
if (aLaMain) {
  precedent = lireCorpsFichier(aLaMain);
  console.log(`Post precedent (donne a la main) : ${aLaMain}`);
} else if (!options.sansPrecedent) {
  const directs = options.n8n ? await precedentsEnDirect() : [];
  if (directs.length) {
    precedents = directs.map((p) => p.texte);
    precedent = precedents[0];
    console.log(`Posts compares (${directs.length}, table n8n) : ${directs.map((p) => `${p.date} ${p.heure} « ${[...p.texte.split("\n")[0]].slice(0, 50).join("")} »`).join(" ; ")}`);
  }
}
if (!aLaMain && !options.sansPrecedent && precedent === undefined) {
  const r = await resoudrePrecedent({
    brouillon: arg, compte: options.compte, dossier: options.dossier,
  });
  if (r.texte !== undefined) {
    precedent = r.texte;
    precedents = r.textes;
    console.log(`Post precedent : ${r.source}`);
    if (r.textes.length > 1) console.log(`Posts compares (${r.textes.length}) : ${r.sources.map((x) => basename(x)).join(", ")}`);
  }
  else console.log(`AVERTISSEMENT : ${r.avertissement}`);
}

// Liste des noms propres a chiffre (« OPCO 2i ») : fichier des livrables, independant de
// --dossier (qui peut pointer vers une copie des posts precedents).
const fichierNoms = options["noms-propres"] || join(process.env.LIVRABLES_LINKEDIN_DIR || join(dossierLivrables(), "linkedin"), "noms-propres-autorises.txt");
const nomsPropres = lireNomsPropres(fichierNoms);
console.log(`Noms propres autorises (${nomsPropres.length}) : ${nomsPropres.length ? nomsPropres.join(", ") : "aucun"} -- ${existsSync(fichierNoms) ? fichierNoms : "fichier absent : " + fichierNoms}`);

const compteMesure = options.compte || compteDepuisNom(arg);
const limites = LIMITES_PAR_COMPTE[compteMesure];
const { resultats, passes, total } = verifierTexte(corps, { ...(precedent !== undefined ? { precedent, precedents } : {}), nomsPropres, ...(offre ? { offre } : {}), ...(limites ? { limites } : {}) });
for (const r of resultats) console.log(`${r.bon ? "OK   " : "ECHEC"} ${r.nom.padEnd(38)} ${r.detail}`);
console.log(`\n${passes}/${total} criteres passes`);
process.exit(passes === total ? 0 : 1);
