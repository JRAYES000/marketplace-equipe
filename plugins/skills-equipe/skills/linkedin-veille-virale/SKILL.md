---
name: linkedin-veille-virale
disable-model-invocation: true
description: >
  Surveille les comptes LinkedIn suivis, repère les posts au meilleur score d'engagement et rédige
  un post inspiré, ancré sur un fait réel de Julien, pour julien-agency. Pour « fais la veille du
  jour », « cherche un post à recycler pour julien-agency », « veille LinkedIn ». Pas pour
  expliquer pourquoi un post précis a marché. Activation manuelle : sur demande explicite
  uniquement.
---

# linkedin-veille-virale

> **État au 24/12/2026, à lire avant de lancer** (source : `CLAUDE.md` du dépôt `JRAYES000/cadence`).
>
> - **Un seul compte : `julien-agency`.** `julien-partners` est retiré depuis le 04/12/2026 (profil
>   restreint par LinkedIn) et le workflow 38 refuse `partners` : ne rien rédiger ni programmer pour lui.
> - **Hors pause, la veille tourne déjà seule chaque matin** (agent `agents/veille_virale` de Cadence, 06:15
>   Paris) : il dépose ses posts en `en_validation` dans `publications_linkedin`, avec une `source`
>   qui commence par `agent-veille-virale`. Ces posts comptent dans le quota de 3 par semaine, et un post
>   source déjà traité ne se refait pas : `relever.js` lit la table et s'en charge.
>   Pause = `veille_virale` dans la clé `pauses` de la table n8n `cadence_reglages` (`wxshEwBYa9Qu9Y59`, projet
>   `2MVl33qcS1OYz0eZ`) ; en pause depuis le 24/12/2026.
> - **Relevé par GetAnyAPI** (`relever.js`). Le jeton Apify de la skill est révoqué (401 le 24/12/2026).

Sommaire : Règles · Déroulé · Point de situation · Comptes à surveiller · Variables
d'environnement · Garde-fous · Publication · Bilan et suivi à 7 jours · Pièges · Annexes.

## Règles

**Règles de Julien du 14/10/2026** (détail : `linkedin-mise-en-forme`, règle 0) : un post de
veille est un post comme les autres. 2 posts par jour et par compte au plus, sujet absent du
compte depuis 30 jours (registre `linkedin/sujets.csv`), lien en commentaire, aucune précaution, et le
client visé doit s'arrêter de défiler.

**Règle 2 appliquée à la veille** : le post viral d'un autre compte donne l'idée, jamais le fait.
Le post part d'un fait réel de Julien (mission, chiffre, cas client non nommé). Sans fait réel à y
accrocher, on ne le rédige pas, et aucun cas n'est fabriqué pour l'illustrer. Ne pas citer l'auteur, ne
pas traduire son post, ne reprendre aucune de ses phrases (pas même quatre mots de suite) ; une donnée
publique qu'il cite se reprend avec sa source.

**Quota propre à la veille** : 3 posts de veille par semaine et par compte au plus. Deux posts de
veille le même jour sont permis (règle « jamais deux le même jour » levée le 29/11/2026 : aucune
pénalité LinkedIn documentée). Il s'ajoute à la limite de 2 posts par jour tous types confondus : les deux s'appliquent.

**Forme** : `linkedin-mise-en-forme` fait foi ; cette skill ne recopie pas ses critères.

## Déroulé

1. **Relever** : `node relever.js --cle <fichier>` (ou `ANYAPI_KEY`, voir « Variables »). En un appel : quota de
   la semaine et posts source déjà traités (table n8n), derniers posts des 18 comptes, tri, textes des
   6 plus hauts ratios. Environ 0,07 $ (0,004 $ par compte au 24/12/2026, chaque appel plafonné). « TABLE N8N NON
   LUE » : lire les lignes de `publications_linkedin` par le MCP `n8n` avant de choisir.
2. **Tri** : score `(réactions + 3 × commentaires + 5 × partages) / abonnés`. Un post n'est gardé que s'il
   dépasse `seuil_score` et a moins de `fenetre_jours` (`reglage-score.json`). Les abonnés viennent de
   `abonnes-comptes.json` ; un auteur sans abonnés connus est écarté.
