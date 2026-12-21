# Pas à pas : ce que fait passe.sh, et comment le refaire à la main

Sorti de `SKILL.md` le 21/12/2026 (v11.22). À lire quand `passe.sh` s'arrête, pour diagnostiquer ou reprendre une étape. Le déroulé normal est dans `SKILL.md`.

## Les scripts fournis sont obligatoires

`<skill>` = dossier de cette skill (le « Base directory » affiché à son chargement). Toujours
appeler les scripts par leur chemin complet. Fichiers de travail (`cv.tsv`, `choix.json`,
`lot.json`, `connus.json`) : dans le dossier temporaire de la session. `<pw>` = le dossier
`.playwright-mcp` de la session, où `playwright.js` écrit les fichiers `ft-*.js`.

| Étape | Outil |
|---|---|
| Fichiers Playwright du lot (connexion, parcours, export) | `scripts/playwright.js preparer` (fin de Phase 1) ; `playwright.js recherche` (Phase 2) |
| Connexion, recherche, parcours, téléchargement des CV | **Playwright MCP** : `playwright:browser_run_code_unsafe` avec `filename` = `<pw>/ft-*.js` ; `playwright:browser_snapshot`, `playwright:browser_click`, `playwright:browser_type` pour l'interface. **Dans Claude Desktop** : les mêmes outils par `scripts/navigateur.js` (ci-dessous) |
| Parcours des profils (dans la page) | `scripts/extraction-profils.js`, injecté par `ft-extraction.js` |
| Email, téléphone et texte des CV | `scripts/ocr-par-tour.sh` (tour 0 avant le premier CV, puis après chaque tour) ; `scripts/emails-depuis-cv.sh` pour un petit lot ; tous deux lisent l'email par `scripts/email-cv.js` |
| Appariement CV → profil, construction du lot, dépôt des CV sur Drive | `scripts/assembler.js revue` puis `lot` |
| Profil anonyme, segment incertain | `scripts/nom-du-cv.sh <fichier.pdf>` |
| Jeton Notion | `scripts/charger-secrets.sh` (Phase 1, avant tout appel) |
| Situation de la base ; dédup, écriture, relecture | `scripts/notion.js situer` puis `publier` |
| Import Warmbly, **sous un profil seulement** | `scripts/warmbly.js importer` (fin de Phase 5) |
| Fichiers du lot, une fois vérifié | `scripts/nettoyer-cv.sh` (corbeille) |

Ne pas réécrire un script de mémoire, ne pas le remplacer par du code improvisé. Un script qui
échoue se diagnostique ; il ne se contourne pas.

Les CV et le journal arrivent dans le **dossier de téléchargements du lot**,
`~/.france-travail-extraction/telechargements`, nommés `Document.pdf`,
`Document (1).pdf`… dans l'ordre réel de téléchargement. Jamais dans Downloads.

**Dossier d'état unique (v11.10)** : `~/.france-travail-extraction[-projet]` (ou `FT_DOSSIER`)
porte secrets, hors-cible, file d'attente et téléchargements. Plus `%LOCALAPPDATA%` : Claude
Desktop le redirige vers son cache, la CLI non, et `ecartes.json` existait en deux copies qui
divergeaient. L'ancien dossier est repris une fois, de lui-même.

**Le navigateur dans Claude Desktop (v11.12)** : Desktop connecte le serveur Playwright mais n'en
montre qu'un outil sur 25 à la session (mesuré les 04 et 05/12/2026). Si
`playwright:browser_run_code_unsafe` n'est pas dans la session, chaque outil Playwright de cette
skill s'appelle par Bash, **depuis le dossier de la session**, même nom et mêmes arguments :

```bash
node "<skill>/scripts/navigateur.js" browser_run_code_unsafe '{"filename":".playwright-mcp/ft-connexion.js"}'
node "<skill>/scripts/navigateur.js" browser_snapshot
node "<skill>/scripts/navigateur.js" browser_click '{"element":"Rechercher","target":"e42"}'
```

Le script lance le même serveur MCP (même paquet, même profil `~/.chromium-claude`) derrière un
relais local qui vit d'un appel à l'autre : page, session et écouteur de téléchargements sont
gardés comme avec les outils MCP. Trois règles :

