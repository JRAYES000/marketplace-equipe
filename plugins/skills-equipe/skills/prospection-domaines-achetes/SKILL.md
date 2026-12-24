---
name: prospection-domaines-achetes
disable-model-invocation: true
description: >
  Ajoute un lot de nouvelles lignes à la base Notion « Domaines achetés — Claude Partners » : liste
  quotidienne AFNIC des .fr créés, e-mail du titulaire lu au registre, vérification Icypeas puis ZeroBounce,
  lecture du site, variantes de premier e-mail (A, B, C, et D très courte) et chargement du lot en brouillon
  dans Warmbly. Sur demande explicite de Julien seulement, pour « ajoute des lignes à la base des
  domaines », « nouveau lot de domaines achetés », « prépare un lot de domaines ». Rien n'est
  envoyé. Rédaction d'un autre e-mail à froid : email-prospection. Activation manuelle : sur
  demande explicite uniquement, même si un nom de domaine ou la prospection est mentionné.
metadata:
  version: '1.9.0'
---

# Prospection par achat de domaine

Un lot = des domaines .fr créés un jour donné, dont le titulaire a laissé un e-mail lisible au
registre, contactés à J+7. Base Notion : page « Prospection par achat de domaine », base
`439e7fe5-dbf8-8162-b9d9-faca2ee76c75`. Contexte et mesures du test : `docs/prospection/plan-signal-nouveaux-domaines.md`.

**Rien ne part d'ici.** La skill s'arrête aux campagnes Warmbly en brouillon (une par variante) et à un test reçu
par Julien. Le démarrage (`POST campaigns/<id>/start`) n'est dans aucun script : il demande son
accord explicite, donné après avoir vu les tests, et cet accord ne vaut que pour ce lot.

## Règles fixées par Julien (17/12/2026)

- **Une ligne entre dans la base seulement si son e-mail a été lu au registre.** Jamais d'adresse
  devinée ni reconstituée. Sortent : titulaire masqué, adresse-relais du bureau d'enregistrement,
  adresse générique (`contact@`, `info@`…), domaine redirigé vers un site existant, société de
  plus de 50 salariés.
- **Toute adresse est vérifiée avant d'être gardée** : Icypeas (gratuit) d'abord, ZeroBounce pour
  tout ce qu'il ne valide pas (24/12/2026). Seul le verdict « Valide » reste. Les autres partent à la corbeille Notion.
- **Les sites sont relus le jour de l'envoi.** Un fait lu la veille ne vaut plus.
- **Tout lot rédigé est chargé dans Warmbly**, en brouillon.
- **Aucune adresse postale** en pied de mail. La dernière ligne dit d'où viennent les coordonnées
  et comment s'opposer.
- **Interdits dans tout e-mail** : CPF, Mon Compte Formation, France Travail, Madagascar,
  Perplexity, « miracle », « gratuit », point d'exclamation, « suite à », tiret long, apostrophe
  courbe, guillemets français, espace insécable (liste `BAN` de `scripts/mails.py`, qui fait
  foi). Seule exception : le post-scriptum fixe sur les formations (constante `PS`).
- **Post-scriptum sur les formations** (demande de Julien du 18/12/2026), après la question,
  avant la signature : « finançables par un OPCO ou France Travail », avec Autonomia nommée
  comme organisme de formation. Jamais « pris en charge par l'État », ni Régions, ni CPF.
- **Aucune phrase de présentation dans le corps** (décision de Julien du 18/12/2026) : ni « Je
  suis Julien Rayes », ni la preuve École Naturo. La signature dit qui écrit.
- **L'accroche ouvre le mail et frappe** (décision de Julien du 18/12/2026) : une affirmation
  frontale sur ce que le prospect perd, avant toute mention du site. « J'ai regardé » vient en
  deuxième ligne, jamais « J'ai lu ». Vouvoiement, phrases sèches, 100 à 125 mots visés hors
  post-scriptum.
- `docs/prospection/protocole-envoi.md` fait foi pour l'envoi : 8 e-mails par jour et par boîte
  (sauf plafond relevé par Julien : `CAP` de `scripts/warmbly.py`),
  coupure à 5 % de rebond, une ligne au journal des vagues le jour du démarrage, relevés à 24 h
  et à 72 h.

## Avant de commencer

- Scripts dans `scripts/`, lancés depuis ce dossier. Sans `--write`, aucun n'écrit. Aucun
  n'affiche d'adresse. Mal appelé, chacun affiche son mode d'emploi.
- Les fichiers de travail vont dans le scratchpad : écrire son chemin absolu en toutes lettres
  dans chaque commande (noté `<scratch>` ici). Une variable de shell ne survit pas d'un appel à
  l'autre.
