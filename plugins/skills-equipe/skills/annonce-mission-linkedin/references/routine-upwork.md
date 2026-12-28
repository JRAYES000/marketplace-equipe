# Routines d'annonces : workflows n8n 100, 101, 102, 109

État relu le 24/12/2026 sur le n8n en ligne (MCP `n8n`) et dans
`livrables-Claude-Agency/outils/n8n-101-upwork/` (`w101-en-ligne.json`, `README.md`). L'état en ligne fait foi :
le relire avant d'affirmer. Rien ne part ? Lire d'abord la pause de Cadence (SKILL.md, « Automatismes n8n »).

Autour de ces quatre-là : le 103 recopie chaque annonce sur le forum (catégorie Missions), le 107 tient la base Notion
à jour toutes les heures (lien du post publié compris).

## 101 · Upwork vers annonces LinkedIn (`rzUSOjiqKr6C0YiD`, lundi 07:00)

- **Recherche** : 18 recherches Upwork par GetAnyAPI (10 en France ; Belgique, Suisse, Luxembourg, Canada en
  repli, 2 chacune), 0,04 $ au plus par recherche.
- **Filtres** : publiée depuis 10 jours au plus, paiement vérifié, 100 propositions au plus, budget fixe d'au
  moins 300 $, aucun mot d'arnaque (clés, identifiants…).
- **Télétravail seulement** (Julien, 02/12/2026) : GetAnyAPI ne donne pas le mode de travail ; une annonce qui
  parle de sur site, hybride, présentiel ou déménagement est écartée par mots-clés, puis Claude classe chaque
  mission retenue et seules les missions « a_distance » passent. Déduction, pas un champ Upwork.
- **Anti-doublon** : table n8n `upwork_annonces` (`KuotLs0C77XXsRBx`), par identifiant Upwork et par titre
  normalisé (une annonce republiée est reconnue).
- **Choix** : Claude Sonnet 5.5 retient 3 missions au plus, note de 6/10 minimum (mieux vaut 1 bonne que 3
  moyennes). Depuis le 12/12/2026 : à qualité égale, une mission longue (plus de 3 mois) passe avant une
  mission de quelques heures.
- **Rédaction** : le modèle de `ia_modeles.publier` (Cadence) rédige dans la structure de l'étape 3 ; la
  rémunération vient du code, pas du modèle : « 800 € HT par jour » pour toutes les missions (Julien, 13 et
  16/12/2026), le tarif d'Upwork restant dans `upwork_annonces.details` ; le bloc
  final est posé par le code. Depuis le 12/12/2026, les prompts du 101 et du 100 imposent le métier recherché
  en tête de l'intitulé (décision 8 de la skill), et la ligne insérée porte le lien d'inscription
  (`utm_medium=comment`) dans `premier_commentaire`. Un lien dans le texte est une alerte.
- **Contrôle de forme** : une alerte fait passer la ligne en `idee` dans Cadence au lieu de `a_publier`.
- **Créneaux** (depuis le 04/12/2026, profil Partners restreint) : compte `agency`, une annonce par jour à
  12:00 Paris, à la suite de la dernière mission en file (titre « Annonce : » ou étiquette `mission`),
  dimanche compris. Avant : compte `partners`, mardi, jeudi, samedi à 13:00, jamais le dimanche.
- **Suivi** : ligne dans `upwork_annonces`, onglet Upwork de `aiskills-agency.fr/admin/`, et fiche dans la base
  Notion « Missions IA : Upwork et LinkedIn » : tarif, durée, niveau, mode de
  travail, compétences (tags Upwork), à propos du client (pays, note, avis, dépenses, paiement, propositions),
  date de publication LinkedIn. E-mail récapitulatif à Julien.
- **Aucune coordonnée client** : Upwork les masque et interdit le contact hors plateforme avant contrat ;
  seule la messagerie Upwork (proposition ou invitation) permet de le joindre.

## 102 · Relevé à 48 h et bilan mensuel (`y4SBw0UfA7Edcdhr`)

Chaque jour à 14:00, relevé à 48 h (GetAnyAPI : réactions, commentaires, abonnés ; **pas d'impressions**)
dans `upwork_annonces` et la fiche Notion ; le 1er du mois à 08:00, bilan du mois précédent par e-mail
(médianes par pays, jour, type de rémunération, analyse Claude). Il ne relève que les posts inscrits dans
`upwork_annonces` (colonne `ligne_id` = ligne de `publications_linkedin`).

## 109 · Signaux LinkedIn vers annonces (`NyYA6g3i6jUgoCXH`, lundi 08:00)

19 recherches de posts de la semaine (GetAnyAPI), tri par Claude Sonnet 5.5 (« Mission ouverte » ou « Besoin
exprimé », notes 2 et 3, 4 au plus), annonce anonyme « mission repérée par AI Skills Agency », publiée sans relecture si
le contrôle passe, sinon `idee`. Ses lignes portent `source: signal-linkedin (n8n 109…)` ; les plus
anciennes, `n8n 108`, son ancien numéro.

**Écart connu au 24/12/2026** : il pose l'ancien bloc final (« Vous vous reconnaissez ? ») et « Tarif sur devis »,
contraires aux décisions des 13 et 16/12. Contrôler ses lignes en file avec `scripts/controler-annonce.mjs`.

## 100 · Fiche de mission vers idée dans Cadence (`G2TbqrEhDMaOaj2O`, webhook `annonce-mission`)

`python outils/annonce-mission.py fiche.docx --nom "Client X"` depuis `~/Claude/Projects/CLAUDEAGENCY`.
Dépose une ligne `idee` (`compte: agency`, `format: texte`, `etiquettes: mission`, lien d'inscription en
`premier_commentaire`), jamais programmée. Tarif fixe, quel que soit celui de la fiche.
Détail : `docs/annuaire/qualification-leads-et-annonces.md` du même dépôt.

## Modifier un workflow

Repartir de la version en ligne (`GET /api/v1/workflows/<id>`) : les copies de
`livrables-Claude-Agency/outils/n8n-101-upwork/` datent des 07 et 12/12/2026, les 101 et 102 ont changé depuis (tarif, bloc
final, pause). Puis `PUT /api/v1/workflows/<id>`, publier, sauvegarder la nouvelle copie. Le 100 se régénère depuis
`CLAUDEAGENCY/outils/n8n/wf_annonce.py` ; tarif fixe et bloc final des 100 et 101 : `annonces-tjm-800.py` et
`annonces-bloc-final-commentaire.py`, même dossier (sans `--ecrire`, ils montrent sans envoyer). Après tout changement d'un workflow planifié :
`python scripts/pauses.py --verifier` (dépôt `cadence`).