- **Une seule route par lot** : outils MCP ou `navigateur.js`, jamais les deux (le second
  trouverait le profil pris, « Browser is already in use »).
- **Délai de l'outil Bash** : 300 000 ms pour `ft-connexion.js` (il attend Julien 4 min), 120 000
  pour les autres appels.
- **Fin de lot** : `node "<skill>/scripts/navigateur.js" arreter` (ferme le navigateur et le
  relais) à la place de `browser_close`, même après un échec. `navigateur.js etat` dit s'il tourne.

Arguments avec apostrophe ou longs : les écrire dans un fichier, puis `@fichier.json`.

**Chromium introuvable ou « spawn UNKNOWN » (v11.21.1)** : sous Claude Desktop,
`%LOCALAPPDATA%\ms-playwright` est une copie privée de l'appli, d'où Chromium ne se lance pas, et
que la tâche planifiée ne voit pas. Copier `chromium-<n>`, `ffmpeg-<n>` et `winldd-<n>` dans
`~/Claude/Tools/ms-playwright` : `navigateur.js` et `routine.ps1` prennent ce dossier dès qu'il existe.

**Écran « Fatigué des codes et des mots de passe ? » (v11.21.1)** : après le clic de connexion,
`ft-connexion.js` clique « Peut-être plus tard ». Jamais « Activer » ni « Ne plus me proposer ce
moyen de connexion » : ce choix de compte revient à Julien.

## Phase 1 — Situer le lot, préparer Playwright

```bash
bash "<skill>/scripts/charger-secrets.sh"
node "<skill>/scripts/notion.js" situer "<tmp>/connus.json"
node "<skill>/scripts/playwright.js" preparer "<tmp>/connus.json" <nombre de nouveaux candidats> [--filtre <nom>]
```

**Pré-filtre (v11.10)** : `--filtre` saute dans la page, **avant tout CV**, les profils dont le
panneau ne contient aucun mot du métier visé, ou qui désigne un naturopathe déjà formé ou en
formation. Filtres (`scripts/filtres.json`) : `infirmiere`, `preparatrice`, `aide-soignante`,
`estheticienne`, `auxiliaire-de-vie`, `vente-bio` (v11.14 ; une passe par métier), `ecole` (naturopathes seulement, pour une requête large). `--inclure` et
`--exclure` ajoutent un motif (regex sur le texte normalisé). Les filtres métier sautent aussi
les aspirants au métier (v11.11). École : toujours un filtre ; profil
`mdc` : aucun. Un profil filtré ne compte pas dans la cible, ne laisse aucune empreinte, et
apparaît dans `run.filtresHorsMetier` / `run.filtresExclus`. Le filtre n'enlève que l'évident :
la Phase 4 reste le tri.

`charger-secrets.sh` lit le coffre de Julien et range `NOTION_TOKEN_FT` dans `~/.france-travail-extraction/secrets.env`. `notion.js` l'y lit s'il manque
dans l'environnement. La sortie ne montre que des noms. Ne jamais charger ces jetons à la main
par `export` : des backticks entourent certaines valeurs du coffre, bash les a exécutées et a
affiché une partie d'un jeton. Hors du poste de Julien, définir la
variable dans l'environnement suffit.

Une seule lecture de Notion (mesuré : 1,4 à 2,9 s pour 257 fiches).

- Rend `total=N file_attente=M`, puis `profils <TAB> avec_email <TAB> requête` par requête.
  Annoncer ce que le vivier a déjà donné, et signaler une requête voisine déjà passée : le
  recouvrement est réel (« Naturopathie » et « Formation naturopathie »).
- `file_attente` > 0 : un lot précédent n'a pas fini d'atteindre Notion. Le dire ; `publier` le
  reprendra en premier.
- `connus.json` reçoit `{"noms": ["Prenom NOM", …], "ecartes": [empreintes]}`. Les noms viennent
  de Notion et de la file d'attente, seulement pour les lignes avec prénom : un profil anonyme
  n'est jamais sauté (deux personnes peuvent avoir le même intitulé). Les empreintes sont celles
  des hors-cible déjà vus (Phase 5). Mesuré : 17 profils sur 20 déjà en base,
  chacun coûtait un CV et un OCR pour rien.

