# Routine Upwork : workflows n8n 100, 101, 102

État relu le 08/12/2026 sur le n8n en ligne (MCP `n8n`) et dans
`livrables-Claude-Agency/outils/n8n-101-upwork/` (`w101-en-ligne.json`, `README.md`). L'état en ligne fait foi :
le relire avant d'affirmer.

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
  rémunération vient du code, pas du modèle, en euros au même chiffre que les dollars d'Upwork ; le bloc
  final est posé par le code. Depuis le 12/12/2026, les prompts du 101 et du 100 imposent le métier recherché
  en tête de l'intitulé (décision 8 de la skill) ; version en ligne du 101 : `bcbd4811`, du 100 : `84d0f0ce`.
  Le même jour, sur décision de Julien, le bloc final passe à « (lien en premier commentaire) » dans le 101
  comme dans le 100, et la ligne insérée porte le lien d'inscription (`utm_medium=comment`) dans
  `premier_commentaire`. Un lien dans le texte est une alerte. Ligne 92 (18/12) corrigée de la même façon.
- **Contrôle de forme** : une alerte fait passer la ligne en `idee` dans Cadence au lieu de `a_publier`.
- **Créneaux** (depuis le 04/12/2026, profil Partners restreint) : compte `agency`, une annonce par jour à
  12:00 Paris, à la suite de la dernière mission en file (titre « Annonce : » ou étiquette `mission`),
  dimanche compris. Avant : compte `partners`, mardi, jeudi, samedi à 13:00, jamais le dimanche.
- **Suivi** : ligne dans `upwork_annonces`, onglet Upwork de `claudepartners.fr/admin/`, et fiche dans la base
  Notion « Annonces Upwork — intermédiation IA » (remise le 07/12/2026) : tarif, durée, niveau, mode de
  travail, compétences (tags Upwork), à propos du client (pays, note, avis, dépenses, paiement, propositions),
  date de publication LinkedIn. E-mail récapitulatif à Julien.
- **Aucune coordonnée client** : Upwork les masque et interdit le contact hors plateforme avant contrat ;
  seule la messagerie Upwork (proposition ou invitation) permet de le joindre.

## 102 · Relevé à 48 h et bilan mensuel (`y4SBw0UfA7Edcdhr`)

Chaque jour à 10:00, relevé à 48 h (ScrapeCreators : réactions, commentaires, abonnés ; **pas d'impressions**)
dans `upwork_annonces` et la fiche Notion ; le 1er du mois à 08:00, bilan du mois précédent par e-mail
(médianes par pays, jour, type de rémunération, analyse Claude).

## 100 · Fiche de mission vers idée dans Cadence (`G2TbqrEhDMaOaj2O`, webhook `annonce-mission`)

`python outils/annonce-mission.py fiche.docx --nom "Client X"` depuis `~/Claude/Projects/CLAUDEPARTNERS-FR`.
Dépose une ligne `idee` (`compte: agency`, `format: texte`, `etiquettes: mission`, lien d'inscription en
`premier_commentaire`), jamais programmée ; TJM
absent de la fiche : refus. Détail : `docs/qualification-leads-et-annonces.md` du même dépôt.

## Modifier un workflow

Sources : `livrables-Claude-Agency/outils/n8n-101-upwork/`. Les workflows 101 et 102 ont été modifiés en ligne
le 04/12 puis le 07/12/2026 : `build.py` et `build102.py` ne reflètent plus la version en ligne, la référence
est `w101-en-ligne.json` et `w102-en-ligne.json`. Repartir de ces copies (ou remettre les scripts à niveau
d'abord), puis `PUT /api/v1/workflows/<id>` et sauvegarder la nouvelle copie en ligne.
