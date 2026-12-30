# Annexes — à lire quand le sujet se présente

## Pourquoi Playwright (v10.0)

Mesuré le 04/10/2026 sur le profil Playwright `~/.chrome-claude` :

- **Pas d'API.** `recherche-profil` est une appli Apache Tapestry rendue côté serveur.
- **La double authentification ne bloque qu'une fois.** La première connexion complète (code
  compris) pose le cookie `EnrolementEffectue` (un an) : l'appareil est enrôlé. Ensuite,
  identifiant + mot de passe suffisent, sans écran de code (relevé écran par écran, 55 s). Le
  journal de juin (« Playwright bloque sur l'OTP ») date d'avant cet enrôlement.
- **La session ne survit pas à la fermeture du navigateur** : ses cookies (`JSESSIONID_CVRECHERCHE`,
  `idtkes`) sont des cookies de session. Le navigateur Playwright se relance avec chaque
  session Claude, donc chaque run se reconnecte : seul, si le mot de passe est prérempli (v11.13). Elle est aussi tombée une fois
  sans cause identifiée, alors qu'elle a tenu plus de 9 min sans activité le même jour.
- **Pas d'onglet visible à tenir.** Playwright lance Chrome avec
  `--disable-backgrounding-occluded-windows` et `--disable-renderer-backgrounding` : fenêtre
  réduite, la page reste `visible` et le parcours tourne à pleine vitesse (2 profils en 2 s).
  `arriere-plan.js` ne sert plus qu'au repli Claude in Chrome.
- **Pas d'autorisation « téléchargements multiples »**, et la souris de Julien n'est jamais
  touchée : les clics passent par le protocole.
- **Pas le navigateur intégré, ni Firecrawl.** Ils n'ont pas la session recruteur.

**Chromium de Playwright, pas Chrome** (v10.6, 08/10/2026). Le serveur MCP est lancé avec
`--browser chromium --user-data-dir ~/.chromium-claude` (dans `~/.claude.json`).
`chromium` y devient le canal `chrome-for-testing` : le binaire de `ms-playwright/chromium-<rev>`,
qui ne change qu'avec le paquet `@playwright/mcp` (version installée, jamais `@latest`). Avant, `--browser chrome` suivait
les mises à jour du Chrome de Julien, et Chrome 154 a planté à chaque téléchargement sur
l'ancien profil `.chrome-claude` (gardé, inutilisé). Si le paquet MCP est mis à jour, réinstaller
son navigateur : `node node_modules/playwright/cli.js install chromium` dans
`~/Claude/Tools/playwright-mcp`. Le nouveau profil demande l'enrôlement une fois
(code 2FA) à sa première connexion. `playwright.js preparer` purge l'historique des téléchargements du profil à chaque
lot (variable `FT_PROFIL_PLAYWRIGHT` pour un autre profil).

**Dans Claude Desktop : `scripts/navigateur.js`** (v11.12, 05/12/2026). Desktop connecte le
serveur (25 outils côté serveur) mais n'en montre qu'un à la session, `browser_emulate_media` ;
aucun réglage local ne l'explique (ni `--disallowedTools`, ni règle `deny`). `navigateur.js`
lance le même `cli.js` en stdio derrière un relais HTTP local (127.0.0.1, jeton aléatoire, état
dans `.playwright-mcp/relais.json`, journal `relais.log`), et lui déclare le dossier de la
session comme racine : `filename` reste limité à ce dossier. Testé dans Desktop : 25 outils,
état de la page et du contexte gardé sur trois appels Bash, téléchargement reçu, arrêt sans
Chromium restant. Le relais s'arrête seul après 6 h sans appel. `ERREUR : le relais Playwright
ne demarre pas` → lire `relais.log` ; chemin du paquet par `FT_PLAYWRIGHT_MCP`.

**Repli Claude in Chrome** (v9.6) si le serveur MCP Playwright manque : session ouverte dans
le Chrome de Julien, `arriere-plan.js` injecté avant tout, onglet visible en Phase 2,
téléchargements multiples autorisés, CV dans Downloads (les scripts s'y replient d'eux-mêmes
quand le dossier du lot Playwright n'existe pas). Le détail est dans l'historique git de
`SKILL.md` (v9.6).

L'email n'apparaît **jamais** dans l'interface (« masqué pour raisons de sécurité »). Il ne
s'obtient que par le CV téléchargé. Un candidat sans CV n'a donc pas d'email : c'est normal.

## Replis

| Symptôme | Cause et geste |
|---|---|
| Retour vers la page de connexion en plein run | session expirée (inactivité ou navigateur relancé) : relancer `ft-connexion.js` (il se reconnecte seul, sinon Julien), puis `ft-extraction.js` reprend (le journal saute les profils déjà vus) |
| `Connection closed` au premier CV, le serveur Playwright redémarre | **Chrome plante sur le profil** à chaque téléchargement (rapports dans `~/.chrome-claude/Crashpad/reports`), et le serveur sort sur l'erreur. Vu le 04/10/2026 après un redémarrage de Claude Desktop, réglé en vidant l'historique de téléchargements du profil : `browser_close`, vérifier qu'aucun `chrome.exe` ne tourne sur `.chrome-claude`, copier `Default/History` en `.bak`, puis vider les tables `downloads`, `downloads_url_chains` et `downloads_slices` (sqlite3 en Python). Cause exacte non prouvée. La session France Travail a survécu au plantage : relancer `ft-connexion.js`, puis reprendre la recherche. **Récidive le 08/10/2026** (85 lignes accumulées en 4 jours, Chrome 154.0.8037.98) : reproduit hors France Travail par un téléchargement sur serveur local avec ce profil, absent avec un profil neuf ou sans `History` ; ni les préférences ni les 3 téléchargements interrompus n'y sont pour rien. **Piège** : un `History-journal` laissé par un plantage annule la purge à l'ouverture suivante. Contrôle qui tranche : rouvrir la base, `downloads` doit compter 0 et `History-journal` ne doit plus exister ; sinon refaire la purge (suivie d'un `VACUUM`). À refaire tous les 2-3 lots tant que la cause n'est pas levée |
| « Browser is already in use for ~/.chromium-claude » | **Le profil Chromium ne sert qu'à une session Claude à la fois** (mesuré le 08/10/2026 : la fenêtre d'un lot fini, restée ouverte dans une session, a bloqué Playwright dans la routine). Fermer le navigateur en fin de lot, même après un échec (`navigateur.js arreter` ; `browser_close` si le lot passait par les outils MCP). Bloqué : demander à Julien de fermer la fenêtre Chromium de l'autre session ; ne jamais tuer de processus |
| `ERREUR : ecouteur de telechargements absent` | le navigateur Playwright a été relancé : relancer `ft-connexion.js` |
| `erreurs` non vide dans le retour d'un tour | un CV n'a pas pu être enregistré : le noter, il sortira `non recu` à la revue |
| `cv_enregistres` = 0 alors que `telecharges` > 0 | écouteur branché sur un autre onglet : relancer `ft-connexion.js` |
| `playwright.js` refuse : fichiers d'un lot précédent | un lot n'a pas été nettoyé : `nettoyer-cv.sh` d'abord |
| « Afficher le numéro » absent alors qu'un bloc contact existe | un scroll ou un rechargement de la section, puis conclure à l'absence de téléphone |
| `ERREUR : … absent` dans un script Bash | poppler ou tesseract manquent : le signaler, ne pas continuer sans OCR |
| `revue` montre beaucoup d'`incertain` | des CV manquent ou un fichier étranger s'est glissé : `nom-du-cv.sh` sur les CV du segment, puis corriger dans `choix.json` |

## Relire un long journal sans `__exporter()`

Repli Claude in Chrome seulement : la sortie de son pont JavaScript est tronquée **en silence**
vers 1 000 caractères. Injecter le journal dans la page puis le lire avec `get_page_text` :

```js
const a = document.createElement('article');
a.id = '__dump';
a.textContent = window.__log.filter(r => !r.deja).map(r => [r.pag, r.nom, r.titre, r.maj, r.tel, r.telecharge, r.dlRang, r.presentation].join('~')).join('\n');
document.body.insertBefore(a, document.body.firstChild);
```

Retirer l'élément ensuite. `navigator.clipboard.writeText` n'est pas une option : il bloque
jusqu'au timeout.

## Conformité (détail)

Les données traitées sont des **données personnelles de demandeurs d'emploi**. La convention
CVthèque du 29/09/2026 (dépôt `ecole-naturo-ops`,
`prospection-france-travail/convention/convention-cvtheque-france-travail-signee-2026-09-29.pdf`)
fait de l'École le responsable de traitement de la base qu'elle constitue (art. 4.1). Son
annexe 2 habilite le gérant, Antoine Rayes, et tous les salariés de l'École.

**Finalités autorisées** (art. 2) : rechercher des candidats dont le profil correspond aux
formations de l'École, les contacter pour présenter ces formations et les orienter vers
l'emploi, et constituer la base de l'École.

**Obligations**, à tenir hors du run, dans la base Notion (`references/suivi.md`) :

- informer chaque candidat, au premier contact, du responsable du traitement, de la finalité et
  de ses droits (art. 4.2) ;
- supprimer une fiche sur demande, et au plus tard **24 mois** après le dernier contact
  (la formule `A supprimer avant` retombe sur `Date extraction` quand aucun contact n'a eu lieu :
  état de la formule, choix non validé, pas une règle de la convention) ;
- ne jamais céder, louer ni vendre la base (art. 3.3).

Côté skill, depuis la v9.2 : les hors-cible ne sont jamais écrits. Seule une empreinte
(SHA-256 tronqué du « prénom nom ») reste dans `~/.france-travail-extraction/ecartes.json`,
180 jours au plus, pour ne pas retraiter la même personne. C'est une donnée pseudonymisée, pas
anonyme : un nom connu se reteste contre la liste. La supprimer efface toute trace des
hors-cible.

Depuis la v11.23 : **aucun CV n'est gardé**, ni sur le PC ni sur Drive (Julien, 24/12/2026). Il est lu,
puis effacé définitivement à la clôture de la passe. De la v9.4 à la v11.22, celui de chaque candidat
retenu était copié sur Google Drive.

## Nouvelle requête (sorti de SKILL.md le 2026-11-22)

Quand aucune recherche enregistrée ne convient (Phase 2, étape 4) :

1. **Poser le mot-clé par l'interface** (`playwright:browser_click`, `playwright:browser_type`).
   `?mot=...` est ignoré. Cliquer le champ « Métier, compétences, mots clés », taper la requête,
   cliquer la suggestion « **Ajouter : <requête>** ». Entrée vide le champ sans créer de tag. Un
   tag se retire par `li.tag span.delete`.
2. **Cliquer « Rechercher »** (`#lancerRechercheCv`). L'en-tête « N résultats pour : X » fait foi,
   pas les tags. Le bandeau `ft-header` intercepte le vrai clic (04/12/2026 : délai dépassé, puis
   clic par coordonnées sans effet) : `locator('#lancerRechercheCv').evaluate(b => b.click())`.
   Plus court : lancer une recherche enregistrée qui porte déjà les deux filtres, retirer son
   tag de mot-clé, poser le nouveau.
3. **Filtres** (« Disponibilité immédiate », « Profil mis à jour depuis moins de 3 mois »).
   « Tout réinitialiser » les retire aussi.
4. « Enregistrez votre recherche », nom en ASCII sans `<`, case d'abonnement décochée, puis
   ajouter la ligne ci-dessous.

## Recherches enregistrées

Dans l'espace recruteur (à tenir à jour à chaque nouvelle recherche enregistrée) :

**Créées par le script (v11.22)** : `passe.sh` lance la recherche enregistrée qui porte la requête, ou la
crée avec les deux filtres, abonnement décoché (`playwright.js nouvelle`). Le nom vient de la requête en
ASCII, ou du champ `recherche` de `routine/requetes.json` quand il diffère. Piège du 21/12/2026 : la sortie
de `navigateur.js` recopie, après « ### Ran Playwright code », le script exécuté (jusqu'à Playwright MCP 0.0.86) ; y chercher un mot comme
« introuvable » donne un faux positif (3 recherches créées en double, supprimées). Ne lire que ce qui précède.

- « Formation shiatsu dispo immediate maj 3 mois », « Coach bien-etre dispo immediate maj 3 mois », « Herboristerie dispo
  immediate maj 3 mois », « Reiki dispo immediate maj 3 mois » (894 résultats), « Massage ayurvedique dispo immediate maj 3 mois »
  (453), « Spa praticienne dispo immediate maj 3 mois » (2 144) : créées le 29/12/2026, filtre `ecole` ;
- « Masseuse dispo immediate maj 3 mois » (1 737 résultats), « Professeur de pilates dispo immediate maj 3 mois » (210) :
  créées le 30/12/2026, filtre `ecole` ;
- « Auxiliaire veterinaire reconversion dispo immediate maj 3 mois » (créée le 24/12/2026, 269 résultats, filtre `ecole`) ;
- « Conseillere parapharmacie reconversion dispo immediate maj 3 mois » (créée le 24/12/2026, 58 résultats, filtre `vente-bio`) ;
- « Praticienne bien-etre dispo immediate maj 3 mois » (créée le 21/12/2026, 3 476 résultats, filtre `ecole`) ;
- « Formation nutrition dispo immediate maj 3 mois » (créée le 21/12/2026, 9 968 résultats, filtre `ecole`) ;
- « Formation naturopathie dispo immediate maj 3 mois » (créée le 29/09/2026) ;
- « Reconversion bien-etre dispo immediate maj 3 mois » (créée le 04/10/2026) ;
- « Naturopathie animale dispo immediate maj 3 mois » (présente dans l'espace, notée le 04/12/2026) ;
- « Infirmiere reconversion dispo immediate maj 3 mois », « Preparatrice pharmacie reconversion
  dispo immediate maj 3 mois », « Aide-soignante reconversion dispo immediate maj 3 mois »
  (créées le 04/12/2026 ; mots-clés « infirmière reconversion », « préparatrice en pharmacie
  reconversion », « aide-soignante reconversion », mêmes deux filtres) ;
- « Formation sophrologie dispo immediate maj 3 mois » (créée le 05/12/2026 ; mot-clé « formation
  sophrologie », mêmes deux filtres, 1 737 résultats ce jour-là).
- « Estheticienne reconversion dispo immediate maj 3 mois », « Auxiliaire de vie reconversion dispo
  immediate maj 3 mois », « Vendeuse magasin bio reconversion dispo immediate maj 3 mois » (créées le
  05/12/2026, abonnement décoché ; mots-clés « esthéticienne reconversion » (331 résultats),
  « auxiliaire de vie reconversion » (1 100), « vendeuse magasin bio reconversion » (41), mêmes deux
  filtres).
- « Formation reflexologie dispo immediate maj 3 mois », « Massage bien-etre dispo immediate maj 3
  mois », « Aromatherapie dispo immediate maj 3 mois », « Phytotherapie dispo immediate maj 3 mois »
  (créées le 06/12/2026, abonnement décoché ; mots-clés « formation réflexologie » (1 036
  résultats), « massage bien-être » (5 013), « aromathérapie » (1 336), « phytothérapie » (2 048),
  mêmes deux filtres, pré-filtre `ecole`). Entamées le 06/12 : 60, 70, 50 et 35 CV.
- « Formation hypnose dispo immediate maj 3 mois », « Professeur de yoga dispo immediate maj 3
  mois » (créées le 06/12/2026, abonnement décoché ; mots-clés « formation hypnose » (1 064
  résultats), « professeur de yoga » (998), mêmes deux filtres, pré-filtre `ecole`). Entamées le
  06/12 : 60 CV chacune, 34 et 54 fiches écrites. Deuxième tranche de 60 CV le même jour : 19
  fiches pour « formation hypnose » (le rendement baisse, les praticiens sortent en tête de
  liste), 54 pour « professeur de yoga » (rendement stable). Pour reprendre une recherche déjà
  enregistrée, relancer le mot-clé sans la réenregistrer : les profils connus sont sautés. « professeur de yoga » est la requête au
  meilleur rendement mesuré (54 fiches pour 60 CV) ; « formation hypnose » ramène un tiers de
  formateurs et de conseillers en insertion hors cible.
- « Energeticienne dispo immediate maj 3 mois », « Medecines douces dispo immediate maj 3 mois »
  (créées le 06/12/2026, abonnement décoché ; mots-clés « énergéticienne » (680 résultats),
  « médecines douces » (286), mêmes deux filtres, pré-filtre `ecole`). Entamées le 06/12 : 60 CV
  chacune, 33 et 15 fiches écrites. « énergéticienne » ramène pour moitié des ingénieurs et
  techniciens en énergie (éco-énergéticien, thermicien, CVC) : hors cible, à écarter au tri.
  « médecines douces » est à abandonner : le mot sort surtout des loisirs de CV administratifs
  ou commerciaux (15 fiches pour 60 CV, le plus bas rendement mesuré hors requêtes métier).
- « Auxiliaire de puericulture reconversion dispo immediate maj 3 mois », « Dieteticienne
  reconversion dispo immediate maj 3 mois » (créées le 06/12/2026, abonnement décoché ; 346 et 95
  résultats, mêmes deux filtres, pré-filtre `ecole`). Entamées le 06/12 : 60 CV chacune, 2 et 6
  fiches écrites. Les deux sont à abandonner : la première ne ramène que des personnes qui
  veulent devenir auxiliaires de puériculture ; la seconde, des diététiciens diplômés qui
  cherchent un poste de diététicien (écartés, Julien 06/12/2026 : la règle « reste dans son
  métier » vaut aussi pour eux) et des élèves de BTS diététique. Gardés sur la seconde : coachs
  en nutrition et projets de formation en nutrition hors BTS.
- Sondées le 06/12/2026 avec les deux filtres, jamais parcourues : « sage-femme reconversion » (7) ;
  « relation d'aide » (119 064), trop large.

Profil `mdc` :

- « Creation entreprise dispo immediate » (créée le 26/11/2026) : mot-clé « création d'entreprise »,
  filtre « Disponibilité immédiate » seul.

Profil `agency` (formation Claude Code, base « Leads France Travail — AI Skills Agency ») :

- « Developpeur full stack dispo immediate maj 3 mois » (créée le 12/12/2026, abonnement décoché) :
  mots-clés « développeur », « full », « stack » (trois tags : une espace tapée dans le champ crée
  un tag), mêmes deux filtres, 7 197 résultats ce jour-là. Premier lot : 20 profils avec CV sur
  21 parcourus, 20 e-mails, tous dans la cible.

- « Developpeur IA dispo immediate maj 3 mois » (créée le 13/12/2026, abonnement décoché) : mot-clé
  « développeur IA » en une expression (taper la requête puis cliquer la suggestion « Ajouter : … »,
  un `listitem` ; sans ce clic, rien n'est posé), mêmes deux filtres, 4 185 résultats. Lot de 100 :
  105 parcourus, 4 sans CV, 99 fiches (1 doublon dans le lot), 94 e-mails, tous dans la cible.
  Deuxième lot de 100 le 17/12/2026 : les ~315 premiers rangs étaient déjà en base (un nouveau
  tous les deux tours), 424 parcourus, 25 sans CV, 96 fiches ; au-delà du rang 350 la cible
  s'éloigne (business developer, chef d'équipe : 2 écartés).
- « Data scientist dispo immediate maj 3 mois » et « Machine learning dispo immediate maj 3 mois »
  (créées le 17/12/2026, abonnement décoché ; 4 163 et 7 381 résultats, mêmes deux filtres). Lots
  de 100 : 110 parcourus et 100 fiches, puis 113 parcourus et 99 fiches (1 écarté), tous dans la
  cible. **Poser une expression de deux mots** : une espace tapée touche par touche crée un tag
  (« data ») ; `fill()` seul n'ouvre pas la suggestion. Ce qui marche : `fill` de la requête sans
  sa dernière lettre, puis `press` de la dernière lettre, puis clic sur le `li` « Ajouter : … ».
  Un `li.tag` sans `span.delete` est une compétence d'un profil de la liste : ne cliquer que les
  `li.tag:has(span.delete)`, sinon le clic attend sans fin.
- **« pagination bloquee a N »** (17/12/2026, trois fois en 300 profils) est passager quand la
  session est ouverte : relancer `ft-suite.js` reprend au même rang. Session expirée (onglet sur
  `authentification-pro`) : relancer `ft-connexion.js`, puis la recherche enregistrée.
- La connexion « Leads France Travail - API » se pose sur la base elle-même : posée sur une page
  parente, elle se perd si la base est déplacée (404 `object_not_found` le 13/12/2026).

**Poste neuf (portable, 12/12/2026).** Trois écarts avec le PC fixe, mesurés au premier lot :
`npm install @playwright/mcp@0.0.82` dans `~/Claude/Tools/playwright-mcp` ; le Chromium installé
sous `%LOCALAPPDATA%\ms-playwright` ne se lance pas depuis Claude Desktop (`spawn UNKNOWN`, dossier
redirigé par l'appli) : le copier dans `~/Claude/Tools/ms-playwright`, que les scripts prennent seuls
(`references/pas-a-pas.md`, « Chromium introuvable »). La page de
recherche vit dans un cadre : un script Playwright écrit à la main doit chercher le cadre qui
porte `#lancerRechercheCv`, et `li.tag` couvre aussi les filtres (ne pas tout supprimer).

Bouton `#boutonEnregistrerRecherche`, champ `#search-name`, case `#checkbox-pop-1` (décochée par
défaut), bouton `#submitButtonPopinEnregistrer`. La fenêtre de confirmation (« Votre recherche a
bien été sauvegardée ») reste ouverte et bloque le clic sur le premier profil : la fermer.

Le champ de mots-clés garde la requête précédente : un mot-clé retapé s'ajoute en double
(« Création d'entreprise, Création d'entreprise », 116 974 résultats au lieu de 199 600 le
26/11/2026). Lire les tags `li.tag span.content` avant de taper, retirer le doublon par
`li.tag span.delete`.