- Jeton Notion : `bash ~/.claude/scripts/coffre-registre.sh valeur NOTION_TOKEN --vers <scratch>/notion.txt`,
  puis préfixer chaque commande qui touche Notion de `NOTION_TOKEN="$(cat <scratch>/notion.txt)"` : celui
  de la machine peut ne pas lire la base. Supprimer le fichier à la fin.
- Notion a déjà répondu 500 pendant plusieurs minutes : un appel peut attendre jusqu'à 9 minutes.
  Lancer les commandes Notion avec un délai d'outil de 10 minutes.
- Warmbly : notes d'API et pièges dans `references/warmbly-api.md`, à lire avant l'étape 5.

## Les cinq étapes

### 1. Collecter

```bash
python scripts/base.py dates
python scripts/sonder.py 20261216 300 <scratch>/rows.json
python scripts/base.py ajouter <scratch>/rows.json
```

`dates` (lecture seule) compte les lignes déjà en base et celles encore libres, par date de création.
`sonder.py` prend la date de création des domaines, la taille du tirage (0 = toute la liste) et le fichier de sortie. La liste
AFNIC d'un jour reste en ligne 7 jours. **Compter 21 minutes pour 300 domaines (24/12/2026) : lancer en
arrière-plan** (`run_in_background`, `timeout` 2400000 : à 10 minutes, l'outil coupe), jamais deux tirages à la fois :
le registre ralentit après environ 150 lectures, puis chaque domaine prend plus de 5 s (450 domaines au plus dans ce délai). Coupé, il reprend où il en était avec
la même commande. Second tirage du même jour : ajouter le nombre déjà tiré
(`… 300 <scratch>/rows2.json 300`), sinon les mêmes domaines ressortent. Repère du 17/12 : 131 e-mails lus au
registre sur 300. Lire les comptes de `ajouter` (doublons par domaine et par
adresse, écartés), puis relancer avec `--write`. Les lignes arrivent en « Non vérifié ».

### 2. Vérifier par Icypeas, puis ZeroBounce

1. `python scripts/base.py emails <scratch>/emails.json`
2. `python scripts/verifier-emails.py <scratch>/emails.json <scratch>/verdicts.json` : Icypeas
   en accès Instant (0 $, offre temporaire), puis ZeroBounce (0,0032 $ l'adresse) pour les refus et les
   adresses génériques. Annoncer le coût à Julien avant un lot de plus de 500 adresses. Un refus
   d'Icypeas seul n'écarte jamais une ligne : 4 adresses refusées sur 40 étaient valides (24/12/2026).
3. CLI Composio absent du poste (le script le dit) : `ZEROBOUNCE_BATCH_VALIDATE_EMAILS` par le
   connecteur, 200 adresses par appel, verdicts bruts écrits dans `verdicts.json` sous la forme
   `{"adresse": "valid"}`. S'il réclame une connexion, ne pas reconnecter de compte ZeroBounce :
   l'accès Instant est bloqué tant qu'un compte est connecté.
4. `python scripts/base.py verdicts <scratch>/verdicts.json`, puis `--write`.

### 3. Nommer le lot et lire les sites, le jour même

```bash
python scripts/base.py lot "Nom du lot" 30 --jour=2026-12-16 --write
python scripts/base.py resonder "Nom du lot" <scratch>/sites.json --write
```

`lot` prend N lignes « Valide », « Site en ligne », encore sans lot. `--jour`, facultatif, ne garde que ces dates
de création (plusieurs séparées par une virgule). Sans `--write`, il affiche ce qui reste par date.
`resonder` relit chaque page d'accueil (titre et texte dans `sites.json`) et date le contrôle. Il ne déclasse jamais seul un
site « en ligne » : un site écrit en JavaScript se lit comme une coquille vide. Ces lignes
sortent en « A OUVRIR » : les ouvrir dans le navigateur, puis trancher.

```bash
python scripts/base.py etat domaine.fr "Site en ligne" --write
```

Ne garder pour les e-mails que les sites lisibles. Écarter à la lecture, en notant la raison :
page vide ou protégée ; hors cible (association, page familiale, site scolaire) ; concurrent qui
vend lui-même de la visibilité Google ou IA ; offre douteuse. Sortir chaque ligne écartée du lot, sinon
l'audience ne tombe pas juste : `python scripts/base.py ecarter domaine.fr "raison" --write` (lot « Écartés à la lecture »,
raison datée dans « Notes »).

### 4. Écrire les e-mails

Écrire `lot.json` à la main, une entrée par site, à partir du seul texte lu à l'étape 3 (format
en tête de `scripts/mails.py`). Chaque champ reprend un fait visible sur le site : aucune
supposition sur les clients, aucune promesse de santé reprise d'un site de soin. Sans prénom au
registre, `"salut": "Bonjour,"`. Apostrophes droites partout.

