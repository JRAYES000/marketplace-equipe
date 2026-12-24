// Table n8n `stats_linkedin` (workflow 39, GetAnyAPI) → CSV au format des relevés Buffer
// (references/releve-buffer.md), pour que lireCsvBuffer et l'analyse restent inchangés.
// Pas d'impressions ni de taux d'engagement : aucune source ne les donne (colonnes laissées vides).

const COMPTES = { agency: 'julien-agency', partners: 'julien-partners' };
const FORMATS = { texte: 'T', image: 'I', carrousel: 'C', video: 'V' };
export const ENTETE = 'compte,publie_le,fuseau_affiche,format,impressions,reactions,commentaires,taux_eng_buffer_pct,id_buffer,lien';

/** Réponse de get_data_table_rows ({ rows: [...] }), tableau de lignes, ou plusieurs pages concaténées. */
export function lignesDe(donnees) {
  if (Array.isArray(donnees)) return donnees.flatMap((d) => (d && Array.isArray(d.rows) ? d.rows : [d]));
  if (donnees && Array.isArray(donnees.rows)) return donnees.rows;
  throw new Error('Entrée n8n illisible : tableau de lignes ou objet { rows: [...] } attendu.');
}

const jourUtc = (iso) => new Date(iso).toISOString().slice(0, 10);

/** Jours (UTC) des relevés présents dans la table, du plus ancien au plus récent. */
export const joursDeReleve = (lignes) => [...new Set(lignes.filter((l) => l && l.releve_le).map((l) => jourUtc(l.releve_le)))].sort();

/**
 * Identifiants des posts dont le workflow 38 a posé le premier commentaire (statut `publie` ; `publie_alerte` =
 * commentaire raté). LinkedIn le compte avec les autres : on l'enlève, sinon aucun post n'est jamais « à zéro ».
 */
export const postsAvecNotreCommentaire = (publications) =>
  new Set(publications.filter((p) => p && p.statut === 'publie' && p.post_id && String(p.premier_commentaire || '').trim()).map((p) => p.post_id));

/**
 * Posts partis avant le dernier relevé et sans aucune ligne dans stats_linkedin : { aReprendre, tropAnciens }.
 * Au-delà de 28 jours, le workflow 39 ne les relira plus.
 */
export function absentsDuReleve(publications, lignes) {
  const dernier = lignes.map((l) => l.releve_le).filter(Boolean).sort().at(-1);
  if (!dernier) return { aReprendre: [], tropAnciens: [] };
  const releves = new Set(lignes.map((l) => l.post_id));
  const absents = publications
    .filter((p) => p && /^publie(_alerte)?$/.test(p.statut) && COMPTES[p.compte] && p.publie_le && p.publie_le < dernier && !releves.has(p.post_id))
    .sort((a, b) => a.publie_le.localeCompare(b.publie_le));
  const limite = new Date(new Date(dernier).getTime() - 28 * 86400000).toISOString();
  return { aReprendre: absents.filter((p) => p.publie_le >= limite), tropAnciens: absents.filter((p) => p.publie_le < limite) };
}

/**
 * Lignes stats_linkedin → { date, csv, n }. Garde le relevé du jour `date` (AAAA-MM-JJ, UTC) ou, par défaut,
 * le plus récent ; un même post relevé deux fois ce jour-là garde la dernière mesure. `notreCommentaire` : posts
 * dont un commentaire est le nôtre, retiré du compte (`corriges` = nombre de posts touchés).
 */
export function convertirStatsN8n(lignes, { date = null, notreCommentaire = new Set() } = {}) {
  const valides = lignes.filter((l) => l && l.releve_le);
  if (!valides.length) throw new Error('Aucune ligne stats_linkedin avec releve_le : rien à convertir.');
  const jour = date || valides.map((l) => jourUtc(l.releve_le)).sort().at(-1);
  const duJour = valides.filter((l) => jourUtc(l.releve_le) === jour);
  if (!duJour.length) throw new Error(`Aucun relevé stats_linkedin le ${jour}.`);

  const parPost = new Map();
  for (const l of duJour.sort((a, b) => String(a.releve_le).localeCompare(String(b.releve_le)))) {
    parPost.set(l.post_id || l.post_url, l);
  }
  const champ = (x, quoi, l) => {
    const s = String(x ?? '');
    if (/[,\r\n"]/.test(s)) throw new Error(`${quoi} « ${s} » (post ${l.post_id || l.post_url}) contient une virgule, un guillemet ou un saut de ligne.`);
    return s;
  };
  let corriges = 0;
  const sorties = [...parPost.values()].map((l) => {
    const compte = COMPTES[String(l.compte || '').toLowerCase()];
    if (!compte) throw new Error(`Compte « ${l.compte} » inconnu (agency ou partners), post ${l.post_id || l.post_url}.`);
    if (!l.publie_le) throw new Error(`Post ${l.post_id || l.post_url} sans publie_le.`);
    const t = new Date(l.publie_le).toISOString();
    const enleve = notreCommentaire.has(l.post_id) && l.commentaires >= 1;
    if (enleve) corriges++;
    return {
      tri: t,
      ligne: [
        compte, `${t.slice(0, 10)} ${t.slice(11, 16)}`, 'UTC', FORMATS[String(l.format || '').toLowerCase()] || '?',
        '', l.reactions ?? '', (enleve ? l.commentaires - 1 : l.commentaires) ?? '', '', champ(l.post_id, 'post_id', l), champ(l.post_url, 'post_url', l),
      ].join(','),
    };
  }).sort((a, b) => a.tri.localeCompare(b.tri));
  return { date: jour, csv: `${ENTETE}\n${sorties.map((s) => s.ligne).join('\n')}\n`, n: sorties.length, corriges };
}
