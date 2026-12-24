#!/usr/bin/env node
'use strict';

/**
 * Controle un lot de commentaires avant publication, sans rien publier.
 *
 *   node controler.js lot.json                 controle, puis affiche les arguments Composio
 *   node controler.js lot.json --enregistrer   apres publication : ajoute le lot au registre du jour
 *
 * lot.json (UTF-8) : [{ compte, genre, texte, auteur, postedAt, shareUrn,
 *   commentaireParent, anecdoteSourcee }]
 *   - commentaire sous le post d'un tiers : auteur et postedAt obligatoires ;
 *   - reponse (genre "reponse") : commentaireParent obligatoire, ni fraicheur ni quota ;
 *   - shareUrn absent : texte controle quand meme, mais a coller a la main.
 *
 * Code de sortie : 0 si tout passe, 1 au moindre refus.
 */
const fs = require('fs');
const { validerCommentaire, GENRE_REPONSE } = require('./lib/valider-commentaire');
const {
  validerCanalPublicationReel, validerFraicheurMaximale, validerQuotaJournalier, dateJourISO, FENETRE_FRAICHEUR_HEURES,
} = require('./lib/planifier-commentaires');
const { chargerRegistre, entreesDuJour, enregistrerCommentairePublie } = require('./lib/registre');
const { construireArguments } = require('./lib/publier-commentaire');
const reglagesParDefaut = require('./reglages-comptes.json');

function controlerLot(lot, { maintenant = new Date(), registre = chargerRegistre(), reglages = reglagesParDefaut } = {}) {
  const jour = dateJourISO(maintenant);
  const duJour = {};
  return lot.map((c) => {
    try {
      validerCanalPublicationReel(c.compte, reglages);
      const reponse = c.genre === GENRE_REPONSE;
      if (reponse && !c.commentaireParent) throw new Error('Reponse refusee : commentaireParent manquant.');
      if (!reponse && c.commentaireParent) throw new Error('Commentaire refuse : commentaireParent exige le genre "reponse".');
      validerCommentaire({ texte: c.texte, genre: c.genre, anecdoteSourcee: c.anecdoteSourcee === true });
      const args = c.shareUrn ? construireArguments({
        actorUrn: reglages[c.compte].actor_urn, targetUrn: c.shareUrn, message: c.texte, parentCommentUrn: c.commentaireParent,
      }) : null;
      let alerte = null;
      if (!reponse) {
        if (!c.auteur) throw new Error('Commentaire refuse : auteur du post manquant, quota non verifiable.');
        validerFraicheurMaximale(c, maintenant);
        duJour[c.compte] = duJour[c.compte] || [...entreesDuJour(registre, c.compte, jour)];
        validerQuotaJournalier(duJour[c.compte], { auteurCible: c.auteur });
        duJour[c.compte].push({ date: jour, auteurCible: c.auteur });
        const age = (maintenant - new Date(c.postedAt)) / 3600000;
        if (age > FENETRE_FRAICHEUR_HEURES) alerte = `post de ${age.toFixed(1)} h, hors de la fenetre de ${FENETRE_FRAICHEUR_HEURES} h`;
      }
      return { ok: true, args, alerte };
    } catch (erreur) {
      return { ok: false, raison: erreur.message };
    }
  });
}

function main() {
  const [fichier, option] = process.argv.slice(2);
  if (!fichier || (option && option !== '--enregistrer')) {
    throw new Error('Usage : node controler.js <lot.json> [--enregistrer]');
  }
  const lu = JSON.parse(fs.readFileSync(fichier, 'utf8').replace(/^\uFEFF/, ''));
  const lot = Array.isArray(lu) ? lu : [lu];
  const resultats = controlerLot(lot);
  resultats.forEach((r, i) => {
    const qui = lot[i].auteur || lot[i].commentaireParent || '';
    if (!r.ok) return console.log(`REFUS ${i + 1} ${qui} : ${r.raison}`);
    const { message, ...urns } = r.args || {};
    const suite = r.args ? JSON.stringify(urns) : 'sans shareUrn : a coller a la main';
    return console.log(`OK ${i + 1} ${qui}${r.alerte ? ` (${r.alerte})` : ''}\n   ${suite}`);
  });
  if (resultats.some((r) => !r.ok)) {
    process.exitCode = 1;
    return;
  }
  if (option === '--enregistrer') {
    const date = dateJourISO();
    const commentaires = lot.filter((c) => c.genre !== GENRE_REPONSE);
    for (const c of commentaires) {
      enregistrerCommentairePublie(c.compte, {
        date, auteurCible: c.auteur, postId: c.shareUrn || null, actorUrn: reglagesParDefaut[c.compte].actor_urn,
      });
    }
    console.log(`${commentaires.length} commentaire(s) ajoute(s) au registre du ${date}.`);
  }
}

if (require.main === module) {
  try {
    main();
  } catch (erreur) {
    console.error(erreur.message);
    process.exitCode = 1;
  }
}

module.exports = { controlerLot };