`playwright.js preparer` se lance **depuis le dossier de la session** (le dossier courant par
défaut de Bash) : `browser_run_code_unsafe` n'accepte en `filename` que ce dossier et son
`.playwright-mcp/`. Il écrit `ft-connexion.js`, `ft-extraction.js`, `ft-suite.js` et `ft-fin.js`
(noms connus et cible compris), et crée le dossier de téléchargements du lot. Il refuse de
démarrer si ce dossier contient encore les fichiers d'un lot précédent : `nettoyer-cv.sh` d'abord.

`connus.json` porte aussi `presentations` (v11.6) : l'empreinte du texte de présentation de chaque
fiche. La page s'en sert pour sauter un profil **anonyme** déjà en base, qu'aucun nom ne désigne
(`run.sautesPres`). Avant, il était retéléchargé à chaque lot.

**Barrière :** `situer` a répondu avec le code 0 (même base vide), et `preparer` a affiché les
quatre chemins `ft-*.js`.

## Phase 2 — Connexion et recherche

**Le navigateur Playwright n'est pas le Chrome de Julien** : c'est le Chromium figé du paquet
MCP, profil `~/.chromium-claude`, fenêtre à part (détail : `references/annexes.md`). Sa session
meurt avec lui : **une connexion par run**, identifiant et mot de passe seulement.
L'appareil est enrôlé : aucun code, sauf à la toute première connexion d'un poste neuf.

**Connexion sans geste (v11.13, 05/12/2026)** : le mot de passe est enregistré dans ce Chromium,
le formulaire arrive prérempli, et `ft-connexion.js` clique lui-même « Se connecter ». Lancer
l'étape 2 d'abord, sans prévenir Julien, et lire `clic` dans le retour : `fait` (connecté en
quelques secondes, mesuré : 5 s) ou `inutile` (session encore ouverte) → rien à lui demander.
`mot de passe non prerempli` ou `bouton absent` → le script l'attend 4 min comme avant : faire
alors l'étape 1. Le script ne tape jamais rien.

**Plus aucune notification Windows ni sonnerie (v11.13.1, Julien 05/12/2026)** : la connexion est
automatique, l'alarme gênait. `scripts/notifier.ps1` est supprimé ; ne pas le recréer, ne pas
envoyer de toast ni de son à sa place.

1. **Prévenir Julien** (seulement si `clic` ne vaut ni `fait` ni `inutile`), en une ligne dans le
   fil : « Connecte-toi à France Travail dans la fenêtre Chrome de Playwright (« Connexion
   entreprise… ») : identifiant et mot de passe, pas de code. » En routine (Julien absent du fil) :
   si `connecte: false` revient deux fois, arrêter le lot proprement et le dire dans le compte rendu.
2. **`playwright:browser_run_code_unsafe`, `filename` = `<pw>/ft-connexion.js`.** Il branche l'écouteur de
   téléchargements, ouvre les recherches sauvegardées, rend la fenêtre visible si la connexion
   est demandée (sans forcer le focus), et attend jusqu'à 4 min. Retour attendu :
   `connecte: true` et la liste `recherches`. `connecte: false` → redemander une fois, relancer.
   **Enchaîner sans traîner** : la session peut tomber sans cause identifiée, même si
   elle tient parfois plus de 9 min sans activité.
3. **Recherche enregistrée d'abord.** Elle rappelle mot-clé **et** filtres. Liste des recherches existantes :
   `references/annexes.md`, section « Recherches enregistrées ».

   La lancer, depuis le dossier de la session :

   ```bash
   node "<skill>/scripts/playwright.js" recherche "<nom de la recherche enregistrée>"
   ```

   puis `playwright:browser_run_code_unsafe`, `filename` = `<pw>/ft-recherche.js`. Contrôler
   l'en-tête « N résultats pour : X » et les filtres affichés (`playwright:browser_snapshot`).
   Commande testée hors site seulement (22/11/2026) : au premier lot réel, si la recherche n'est pas
   trouvée ou l'en-tête faux, s'arrêter et le signaler plutôt que d'improviser un script.