3. **Choisir** parmi les retenus : d'abord un fait réel de Julien à y accrocher (donné dans la conversation, sinon
   `agents/veille_virale/corpus.md` du dépôt cadence, ses posts déjà publiés), puis le plus haut `ratio
   auteur` (engagement du post / médiane des autres posts du même auteur). Sous 2, le post est ordinaire
   pour cet auteur, ou trop frais s'il a moins de 2 jours. Repère d'usage, pas un seuil prouvé ; `?` = moins de 10 posts pour comparer. « texte seul ou carrousel » : ouvrir le lien, un
   carrousel s'écarte (son contenu est dans les pages).
   La session Claude **écrit elle-même** le post inspiré, dans le ton de `reglages-comptes.json`.
4. **Quota** : 3/3 affiché par `relever.js` pour la semaine visée = ne rien proposer pour cette semaine.
   `validerQuotaHebdomadaire` ne connaît que le registre local.
5. Contrôle de forme, puis programmation par n8n (voir « Publication »).

**Essai à blanc** : `node dry-run.js` rejoue tri, quota et contrôles sur la fixture, sans réseau ni
dépense. Sortie dans `dry-run-sortie/dernier-dry-run.json` (non suivi).

## Point de situation

Demande d'état sans nouvelle veille : `node relever.js --quota` (gratuit, sans clé GetAnyAPI) : quota réel et posts de
veille de la semaine et à venir, ceux de l'agent du matin compris. `node etat.js` ajoute ce qui est propre à
cette machine : dernier relevé, posts de moins de 30 jours prêts dans `a-publier/`, registre local. Pour une
veille, passer directement à `relever.js`.

## Comptes à surveiller

10 influenceurs américains sur l'IA appliquée au business, aux PME et aux indépendants
(`comptes-a-surveiller.txt`, méthode :
[../../references/comptes-a-surveiller-veille-20260914.md](../../references/comptes-a-surveiller-veille-20260914.md))
et 8 comptes francophones (organismes de formation). Une page d'entreprise ne convient pas : `relever.js` ne lit que des profils (`/in/…`).

`node relever.js --abonnes` rafraîchit `abonnes-comptes.json` (moins de 0,01 $), dans un clone du dépôt, à
commiter ; `relever.js` le réclame après 90 jours. **Jamais de relevé en série par le navigateur connecté
au compte de Julien** : LinkedIn interdit la copie automatisée et peut restreindre le compte qui la fait.

## Variables d'environnement (`.env.example`)

Chaque script CLI sauf `etat.js` charge le `.env` de la skill par `chargerEnvLocal()`
(`lib/charger-env.js`), sans écraser une variable définie ni afficher de valeur. Une clé manquante
arrête le script avec un message explicite.

- `ANYAPI_KEY` : requis par `relever.js`, sinon `--cle <fichier>`. Chez Julien, en un seul appel, `F` étant un
  fichier du scratchpad :
  `bash ~/.claude/scripts/coffre-registre.sh valeur ANYAPI_KEY --vers "$F" && node relever.js --cle "$F"; rm -f "$F"`
- `NOTION_TOKEN` + `NOTION_PARENT_PAGE_ID` : base « Veille & posts » (bilan, suivi à 7 jours) ; la
  page parente doit être partagée avec l'intégration.

## Garde-fous

- **Forme** : `lib/publier.js` (`publierPost`) et `dry-run.js` passent par le pont
  `lib/valider-mise-en-forme.js`, qui appelle les critères de `linkedin-mise-en-forme`
  (`../linkedin-mise-en-forme/scripts/lib.mjs`) et transforme leur rapport en refus, avant tout appel réseau. Le pont
  applique aussi les règles 2, 3 (formules) et 5 du 14/10 via `verifierTexte`.
- **Accents** : `../../lib/valider-orthographe.js` (`validerAccents`, partagé entre les skills LinkedIn), qui ignore le contenu des
  `**…**`. En cas d'échec, `contenuFinal` devient `null` et `erreurOrthographe` porte le détail.
- **Quota de veille** : `validerQuotaHebdomadaire` (semaine du lundi au dimanche,
  `debutSemaineISO`) refuse un 4e post dans la semaine (un 2e le même jour passe) ; `erreurQuota` porte
  le détail. Compte normalisé (`julien-agency` / `julien-partners`), date au format `AAAA-MM-JJ`.
- **Seuil fixe** : `seuilScore` vient uniquement de `reglage-score.json`. Si un seul post franchit
  le seuil dans la semaine, une seule proposition ; jamais un candidat plus faible pour compléter.
- Tests : `node --test`.

## Publication

