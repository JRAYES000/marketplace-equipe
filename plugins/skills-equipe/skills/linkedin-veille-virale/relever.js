#!/usr/bin/env node
'use strict';

/**
 * Relevé réel de la veille (24/12/2026) : posts des comptes suivis par GetAnyAPI, tri de
 * lib/veille.js inchangé, plus le ratio de chaque post à la médiane de son auteur, et lecture
 * de la table n8n (posts source déjà traités, quota de la semaine). Ne publie et n'écrit rien en ligne.
 *
 *   node relever.js [compte]      compte par défaut : julien-agency
 *     --cle <fichier>    fichier qui contient la clé GetAnyAPI (sinon ANYAPI_KEY, environnement ou .env)
 *     --abonnes          rafraîchit abonnes-comptes.json au lieu de relever les posts
 *     --sans-n8n         ne lit pas la table n8n
 *     --quota            lit seulement la table n8n : quota et posts de veille à venir. Sans clé, gratuit.
 *
 * Code de sortie : 0 si au moins un compte est lu (--quota : si la table est lue), 1 sinon.
 */
const fs = require('fs');
const path = require('path');
const { chargerEnvLocal } = require('./lib/charger-env');
const { trierPosts } = require('./lib/veille');
const { debutSemaineISO, normaliserCompte } = require('./lib/registre');
const { QUOTA_MAX_PAR_SEMAINE } = require('./lib/planifier-veille');
const reglages = require('./reglages-comptes.json');
const reglageScore = require('./reglage-score.json');

const API = 'https://api.getanyapi.com/v1/run/';
// Plafond par appel : au-delà du prix courant, sous le prix de la source de repli la plus chère.
const POSTS = { route: 'linkedin.profile_posts_full', plafond: 0.006 };
const PROFIL = { route: 'linkedin.profile_thin', plafond: 0.0013 };
const EN_PARALLELE = 6;
const NB_TEXTES = 6;
const JOUR_MS = 86400000;
// Statuts qui ne comptent pas dans le quota : même liste que l'agent veille_virale de Cadence.
const INACTIFS = new Set(['annule', 'idee', 'idee_supprimee', 'supprime_test', 'erreur', 'erreur_signalee']);
const FICHIER_ABONNES = path.join(__dirname, 'abonnes-comptes.json');