4. **Nouvelle requête** (aucune recherche enregistrée ne convient) : mot-clé posé par
   l'interface, puis filtres, en suivant `references/annexes.md`, section « Nouvelle requête ».
   L'en-tête « N résultats pour : X » fait foi, pas les tags. Puis « Enregistrez votre
   recherche », nom en ASCII sans `<`, **case d'abonnement décochée** (elle déclenche des
   e-mails d'alerte), et ajouter la ligne dans `references/annexes.md`. **Étape obligatoire,
   avant le premier profil** : sautée au premier lot mdc (26/11/2026), elle oblige à reposer
   mot-clé et filtres à la main au lot suivant. Vérifier aussi qu'aucun filtre d'un lot précédent
   n'est resté actif (« Profil mis à jour < 3 mois » l'était ce jour-là).
5. **Marquer le début du lot**, juste avant le premier CV :
   `bash "<skill>/scripts/ocr-par-tour.sh" 0 "<tmp>/cv.tsv"`.

Julien peut réduire la fenêtre : le parcours tourne à pleine vitesse (annexes, « Pourquoi Playwright »).

**Barrière :** `ft-connexion.js` a rendu `connecte: true`, l'en-tête affiche la bonne requête,
les filtres affichés sont ceux de la Phase 0, et la recherche est enregistrée (son nom figure
dans `references/annexes.md`).

## Phase 3 — Parcourir les profils

1. **`filename` = `<pw>/ft-extraction.js`.** Il ouvre le premier profil d'un vrai clic (un
   `.click()` JavaScript ne l'ouvre pas), injecte les noms connus et
   `scripts/extraction-profils.js`, lance un premier tour vers la cible, attend que les CV soient
   enregistrés, puis exporte le journal. Retour : `run` (compteurs du tour), `cv_enregistres`,
   `erreurs`, `journal`, et `connus` (`noms`, `ecartes` : doivent égaler les comptes de `situer`).
   **Ne jamais le relancer sur la même page** : il réinjecterait le script.
2. **Après chaque tour** qui a téléchargé des CV :
   `bash "<skill>/scripts/ocr-par-tour.sh" <n> "<tmp>/cv.tsv"`, n = 1, 2, … Il sort les CV du
   tour du dossier du lot et les lit pendant que le tour suivant tourne.
3. **Tours suivants : `filename` = `<pw>/ft-suite.js`**, tant que `run.arret` vaut `budget` et
   que `run.nouveauxTotal` n'a pas atteint la cible. Il calcule lui-même les profils qui
   manquent ; `cible … atteinte` → fin du parcours. Chaque tour s'arrête après 28 s.
4. **Fenêtre de profil vide** (v11.12.1) : le site laisse parfois la fenêtre vide après
   « Suivant ». `ft-extraction.js` et `ft-suite.js` la ferment, rouvrent le profil suivant d'un vrai
   clic et relancent le tour une fois ; le retour porte alors `rouvert` (« profil N rouvert »).
   `reouverture en echec` ou `fin de liste` : ne pas insister, point suivant.
   `run.arret` = `panneau absent…` ou `suivant introuvable` → lire l'état de la page : fin de
   liste, ou **session expirée** (URL sur `authentification-pro`). Session expirée : le journal
   des tours déjà faits est sur le disque (export à chaque tour). Le dire, et poursuivre en
   Phase 4 avec ce lot partiel ; ne pas relancer le parcours sur une page neuve, qui
   recommencerait au premier profil.
5. `erreurs` non vide ou `cv_enregistres` qui n'avance pas alors que `run.telecharges` augmente :
   voir les replis (`references/annexes.md`).
6. **Fin du parcours : `filename` = `<pw>/ft-fin.js`** (export final de `ft-journal.json`).
7. **Nouvelle recherche dans la même page** : le script la détecte à l'en-tête « N résultats pour
   : X » et remet le journal à zéro (`reset` dans le retour). Si l'en-tête n'est pas lisible,
   appeler `window.__reset()` avant (`browser_evaluate`).

Le script lit pour chaque profil nom, titre, présentation, date de mise à jour, téléphone
affiché, et télécharge le CV (avec son rang, `dlRang`). **Un profil sans CV est sauté** (second
regard après 0,8 s, puis `sansCV` dans les compteurs du tour) : il ne compte pas dans
`nouveauxTotal`, et « Afficher le numéro » n'est plus jamais cliqué. `run.sansCV` proche de
`run.total` → le bouton « Télécharger » a changé : s'arrêter et le dire.

**Les bons profils sont en tête** : la pertinence décroît avec l'ancienneté. Sur « formation
naturopathie », 1 079 résultats annoncés mais du hors-sujet au-delà de ~100. Si le vivier
pertinent est plus petit que la cible, le dire. **Ne jamais compléter avec du hors-cible.**

