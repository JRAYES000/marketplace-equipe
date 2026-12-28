# Routine quotidienne de l'École

Sorti de `SKILL.md` le 21/12/2026. **Depuis la v11.22** : la tâche lance `passe.sh` ; après chaque passe, `routine.js suivante` choisit la requête d'après les entrées en campagne par CV mesurées. Une bonne requête repasse (la suite de sa liste, 4 passes par jour au plus), une requête sous 0,08 entrée par CV sort, puis a droit à une passe d'essai 14 jours après, quand les autres sont épuisées (v11.25). `routine-passes.json` est tenu par `passe.sh cloturer`, plus par Claude.

- **Messageries en attente** : `messageries_en_attente` de `routine/requetes.json` (début de domaine). Ces adresses sont écrites dans Notion, mais ne comptent pas dans la cible : n8n 43 les garde hors campagne. Liste vide = plus aucune messagerie en attente.
- **Sauter un jour** : `node scripts/routine.js pause AAAA-MM-JJ`. La garde rend le code 10 ce jour-là, la routine repart seule le lendemain. Réglage propre au poste.

**Routine quotidienne de l'École (v11.20, Julien 20/12/2026).** Une tâche planifiée Windows lance
chaque matin `scripts/routine.ps1`, sans fenêtre de conversation (`lancer-lot.ps1 -SansFil`) :

- `routine.js choisir` prend dans `routine/requetes.json` les requêtes au statut `validee`, la
  mieux rendue d'abord ; une passe sans nouveau CV ou sans fiche suspend la requête 14 jours ;
- le lot enchaîne les passes (40 CV chacune) jusqu'à **100 entrées en campagne** : fiches du jour
  avec `Email`, `Objet`, `Accroche` et `Relance`, comptées par `routine.js compte` à chaque
  `passe.sh cloturer` ;
- `passe.sh cloturer` note chaque passe dans `routine-passes.json` (dossier d'état), et `routine.js bilan` en tire
  le rendement de chaque requête. Journal : `<dossier d'état>/routine/AAAA-MM-JJ.log` ;
- le lundi, Claude sonde jusqu'à 3 requêtes nouvelles et les ajoute au statut `proposee`. **Seul
  Julien valide** : une requête `proposee` n'est jamais lancée, et ne passe à `validee` que sur
  son accord explicite ;
- le workflow n8n 119 tient à jour chaque jour le nombre de lignes en tête de la base. Il n'envoie
  plus aucun e-mail (Julien, 28/12/2026) : ni alerte de lot manquant ou sous la cible, ni bilan du lundi.
  Un lot se contrôle dans son journal ; les requêtes en attente d'accord, dans `routine/requetes.json`.

- **un seul lot par jour, tous postes confondus (v11.21)** : la tâche peut être installée sur
  plusieurs postes. Avant de lancer, `routine.js garde` s'arrête si la cible du jour est déjà
  atteinte, ou si un autre poste a pris le lot. Le verrou est une fiche de la base, `Nom`
  « VERROU ROUTINE », `Requete` « TEST-routine-<date>-<poste> », sans date ni e-mail, archivée en
  fin de lot (`routine.js liberer`). **Ce n'est pas un candidat** : ne pas y toucher pendant un
  lot ; `situer` la montre dans ses comptes, aucun compte de la routine ne la prend.

Installer sur chaque poste qui peut faire tourner les lots, une fois : `scripts/installer-routine.ps1` (`-Retirer` pour
l'enlever). Essai à blanc : `routine.ps1 -Voir`. Tests : `node --test tests/routine.test.js`.