**Budget de mots** : 160 par mail, texte fixe et post-scriptum compris. Il reste aux champs de la ligne (`q`,
`nom`, `fait`, le domaine) environ 26 mots dans A, 34 dans B, 31 dans C. Viser un `fait` de 10
mots au plus.

**Variante D, sur preuve seulement** (Julien, 18/12/2026). Deux phrases, sans PS ni gras : « J'ai tapé
"<q>" dans Google et dans ChatGPT : <domaine> n'apparaît dans aucun des deux. Je vous envoie les deux
captures ? ». Elle affirme un fait, donc il se vérifie ligne par ligne, le jour où le lot se prépare :

1. Google : MCP OpenSEO `get_serp_results` sur `q` (projet claudeagency.fr, France). Ni le domaine ni
   le nom de l'entreprise dans les dix premiers résultats, la carte Google, ni un extrait d'annuaire.
2. ChatGPT : `explore_prompt` sur `q`, mot pour mot. Ni cité dans le texte, ni dans les sources.
3. Les deux sont vrais : ajouter `"verif_d": "AAAA-MM-JJ"` à la ligne de `lot.json`. `mails.py` la
   passe alors en D ; sans ce champ, aucune ligne ne reçoit D. Un seul des deux est faux : pas de D.

La vérification porte sur la première page de Google, pas au-delà : le dire à Julien. Garder l'adresse
`prompt-explorer` rendue par `explore_prompt` : c'est la source des « deux captures » à envoyer à qui
répond. Mesure du 18/12 sur Test 2 : 22 lignes sur 31 sondées étaient absentes de Google.

```bash
python scripts/mails.py <scratch>/lot.json "Nom du lot"
```

Le script liste d'un coup toutes les lignes fautives (trop longue, mot interdit, objet hors de 3
à 8 mots) et le budget restant. Lire les exemples, puis `--write` : il refuse une ligne
absente de la base, non « Valide » ou déjà rangée dans un autre lot, écrit les six colonnes
(« Objet A » à « Mail C ») et le lot, répartit A, B, C à parts égales, puis relit. Une ligne
qui porte `verif_d` reçoit en plus « Objet D » et « Mail D » (colonnes créées au besoin) et passe
en variante D, même si elle avait déjà A, B ou C.

`lot.json` perdu ou base modifiée à la main : `python scripts/mails.py --export "Nom du lot" <scratch>/lot.json`
le reconstruit depuis les mails de Notion.

Texte des gabarits et raisons de chaque choix : `references/gabarits.md`, à lire avant de toucher
une phrase. Montrer à Julien un e-mail complet par variante dans le fil, en clair, avant l'étape 5.

### 5. Charger dans Warmbly

```bash
python scripts/warmbly.py charger <scratch>/lot.json "Nom du lot"
python scripts/warmbly.py charger <scratch>/lot.json "Nom du lot" --write --test contact@claudeagency.fr
```

Crée les contacts, puis **une campagne en brouillon par variante**, y rattache les contacts,
envoie un test par variante et relit : statut, boîtes, corps identique, audience égale au lot.
La boîte d'envoi du test tourne avec la variante et le jour, parmi les huit de `scripts/warmbly.py`.
Une ligne dont la variante a changé dans Notion (passage en D) : son contact est supprimé puis
recréé sous la nouvelle variante, seule façon de le sortir de son ancienne campagne. Possible tant
que tout le lot est en brouillon ; l'audience relue de chaque campagne le confirme.
Lire ensuite les tests dans la boîte : gras, prénom, signature, ligne « stop », dossier d'arrivée.

- **Gabarit modifié** (`mails.py`) : `mails.py --write`, puis relancer `charger --write --test`.
  Corps, objet, boîtes et réglages des brouillons sont reposés à chaque passage.
- **Le script s'arrête sans rien écrire** si une campagne du lot a quitté le brouillon (un lot
  démarré ne se recharge pas : nouvelles lignes = nouveau nom de lot), si un contact n'a pas pu
  être créé, ou si un contact déjà chargé porte d'autres champs que `lot.json` (à corriger dans
  l'interface Warmbly).

## Le jour de l'envoi

```bash
python scripts/base.py resonder "Nom du lot" <scratch>/sites.json --write
python scripts/warmbly.py controle "Nom du lot"
```