**Voie réelle : workflow n8n 38** (Buffer est résilié) : une ligne dans la table
`publications_linkedin` (`format: texte`, lien en `premier_commentaire`). Colonnes, statuts et
pièges : `../../references/publication-linkedin-n8n.md`. Le contrôle se fait juste avant, sur le fichier.

**Accord permanent de Julien** pour les posts de ce compte (29/09/2026) : contrôler, programmer, puis lui
donner le lien, sans redemander.

1. Brouillon dans `linkedin/posts-nouveaux/AAAA-MM-JJ-agency-<sujet>.final.txt` du dépôt `livrables-Claude-Agency`, sujet
   inscrit dans son `linkedin/sujets.csv` avant de programmer. Gras : laisser `**ainsi**` dans le fichier et dans la table, le workflow 38 le pose à la publication.
2. Contrôler le texte : `node ../linkedin-mise-en-forme/scripts/verif-post.mjs verif <fichier> --compte julien-agency --n8n api`
   (code 1 = ne pas programmer). Sans `--compte`, la variété n'est pas mesurée.
3. Règles 1, 2, 4 et 5 (code 1 = ne pas programmer) :
   `node ../linkedin-mise-en-forme/scripts/controle-avant-publication.mjs --n8n api --brouillon <fichier> --compte julien-agency --date AAAA-MM-JJ --heure HH:MM --sujet "<libellé>"`.
   Sans ces options, il relit une vieille file Buffer et annonce « 0 constat » sans voir le brouillon.
4. Lire d'abord la clé `pauses` : si `publication` y est, prévenir Julien et ne pas la lever (un post dû pendant
   la pause passe `en_pause` et ne part pas seul à la reprise).
   Programmer par le workflow n8n 38, un jour de semaine sauf demande contraire (Julien, 13/12/2026) : ligne `a_publier`, `source` = `linkedin-veille-virale <id> <url du
   post source>` (l'agent du matin et `relever.js` y lisent le quota et les posts déjà traités). Puis,
   seulement après une programmation confirmée, inscrire le post au registre :
   ```js
   const { enregistrerPostPublie } = require('./lib/registre');
   enregistrerPostPublie('julien-agency', { date: '2026-09-16', postId: 'jason-feifer-2026-09-16', auteurOriginal: 'Jason Feifer' });
   ```
5. Une fois le post en ligne (constaté, jamais supposé), mettre à jour son entrée Notion
   (`Etat` : « Publié », lien réel).

**Terminé quand** : la ligne existe dans `publications_linkedin` (relue après écriture), le post
est au registre, et Julien a reçu la sortie brute des contrôles des étapes 2 et 3.

`publierPost` (`lib/publier.js`, appel direct à Composio) n'est pas une voie de publication : il saute les règles
1, 2 et 4, la file et l'anti-doublon.

## Bilan et suivi à 7 jours

- **Bilan** : `node bilan.js <compte> --dataSourceId <id>` (ou `NOTION_VEILLE_DATA_SOURCE_ID`) :
  30 jours, formats et sujets les plus performants. Signale un échantillon de moins de 10 entrées
  plutôt que de conclure.
- **Suivi à 7 jours** : la session lit les chiffres sur la capture collée (pas d'OCR), puis
  ```
  node mettre-a-jour-stats.js --titre "Le vrai coût d'un recrutement -- adapté de Codie Sanchez" --vues 1500 --reactions 40 --commentaires 6 --bilan Neutre
  ```
  Refus si le titre correspond à plusieurs entrées.

## Pièges

- Le registre ne se remplit que si la session appelle `enregistrerPostPublie` après la
  programmation ; il ne protège que les lancements suivants.
- `data/` (registre, résultats réels) est propre à chaque machine et non versionné : absent, le
  quota de `etat.js` affiche 0/3 quoi qu'il ait été publié ailleurs. Celui de `relever.js` fait foi.
- Réponse Notion ou Composio malformée, registre corrompu : messages explicites, pas
  d'exception brute.

## Annexes

- [references/evals.md](references/evals.md) : cas de test à rejouer après une modification.
- [references/historique.md](references/historique.md) : ancien corps complet (rebranchement du
  pont sur `linkedin-mise-en-forme`, audit du 15/09, incidents).
- [../../references/linkedin-veille-historique.md](../../references/linkedin-veille-historique.md) :
  score d'engagement, choix des comptes, déblocages Notion, ancienne programmation Buffer.