const identifiantDe = (url) => (String(url).match(/\/in\/([^/?#]+)/) || [])[1];

/** Post GetAnyAPI -> forme attendue par trierPosts. L'auteur est le compte demandé, pas celui d'un repost. */
function normaliser(brut, identifiant) {
  const e = brut.engagement || {};
  return {
    id: String(brut.id),
    authorName: brut.author && brut.author.name,
    authorPublicIdentifier: identifiant,
    url: brut.url,
    text: brut.text || '',
    postedAt: new Date(brut.createdUtc * 1000).toISOString(),
    reactionsCount: e.reactions ?? 0,
    commentsCount: e.comments ?? 0,
    sharesCount: e.reposts ?? 0,
    // GetAnyAPI ne signale pas un document : sans autre média, carrousel et texte seul se ressemblent.
    sansMedia: !(brut.images && brut.images.length) && !brut.videoUrl && !brut.articleUrl && !brut.repostId,
  };
}

const poids = (p, c) => p.reactionsCount * c.reactions + p.commentsCount * c.commentaires + p.sharesCount * c.partages;

/** Engagement du post / médiane des autres posts du même auteur, vieux de 2 jours au moins. null sous 10 posts. */
function ratioAuteur(post, posts, { coefficients, maintenant = new Date() }) {
  const autres = posts
    .filter((p) => p.authorPublicIdentifier === post.authorPublicIdentifier && p.id !== post.id && maintenant - new Date(p.postedAt) >= 2 * JOUR_MS)
    .map((p) => poids(p, coefficients)).sort((a, b) => a - b);
  if (autres.length < 10) return null;
  const m = autres.length >> 1;
  const mediane = autres.length % 2 ? autres[m] : (autres[m - 1] + autres[m]) / 2;
  return mediane > 0 ? poids(post, coefficients) / mediane : null;
}

const jourParis = (iso) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date(iso));

/** Table publications_linkedin -> sources déjà traitées et nombre de posts de veille par semaine (lundi). */
function lireVeille(lignes, compte) {
  const veille = lignes.filter((l) => /^(agent|linkedin)-veille-virale/.test(l.source || ''));
  const semaines = {}, actifs = [];
  for (const l of veille) {
    if (`julien-${String(l.compte).replace(/^julien-/, '')}` !== compte || INACTIFS.has(l.statut) || !l.publier_le) continue;
    const lundi = debutSemaineISO(jourParis(l.publier_le));
    semaines[lundi] = (semaines[lundi] || 0) + 1;
    actifs.push({ jour: jourParis(l.publier_le), statut: l.statut, source: l.source });
  }
  return { sources: veille.map((l) => l.source).join(' '), semaines, actifs };
}

async function appeler({ route, plafond }, corps, { cle, recuperer = fetch }) {
  for (let essai = 0; ; essai++) {
    const r = await recuperer(`${API}${route}?max_cost_usd=${plafond}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(corps),
      signal: AbortSignal.timeout(60000),
    });
    if (r.ok) {
      const d = await r.json();
      return { donnees: d.output && d.output.data, cout: d.costUsd || 0 };
    }
    if (essai > 0 || (r.status !== 429 && r.status < 500)) throw new Error(`HTTP ${r.status} ${(await r.text()).slice(0, 160)}`);
    await new Promise((f) => setTimeout(f, 1500));
  }
}

/** Un appel par profil, 6 à la fois. Un échec est rendu avec son compte, jamais avalé. */
async function parCompte(urls, api, corps, options) {
  const lus = [], echecs = [];
  let cout = 0;
  const file = [...urls];
  await Promise.all(Array.from({ length: EN_PARALLELE }, async () => {
    for (let url; (url = file.shift()); ) {
      const identifiant = identifiantDe(url);
      try {
        const r = await appeler(api, { url, ...corps }, options);
        cout += r.cout;
        if (!r.donnees) throw new Error('profil introuvable ou réponse vide');
        lus.push({ identifiant, donnees: r.donnees });
      } catch (e) { echecs.push(`${identifiant} : ${e.message}`); }
    }
  }));
  return { lus, echecs, cout };
}

async function releverPosts(urls, options) {
  const r = await parCompte(urls, POSTS, { limit: 50, includeReposts: false }, options);
  const posts = r.lus.flatMap(({ identifiant, donnees }) => (donnees.items || []).filter((i) => i && i.id && i.createdUtc).map((i) => normaliser(i, identifiant)));
  return { posts, nbLus: r.lus.length, echecs: r.echecs, cout: r.cout };
}

function trierReleve(posts, { abonnes, sources = '', maintenant = new Date() }) {
  const { coefficients, seuil_score: seuilScore, fenetre_jours: fenetreJours } = reglageScore;
  const retenus = trierPosts(posts, { seuilScore, coefficients, fenetreJours, abonnesParIdentifiant: abonnes, maintenant })
    .map((p) => ({ ...p, ratio: ratioAuteur(p, posts, { coefficients, maintenant }) }));
  return { nouveaux: retenus.filter((p) => !sources.includes(p.id)), dejaTraites: retenus.filter((p) => sources.includes(p.id)).length };
}

const nombre = (n, d) => (n === null ? '?' : n.toFixed(d).replace('.', ','));

function afficher(nouveaux) {
  console.log('\nscore | ratio auteur | réactions/commentaires/partages | date | auteur | id');
  for (const p of nouveaux) {
    console.log(`${nombre(p.score, 4)} | ${nombre(p.ratio, 1)} | ${p.reactionsCount}/${p.commentsCount}/${p.sharesCount} | ${p.postedAt.slice(0, 10)} | ${p.authorName} | ${p.id}`);
  }
  const enTexte = [...nouveaux].sort((a, b) => (b.ratio ?? -1) - (a.ratio ?? -1)).slice(0, NB_TEXTES);
  console.log(`\nTextes des ${enTexte.length} plus hauts ratios (les autres sont dans le fichier) :`);
  for (const p of enTexte) {
    console.log(`\n--- ${p.id} · ${p.authorName} · ratio ${nombre(p.ratio, 1)}${p.sansMedia ? ' · texte seul ou carrousel' : ''}\n${p.url}\n${p.text.slice(0, 1500)}`);
  }
}

async function main() {
  chargerEnvLocal();
  const args = process.argv.slice(2);
  const iCle = args.indexOf('--cle');
  const fichierCle = iCle >= 0 ? args.splice(iCle, 2)[1] : null;
  const cle = (fichierCle ? fs.readFileSync(fichierCle, 'utf8') : process.env.ANYAPI_KEY || '').trim();
  const quotaSeul = args.includes('--quota');
  if (!cle && !quotaSeul) throw new Error('clé GetAnyAPI absente : --cle <fichier>, ou ANYAPI_KEY dans l\'environnement ou le .env de la skill.');
  const compte = normaliserCompte(args.find((a) => !a.startsWith('--')) || 'julien-agency');
  if (reglages[compte].retire_le) throw new Error(`compte ${compte} retiré le ${reglages[compte].retire_le} : rien à relever.`);
  const urls = reglages[compte].comptes_a_surveiller;
  const fiche = JSON.parse(fs.readFileSync(FICHIER_ABONNES, 'utf8'));
  const aujourdhui = jourParis(Date.now());

  if (args.includes('--abonnes') && !quotaSeul) {
    const r = await parCompte(urls, PROFIL, {}, { cle });
    const sans = r.lus.filter((x) => !x.donnees.followers).map((x) => `${x.identifiant} : nombre d'abonnés absent`);
    for (const { identifiant, donnees } of r.lus) if (donnees.followers) fiche.abonnes[identifiant] = donnees.followers;
    const echecs = [...r.echecs, ...sans];
    if (echecs.length === 0) fiche._capture_date = aujourdhui;
    fs.writeFileSync(FICHIER_ABONNES, JSON.stringify(fiche, null, 2) + '\n', 'utf8');
    console.log(`${urls.length - echecs.length}/${urls.length} comptes mis à jour, ${nombre(r.cout, 4)} $.`);
    for (const e of echecs) console.log(`Non mis à jour : ${e}`);
    process.exitCode = echecs.length === urls.length ? 1 : 0;
    return;
  }

  let sources = '';
  if (quotaSeul || !args.includes('--sans-n8n')) {
    try {
      const { lireTable } = await import('../linkedin-mise-en-forme/scripts/n8n-api.mjs');
      const veille = lireVeille((await lireTable()).lignes, compte);
      sources = veille.sources;
      const lundi = debutSemaineISO(aujourdhui);
      const suivant = new Date(Date.parse(lundi) + 7 * JOUR_MS).toISOString().slice(0, 10);
      console.log(`Posts de veille en file ou publiés : ${[lundi, suivant].map((s) => `semaine du ${s}, ${veille.semaines[s] || 0}/${QUOTA_MAX_PAR_SEMAINE}`).join(' ; ')}.`);
      if (quotaSeul) for (const a of veille.actifs.filter((x) => x.jour >= lundi)) console.log(`${a.jour} | ${a.statut} | ${a.source}`);
    } catch (e) {
      console.log(`TABLE N8N NON LUE (${e.message}) : quota et posts déjà traités inconnus.`);
      if (quotaSeul) process.exitCode = 1;
    }
  }
  if (quotaSeul) return;

  const releve = await releverPosts(urls, { cle });
  console.log(`${releve.nbLus}/${urls.length} comptes lus, ${releve.posts.length} posts, ${nombre(releve.cout, 3)} $.`);
  for (const e of releve.echecs) console.log(`Compte non lu : ${e}`);
  if (releve.nbLus === 0) { process.exitCode = 1; return; }
  if (Date.now() - Date.parse(fiche._capture_date) > 90 * JOUR_MS) console.log(`Abonnés du ${fiche._capture_date} : rafraîchir par --abonnes.`);

  const { nouveaux, dejaTraites } = trierReleve(releve.posts, { abonnes: fiche.abonnes, sources });
  console.log(`${nouveaux.length} post(s) retenu(s) (moins de ${reglageScore.fenetre_jours} jours, score au-dessus de ${String(reglageScore.seuil_score).replace('.', ',')}), ${dejaTraites} déjà traité(s) écarté(s).`);

  // Format lu par etat.js ; data/ n'est jamais versionné.
  const sortie = path.join(__dirname, 'data', `veille-resultats-reels-${aujourdhui.replace(/-/g, '')}.json`);
  fs.mkdirSync(path.dirname(sortie), { recursive: true });
  fs.writeFileSync(sortie, JSON.stringify({ genere_le: aujourdhui, compte, nb_recuperes: releve.posts.length, nb_retenus: nouveaux.length, posts: nouveaux.map((p) => ({ ...p, etat: 'a rediger' })) }, null, 2), 'utf8');
  if (nouveaux.length) afficher(nouveaux);
  console.log(`\nDétail : ${sortie}`);
}

if (require.main === module) {
  main().catch((e) => { console.error(`ERREUR : ${e.message}`); process.exitCode = 1; });
}

module.exports = { normaliser, ratioAuteur, lireVeille, releverPosts, trierReleve, identifiantDe };
