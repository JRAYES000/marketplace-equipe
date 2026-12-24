# Suivi à 3 jours (lecture par capture d'écran)

La session lit les chiffres sur la capture collée dans la conversation (pas d'OCR), puis :

- **Statistiques d'un commentaire** (J'aime, réponses, réponse de l'auteur), une ligne par
  commentaire :
  ```
  node mettre-a-jour-stats.js --auteur "Jean ZENDJI" --date 2026-09-15 --jaime 4 --reponses 1 --reponseAuteur true
  ```
  Refus si plusieurs lignes correspondent (préciser `--date`) ; `--vuesProfil` et
  `--demandesContact` sont refusés ici.
- **Vues de profil et demandes de contact**, un relevé par jour, jamais par commentaire (un relevé du
  jour serait multiplié par 5 dans la comparaison hebdomadaire) :
  ```
  node enregistrer-releve-profil.js --date 2026-09-18 --vuesProfil 42 --demandesContact 2
  ```
  Stocké dans `statistiques-profil.json` ; un second appel pour la même date remplace le premier.

**Comparaison hebdomadaire** : `creerVueComparaisonHebdomadaire` crée le graphique Notion
(commentaires par semaine) ; `ecrireBlocComparaisonHebdomadaire({ pageId, lignes, relevesProfil })`
ajoute un tableau (commentaires, vues, demandes par semaine), avec `relevesProfil = listeReleves()`.
`pageId` est la page parente de la base « Commentaires », jamais la base. À relancer pour rafraîchir.

Marche à suivre détaillée :
[../../../references/procedure-18-09-suivi-3-jours-commentaires.md](../../../references/procedure-18-09-suivi-3-jours-commentaires.md).