`controle` est en lecture seule et sort en code 1 dès qu'un point est rouge : adresses
« Valide », sites relus le jour même, boîtes actives entre 5 par jour et leur plafond, avec SPF, DKIM et DMARC
contrôlés depuis moins de 7 jours, campagnes complètes, sans en-tête de désabonnement et avec garde-fou,
audience égale au nombre de lignes, heure de Paris dans la fenêtre (7 j/7, 8 h-23 h).
**Ne demander le démarrage à Julien que sur un contrôle vert**, en lui montrant la sortie. Une boîte sous son plafond est en
remontée, rien à corriger. Changer un plafond ne se fait que sur sa décision : il touche les
autres campagnes qui passent par la même boîte.

Une fois le démarrage fait sur son accord :

1. Ajouter la ligne du jour au « Journal des vagues » de `docs/prospection/protocole-envoi.md`.
2. `python scripts/warmbly.py journaux "Nom du lot"` à 24 h et à 72 h : mails partis, rebonds,
   taux cumulé des campagnes du lot. Au-delà de 5 %, les arrêter le jour même et le dire à
   Julien. Le garde-fou de Warmbly ne suffit pas sur un petit lot (il attend 10 envois par
   campagne).
3. **Le suivi dans Notion est automatique** (workflow n8n 115, toutes les heures à la minute 5,
   `scripts/suivi_n8n.py`) : heure de départ de chaque mail dans « Date d'envoi » (heure de
   Paris) et ligne en « Contacté » ; « Réponse le », « Répondu » et texte de la réponse (colonne « Réponse ») dès qu'une réponse est datée
   dans Warmbly, puis statut trié par Claude Haiku (Intéressé, Pas intéressé, Ne pas contacter + liste de
   suppression Warmbly ; Répondu si rien ne tranche) ; « Rebond » coché si le mail revient. Il suit toute ligne qui porte une
   « Variante » et dont la campagne s'appelle « Domaines … » : un nouveau lot n'y demande rien.
   Il échoue sans rien écrire si la lettre de la campagne d'envoi diffère de la « Variante ».
   Le report d'une réponse est vu sur un cas réel (20/12/2026), celui d'un rebond pas encore : à
   contrôler au premier rebond. `python scripts/warmbly.py envois "Nom du lot" --write`
   reste pour forcer un lot à la main, `base.py statut` pour un statut posé sur tout un lot.
   Lire chaque réponse triée, corriger à la main un statut faux et signaler à Julien chaque « Intéressé ».
4. Un « stop » en réponse : lire la colonne « Réponse » du lot dans Notion chaque jour d'envoi (les 4 réponses
   reçues au 24/12/2026 y sont ; l'Unibox de Warmbly n'en montrait qu'une sans `folder=archive`) ; passer la ligne en « Ne pas contacter » ; vérifier que l'adresse est dans la liste de suppression de Warmbly
   (`GET suppressions`, filtre `q` sur l'adresse, pas sur le domaine du site), sinon l'y ajouter
   (`POST suppressions`, forme dans `references/warmbly-api.md`). La suppression automatique est prouvée
   sur une vraie réponse (20/12/2026).

## Rendre compte

Critères à reprendre un par un, sortie brute à l'appui : lignes ajoutées et relues ; toutes les
adresses du lot en « Valide » ; date du contrôle des sites = jour de l'envoi ; mails identiques
au texte écrit ; campagnes en brouillon, audience égale au lot, test lu. Rappeler la taille du
test : en dessous d'une centaine de lignes par variante, un écart entre A, B, C et D ne prouve rien.

## Compteur et secteur (17/12/2026)

- **Le nombre de lignes s'affiche en tête de la base** (sa description). `ajouter --write` et
  `verdicts --write` le réécrivent ; après un ajout ou une suppression à la main :
  `python scripts/base.py compteur`.
- **Colonne « Secteur »** : 30 options au plus, déjà créées. Une ligne ajoutée arrive sans
  secteur : le choisir à la lecture du site (étape 3), dans la liste existante, sans créer
  d'option. Site illisible ou page d'attente sans indice : « Non déterminé ».
- La base est une page à part entière (plus un bloc dans la page « Prospection par achat de
  domaine ») : c'est ce qui garde la barre de défilement horizontale en bas de l'écran.

## Vues Notion

« Vue courte », « Tout », « Mails de test » (filtre sur le lot), « Test A/B/C » (lignes qui
portent une variante, groupées par variante : c'est là que se compare le taux de réponse de A,
B et C). Une nouvelle colonne apparaît dans toutes les vues : la masquer là où elle gêne avec
Composio (`NOTION_RETRIEVE_VIEW`, puis `NOTION_UPDATE_VIEW` en renvoyant toute la liste
`configuration.properties`, vérifié le 18/12/2026).
