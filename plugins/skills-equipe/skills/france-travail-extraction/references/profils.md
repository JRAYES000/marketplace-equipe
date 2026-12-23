# Profils : une base par projet

Sorti de `SKILL.md` le 21/12/2026 (v11.22). À lire dès qu'un lot vise `mdc` ou `agency`.

Avec `passe.sh`, charger le profil dans la même commande : `set -a; . "<skill>/profils/mdc.env"; set +a; bash "<skill>/scripts/passe.sh" extraire …`, puis pareil devant `cloturer`. `passe.sh` ne propose alors pas de requête suivante. L'import Warmbly se lance après `cloturer`, qui efface le jeton : relancer `charger-secrets.sh` avant.

Sans profil, la skill travaille pour l'École : base, Drive et dossier local historiques. Un autre
projet se déclare par son fichier `profils/<projet>.env`, chargé **en tête de chaque commande
Bash du run** (l'environnement ne survit pas d'un appel à l'autre) :

```bash
set -a; . "<skill>/profils/mdc.env"; set +a
```

Le profil pose `FT_PROJET` (dossier local à part, `france-travail-extraction-<projet>` : file
d'attente Notion, hors-cible et téléchargements ne se mélangent jamais avec ceux de l'École),
`NOTION_DB_FT` (sa base), `FT_CV_DRIVE` (son dossier de CV) et les deux variables Warmbly.

| Profil | Base Notion | Espace Warmbly | Finalité |
|---|---|---|---|
| `mdc` | « Leads France Travail — Mes Droits Chômage » (`424e7fe5dbf8815dabbad0a4b3a00cfa`) | Mes droits chômage | présenter le simulateur d'aides de mesdroitschomage.fr |
| `agency` | « Leads France Travail — Claude Agency » (`434e7fe5dbf88180ac6cecd0d80b2c48`) | espace « Claude Agency », par le connecteur MCP `warmbly` et non par `warmbly.js` (ni clé d'espace ni CLI) : `POST /contacts` avec les champs de `warmbly.js` plus `metier` (la fonction, minuscule initiale : le mail écrit « votre profil de <metier> »), segment « FT - <requête> », puis fiche en « Importe Warmbly » avec `Campagne`. **Requête « développeur full stack » : importer déclenche l'envoi** (Julien, 13/12/2026) : son segment est lié à la campagne active « FT - dev full stack - test Claude Code », le contact y entre seul et le premier mail part sans relecture ; le dire dans le récapitulatif. Écarter avant l'import toute adresse dont le domaine ne reçoit pas de courrier. Le workflow n8n 108 rattrape chaque heure les fiches « A importer » de cette requête (vérification Emailit) et reporte dans Notion les envois et les réponses. **Requêtes « développeur IA », « data scientist » et « machine learning » : même chose** (Julien, 17/12/2026), campagne « FT - dev IA - test Claude Code » par le segment « FT - développeur IA » (les trois valeurs de `requete`), import par le workflow 108 à la minute 22 ; le dire aussi. Toute autre requête : aucune campagne, tout envoi se demande à Julien | présenter la formation Claude Code de Claude Agency aux développeurs |

Sous un profil, quatre choses changent ; le reste du run est identique :

- **Pertinence (Phase 4)** : la cible est celle que Julien donne en Phase 0. Les règles de
  l'École (naturopathie, bien-être animal) ne s'appliquent pas.
- **Textes de l'Email 1 (Phase 4)**, si le profil pose `FT_WARMBLY_REQUIS=objet,accroche`
  (profil `mdc`) : chaque profil gardé **avec email** reçoit dans `choix.json` un `Objet` et une
  `Accroche`, rédigés par Claude. Le modèle Warmbly les insère tels quels (objet du mail ;
  « Je vous écris car <accroche> », depuis le 23/12/2026). Sans eux, l'e-mail part sans objet
  et avec une phrase coupée : 27 envois ainsi les 26 et 27/11/2026.
  - **Objet** : « votre projet de … » ou « votre projet dans … », 40 caractères au plus, en
    minuscules (sauf sigle ou nom propre), sans point. Il nomme le projet ou le métier visé.
    Exemples réels : « votre projet dans la moto », « votre projet de tatouage », « votre projet
    de DPO externe ».
  - **Accroche** : une phrase, 160 caractères au plus, qui commence en minuscule et finit par un
    point, adressée en « vous ». Elle continue « Je vous écris car » : « vous créez… », « vous
    préparez… », « après 15 ans comme…, vous… », jamais un nom seul (« 15 ans dans l'industrie »).
    Forme longue obligatoire dans `choix.json` : la forme courte ajoute la phrase de l'École et
    une `Relance`, et le lot est refusé. Faits tirés du **titre et de la présentation du profil**
    seulement, jamais du CV (il ne sert qu'à l'email, au téléphone et au nom). Exemples réels :
    « vous préparez la création de votre entreprise de tatouage. » ; « après 15 ans comme
    chauffeur routier, vous créez votre entreprise dans la restauration. »
  - **Jamais** : santé, handicap, âge, situation familiale, lieu, motif de fin de contrat, ni rien
    que le candidat n'a pas écrit lui-même. Pas d'accolade (`{` `}` cassent le modèle).
  - Profil qui ne dit rien de concret : objet et accroche sobres tirés de la requête (« votre
    projet de création » ; « vous préparez la création de votre entreprise. »).
  - Contrôles : `assembler.js lot` refuse le lot (rien écrit) si une fiche avec email n'a pas ses
    deux textes, dépasse un plafond ou contient une accolade ; `warmbly.js importer` laisse
    « A importer » toute fiche sans ces textes (ligne `sans texte`, compteur `sans_texte=`).
- **Import Warmbly (fin de Phase 5)**, automatique, sans confirmation (CLI `warmbly` absente :
  `warmbly_windows_amd64.zip` des releases de `warmbly/warmbly`, dans `~/.local/bin`) :
  `node "<skill>/scripts/warmbly.js" importer`. Il crée dans l'espace Warmbly du profil un contact
  par fiche `A importer` qui a un e-mail, puis passe la fiche en `Importe Warmbly`. Il refuse de
  tourner si la clé ouvre un autre espace ou si la base n'a pas ce statut. Sortie à lire :
  `importes=N deja_dans_warmbly=M segments_crees=S sans_texte=T echecs=K restent_a_importer=R`. Code 2
  (échecs) : le dire avec les lignes `echec`, ne pas relancer en boucle ; le prochain lot reprend
  ce qui reste. Chaque contact porte les champs personnalisés `source`, `fonction` et `requete`.
  Le script crée une fois le segment « FT - <requête> » (condition `requete` égale à la
  requête) : vivant, il reçoit seul les contacts des lots suivants. Pas de label : il doublerait
  le champ `requete`. Warmbly vérifie seul chaque adresse à la création ; le script attend la
  fin (60 s au plus) et rend `verification (espace entier) : valides=… invalides=… inconnues=…`,
  à reporter dans le récapitulatif. `inconnues` est normal pour Outlook, Hotmail et iCloud, qui
  ne répondent pas à la sonde. `invalides` > 0 : le dire, ne rien supprimer.
  **Profil `mdc` : importer déclenche l'envoi** (Julien, 26/11/2026). Depuis le 23/12/2026, la
  campagne Warmbly « Email 1 - capital ou allocation (scenario B) » est liée au segment vivant
  « Leads France Travail - scenario B (depuis le 23/12) » : tout contact importé y entre seul et
  reçoit ce mail, à 20 envois par jour. « Email 1 - simulateur » est en pause : ne pas la
  relancer. Le dire dans le récapitulatif, avec le nombre de contacts importés. Ne pas relancer la vérification
  des adresses à la main (« Re-verify ») : la sonde intégrée repasse des adresses `valides` en
  `inconnues`. Tout autre profil : aucune campagne n'est créée ni lancée, tout envoi se demande
  à Julien (exception : les requêtes « développeur full stack », « développeur IA », « data scientist » et « machine learning » du profil `agency`, voir le tableau).
- **Récapitulatif (Phase 6)** : le lien de la base du profil et celui de son dossier Drive
  (`FT_CV_DRIVE_URL`, que `assembler.js lot` affiche en `dossier Drive : …`), pas ceux de
  l'École, et la ligne de l'import Warmbly. Le même lien Drive est en tête de la description de
  la base Notion du profil.

Nouveau profil : copier `profils/mdc.env`, dupliquer la base (vide) avec le statut
`Importe Warmbly`, la connecter à l'intégration « Leads France Travail - API », créer la clé
d'API de l'espace Warmbly dans un fichier hors dépôt.