**Barrière :** cible atteinte (ou vivier épuisé, ou session tombée, et c'est dit), et
`ft-journal.json` présent dans le dossier de téléchargements du lot.

## Phase 4 — Lire et rattacher les CV

1. **Lire les CV** — déjà fait si `ocr-par-tour.sh` a tourné après chaque tour ; sinon, pour un
   petit lot :

   ```bash
   bash "<skill>/scripts/emails-depuis-cv.sh" <minutes depuis le début du lot> "<tmp>/cv.tsv"
   ```

   Une ligne courte par CV, dans l'ordre réel de téléchargement : `rang fichier email
   téléphone`. `ERREUR : pdftotext absent` (ou tesseract) → le signaler et s'arrêter : sans OCR,
   presque aucun email ne sort, ce qui se lirait à tort comme un vivier pauvre.

   L'email est lu par `scripts/email-cv.js` (tests : `node --test tests/email-cv.test.js`).
   Il **recolle** une partie locale coupée en fin de ligne (CV en deux
   colonnes : « …VANDERMEU » puis « LEN@… ») ou séparée par une espace (« prenom. nom@… »), et le
   marque `[RECOLLE]` ; il **retire** les caractères de tête parasites (`_`, `.`, `-` collés par
   l'icône d'enveloppe). Il ne corrige jamais une lettre mal lue : il la signale (étape 2).
2. **Revue** :

   ```bash
   node "<skill>/scripts/assembler.js" revue "<tmp>/cv.tsv"
   ```

   Il lit le `ft-journal*.json` le plus récent du dossier de téléchargements du lot, **refusé
   s'il a plus de 2 h** (export bloqué → vieux journal), et n'en garde que la dernière
   recherche. Une ligne par nouveau profil : `pag | nom | titre | CV | présentation`, puis les
   comptes. Le CV est rattaché **par nom** (le CV porte le nom, le téléphone ou un email au nom
   du profil) ou **par ordre** (entre deux ancres, autant de CV que de profils). Sinon :
   `incertain` (email laissé vide) ou `non recu`. Les ancres retenues forment la plus longue
   suite cohérente : une ancre fausse (un CV qui cite un autre candidat) ne décale plus les
   autres. Si le CV contient plusieurs emails, celui qui porte le nom du candidat l'emporte.

   **Email douteux** : partie locale de moins de 3 caractères ; ou, quand le CV porte le
   nom du candidat, partie locale qui ne partage rien avec son nom ou son prénom ; ou « l » collé
   au nom en fin de partie locale (« 1 » lu « l »). Le motif part dans la `Note`. **Relire
   l'email sur le CV** (page 1, à l'œil) avant `lot`, et corriger par `choix.json`
   (`{"Fonction": "…", "Email": "…"}`). Même chose pour `email recolle`.

## Phase 5 — Publier : Notion, relecture

```bash
node "<skill>/scripts/assembler.js" lot --choix "<tmp>/choix.json" --requete "<requête exacte>" --date <AAAA-MM-JJ> --sortie "<tmp>/lot.json" "<tmp>/cv.tsv"
node "<skill>/scripts/notion.js" publier "<tmp>/lot.json"
```

`assembler.js lot` remplit toutes les colonnes, dont la `Note` : présentation du candidat telle
qu'il l'a écrite, puis les motifs après ` — ` (`CV non recu`, `email non trouve`,
`PDF illisible`, `email reconstruit`, `email recolle sur deux morceaux`, `email douteux (…)`,
`appariement incertain`, `profil anonyme`, `telephone non trouve`). Ce n'est pas une analyse du CV. **Aucun champ vide sans motif**
(Julien).

**Aucune localisation** (Julien n'en a pas besoin). Ni commune, ni
adresse, ni code postal : ni lus sur la page, ni tirés du CV, ni écrits dans Notion. `notion.js` refuse une colonne `Commune`. Le texte du CV (adresse comprise) ne sert
qu'à trouver email, téléphone et nom, dans `cv.tsv`, mis à la corbeille en Phase 6.

Il **dépose les CV sur Google Drive** : une copie de chaque CV rattaché à un profil gardé, dans
`G:/Mon Drive/01 ECOLE NATURO/CV France Travail` (Google Drive pour ordinateur ; `--drive` ou
`FT_CV_DRIVE` pour un autre dossier), sous « Prénom Nom AAAA-MM-JJ.pdf ». Le nom vient de la
fiche (corrigée par `choix.json` pour un anonyme identifié), la date de `--date`. Ne partent
pas : un CV `incertain` (nom pas sûr) et un profil resté anonyme. Un fichier déjà là à
l'identique n'est pas recopié ; un homonyme reçoit « (2) ». Sortie à lire : `CV deposes sur
Drive : N`. `ATTENTION : CV non deposes` (Drive non monté) → le dire et relancer `lot` une fois
Drive revenu, **avant** `nettoyer-cv.sh`, qui met les originaux à la corbeille.

Il range aussi les **hors-cible** : une empreinte par profil écarté (celle du nom ; pour un anonyme, celle de son texte de présentation, v11.15), jamais un nom en clair, rien dans
Notion ; les lots suivants les sautent. Détail : `references/notion.md`, section « Empreintes hors-cible ».

`publier` fait tout en un appel : reprise de la file d'attente, **retrait des doublons** (listés
`doublon retire : …` ; même email, même téléphone, ou même nom + prénom ; un anonyme seulement
par email ou téléphone), création des fiches, puis **relecture** `relu=N attendu=N notes_vides=0`.
Détail : `references/notion.md`, section « Ce que fait publier ».

`--sec` simule (validation + doublons) sans rien écrire.
Le script refuse une colonne inconnue, un `Nom` ou une `Requete` absents, une `Note` vide, et
tout `Statut = Ecarte`.

**Codes de sortie.** `0` : tout est bon. `2` : relecture fausse ou `Note` vide — le dire avec les
chiffres. `3` : **échec Notion** (panne, jeton refusé, 429 persistant) ; les fiches non écrites
sont dans la file d'attente locale
(`~/.france-travail-extraction/notion-attente.json`, données de candidats, jamais
versionnée). Le dire tout de suite, en première ligne, avec le message de Notion et le nombre de
fiches en attente. Ne pas relancer en boucle : **une** reprise (`notion.js reprendre`) après
quelques minutes, puis continuer le run. La reprise ne recrée jamais une fiche déjà arrivée.

- **Jamais de fiche « Ecarte ».** Julien ne veut plus voir de personnes écartées : un hors-cible
  ne s'écrit pas, il laisse seulement son empreinte (ci-dessus).
- **Écrire tous les candidats retenus, y compris sans email** : ils servent à la dédup du
  prochain lot.
- **Écriture refusée ou partielle** → ne pas relancer en aveugle : `publier` à nouveau retire
  lui-même ce qui est déjà arrivé (doublons), et n'écrit que ce qui manque.

Colonnes de la base (identifiants ASCII, `Note` jamais vide, `Statut` `A importer` par défaut) :
`references/notion.md`, section « Colonnes ». `publier` refuse une colonne inconnue.

**Barrière :** `lot` a affiché `CV deposes sur Drive : N`, et `publier` a rendu le code 0 — ou
2 / 3 avec l'écart ou la file d'attente annoncés. **Ne pas annoncer que le lot est écrit sans la ligne `relu=N attendu=N`.**

## Phase 6 — Vider, puis rendre compte

### Vider les fichiers du lot

Une fois la barrière de la Phase 5 franchie, et seulement là, **depuis le dossier de la
session** :

```bash
bash "<skill>/scripts/nettoyer-cv.sh" "<tmp>/cv.tsv" "<tmp>/choix.json" "<tmp>/lot.json" "<tmp>/connus.json"
```

Il envoie à la corbeille le dossier de téléchargements du lot en entier (CV, journal, dossiers
de tour), les copies que le serveur MCP garde dans `.playwright-mcp/` (`Document*.pdf`,
`ft-journal*.json`), les fichiers `ft-*.js` (ils contiennent les noms connus) et les fichiers de
travail. Il supprime aussi le fichier de jetons de `charger-secrets.sh`, et garde
`ecartes.json`. Il rend `N element(s) mis a la corbeille, 0 echec(s), 0 CV du lot encore dans …`.
Raison : données de candidats (RGPD), et un CV resté là fait refuser le lot suivant par
`playwright.js`.
