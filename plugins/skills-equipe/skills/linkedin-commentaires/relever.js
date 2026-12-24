#!/usr/bin/env node
'use strict';

/**
 * Relevé des posts récents des comptes cibles par GetAnyAPI (24/12/2026) : le jeton Apify est révoqué, et
 * l'activité de 16 profils ne se parcourt pas dans le navigateur connecté au compte de Julien. L'appel vient
 * de linkedin-veille-virale/relever.js. Lecture seule, rien n'est écrit.
 *
 *   node relever.js [compte] [--cle <fichier>]     compte par défaut : julien-agency ; sinon ANYAPI_KEY
 *
 * Code de sortie : 0 si au moins un compte est lu, 1 sinon.
 */
const fs = require('fs');
const { releverPosts, identifiantDe } = require('../linkedin-veille-virale/relever');
const { chargerEnvLocal } = require('./lib/charger-env');
const { trierPosts } = require('./lib/trouver-posts');
const {
  filtrerPostsFrais, genererRepliAucunCandidat, normaliserAuteurCible, validerCanalPublicationReel, dateJourISO,
  FRAICHEUR_MAX_HEURES, QUOTA_MAX_PAR_JOUR,
} = require('./lib/planifier-commentaires');
const { chargerRegistre, entreesDuJour, normaliserCompte } = require('./lib/registre');
const reglages = require('./reglages-comptes.json');

const NB_AFFICHES = 8;
const ageHeures = (post, maintenant) => (maintenant - new Date(post.postedAt)) / 3600000;

/** L'identifiant LinkedIn à 19 chiffres contient l'instant exact du post ; la date du fournisseur sert de repli. */
function dateExacte(post) {
  return /^\d{19}$/.test(post.id) ? new Date(Number(BigInt(post.id) >> 22n)).toISOString() : post.postedAt;
}

/** Candidats du plus récent au plus ancien, un par personne. Aucun sous 4 h : le plus récent de moins de 48 h. */
function choisirCandidats(posts, { maintenant = new Date(), dejaPris = [], maxCommentaires } = {}) {
  const vus = new Set(dejaPris.map(normaliserAuteurCible));
  const tries = trierPosts(posts, { maxCommentaires }).filter((p) => !/groupPost/i.test(p.url || '')).filter((p) => {
    const auteur = normaliserAuteurCible(p.authorName);
    if (ageHeures(p, maintenant) < 0 || vus.has(auteur)) return false;
    vus.add(auteur);
    return true;
  });
  const frais = filtrerPostsFrais(tries, maintenant);
  if (frais.length) return { frais: true, candidats: frais };
  return { frais: false, candidats: tries.filter((p) => ageHeures(p, maintenant) <= FRAICHEUR_MAX_HEURES).slice(0, 1) };
}

async function main() {
  chargerEnvLocal();
  const args = process.argv.slice(2);
  const iCle = args.indexOf('--cle');
  const fichierCle = iCle >= 0 ? args.splice(iCle, 2)[1] : null;
  const inconnue = args.find((a) => a.startsWith('-'));
  if (inconnue) throw new Error(`option inconnue ${inconnue}. Usage : node relever.js [compte] [--cle <fichier>]`);
  const compte = normaliserCompte(args[0] || 'julien-agency');
  validerCanalPublicationReel(compte, reglages);
  const cle = (fichierCle ? fs.readFileSync(fichierCle, 'utf8') : process.env.ANYAPI_KEY || '').trim();
  if (!cle) throw new Error('clé GetAnyAPI absente : --cle <fichier>, ou ANYAPI_KEY.');

  const maintenant = new Date();
  const dejaPris = entreesDuJour(chargerRegistre(), compte, dateJourISO(maintenant)).map((e) => e.auteurCible);
  if (dejaPris.length >= QUOTA_MAX_PAR_JOUR) return console.log(`Quota du jour atteint (${dejaPris.length}/${QUOTA_MAX_PAR_JOUR}) : rien à relever.`);

  const { comptes_cibles: urls, seuil_max_commentaires: maxCommentaires } = reglages[compte];
  const releve = await releverPosts(urls, { cle });
  console.log(`${releve.nbLus}/${urls.length} comptes lus, ${releve.cout.toFixed(3).replace('.', ',')} $. Quota du jour : ${dejaPris.length}/${QUOTA_MAX_PAR_JOUR} sur ce poste.`);
  for (const e of releve.echecs) console.log(`Compte non lu : ${e}`);
  if (releve.nbLus === 0) { process.exitCode = 1; return undefined; }

  const posts = releve.posts.map((p) => ({ ...p, postedAt: dateExacte(p) }));
  const { frais, candidats } = choisirCandidats(posts, { maintenant, dejaPris, maxCommentaires });
  if (!frais) {
    const nonLus = new Set(releve.echecs.map((e) => e.split(' : ')[0]));
    const derniers = urls.filter((u) => !nonLus.has(identifiantDe(u))).map((url) => {
      const [dernier] = posts.filter((p) => p.authorPublicIdentifier === identifiantDe(url)).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
      return { compte, nom: (dernier && dernier.authorName) || identifiantDe(url), url, postedAt: dernier ? dernier.postedAt : null };
    });
    const constat = genererRepliAucunCandidat(derniers, maintenant);
    console.log(candidats.length ? 'Aucun post de moins de 4 h : voici le plus récent de moins de 48 h, à signaler comme tel.' : 'Aucun post commentable de moins de 48 h : rien à proposer aujourd\'hui.');
    console.log(`Dernier post par compte : ${constat.comptes.map((c) => `${c.nom} (${c.ageJours === null ? 'aucun' : `${c.ageJours.toFixed(1)} j`})`).join(', ')}.\n${constat.recommandation}`);
  }
  for (const p of candidats.slice(0, NB_AFFICHES)) {
    console.log(`\n--- ${p.authorName} · ${ageHeures(p, maintenant).toFixed(1)} h · ${p.commentsCount} commentaire(s) · postedAt ${p.postedAt}${p.sansMedia ? ' · texte seul ou carrousel' : ''}\n${p.url}\n${p.text.slice(0, 1500)}`);
  }
  if (candidats.length > NB_AFFICHES) console.log(`\n${candidats.length - NB_AFFICHES} autre(s) candidat(s) plus ancien(s) non affiché(s).`);
  return undefined;
}

if (require.main === module) {
  main().catch((e) => { console.error(`ERREUR : ${e.message}`); process.exitCode = 1; });
}

module.exports = { choisirCandidats, dateExacte };
