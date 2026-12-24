# 🧩 Marketplace Équipe — nos skills Claude partagées

Ici, on range les **skills** de l'équipe. Une skill, c'est une notice que Claude lit tout seul pour mieux faire un travail précis.

Tu installes **une seule fois** le paquet `skills-equipe`. Ensuite, chaque nouvelle skill arrive **toute seule** chez toi. Tu n'as plus rien à télécharger.

## 🚀 Installation (une fois, 2 minutes)

Dans Claude, tape ces deux lignes :

```
/plugin marketplace add JRAYES000/marketplace-equipe
/plugin install skills-equipe@marketplace-equipe
```

Ou avec la souris : **Réglages → Capacités → Plugins → Ajouter une marketplace**, puis colle `JRAYES000/marketplace-equipe`.

![Écran « Ajouter une marketplace » dans Claude, avec l'URL JRAYES000/marketplace-equipe](ajouter-marketplace.png)

**Pour vérifier que ça a marché :** tu dois voir les seize skills dans tes capacités, chacune précédée du nom du paquet — `skills-equipe:phrase-magique`, `skills-equipe:revue-qualite`, `skills-equipe:fonce`, `skills-equipe:parallelisation-et-routage`, `skills-equipe:linkedin-carrousel`, `skills-equipe:linkedin-commentaires`, `skills-equipe:linkedin-veille-virale`, `skills-equipe:linkedin-mise-en-forme`, `skills-equipe:annonce-mission-linkedin`, `skills-equipe:analyse-lundi-linkedin`, `skills-equipe:france-travail-extraction`, `skills-equipe:creation-page-web`, `skills-equipe:mesure-analytics`, `skills-equipe:email-prospection`, `skills-equipe:prospection-domaines-achetes`, `skills-equipe:veille-fusacq-of`.

## 📦 Les skills de l'équipe

Une fois `skills-equipe` installé, les skills arrivent avec le paquet. Tu n'as rien à télécharger.

**Paquet publié : `skills-equipe`**, numéro de version dans [plugin.json](plugins/skills-equipe/.claude-plugin/plugin.json). Si celui affiché dans *Réglages → Plugins* est plus petit, tu n'as pas la dernière version.

**Presque aucune skill ne s'active toute seule.** Elles attendent que tu tapes leur commande, sauf deux (voir plus bas). `mode normal` arrête `phrase-magique`, `arrête le routage` arrête `parallelisation-et-routage` ; les autres s'arrêtent avec leur tâche. C'est volontaire : rien ne change ta façon de travailler sans que tu l'aies décidé. Si une skill se déclenche alors que tu ne l'as pas demandée, c'est un bug — ouvre une issue.

**Depuis le 02/12/2026**, toutes les skills sauf `linkedin-mise-en-forme` et `email-prospection` se lancent **uniquement par leur commande** : tape `/skills-equipe:fonce`, `/skills-equipe:phrase-magique`, etc. Dire « fonce » ou « phrase magique » sans la commande ne suffit plus. C'est voulu : Claude ne charge plus leur description à chaque nouvelle conversation, ce qui économise des jetons.

Dans le tableau, *Version* est le numéro propre à chaque skill : il avance quand **cette** skill change, indépendamment des autres et du numéro du paquet. *Dernière mise à jour* est la date de ce changement-là.

**Comment on les nomme, une fois pour toutes.** Trois niveaux, un nom par niveau, et jamais deux graphies pour le même objet :

| Niveau | Nom | Où il sert |
|---|---|---|
| Le dépôt | `marketplace-equipe` | uniquement dans la ligne d'installation |
| Le paquet | `skills-equipe` | uniquement pour parler du paquet et de sa version |
| Une skill | `skills-equipe:phrase-magique` | **partout ailleurs** — c'est la forme complète, celle qui ne se confond avec rien |

La colonne *Skill* ci-dessous abrège au nom court pour tenir dans le tableau ; en dehors d'elle, on écrit la forme complète. L'historique des changements de chaque skill est dans [CHANGELOG.md](CHANGELOG.md).

| Skill | Version | Dernière mise à jour | Ce qu'elle fait |
|---|---|---|---|
| `fonce` | 1.6.0 | 24/12/2026 | Le mode « je pars, tu gères ». Claude écrit d'abord noir sur blanc à quoi ressemblera « c'est fini » (un test qui passe, une page qui répond), puis il y va tout seul : aucune question, il tranche les doutes lui-même et te dit à la fin ce qu'il a supposé — tu corriges d'un mot si besoin. Il vérifie pour de vrai avant d'annoncer terminé. Il tient un fichier de bord (`.fonce.md`, hors git) avec sa condition de fin, ses hypothèses et les pistes déjà essayées : si la conversation se vide ou se reprend plus tard, il repart de là au lieu de tout refaire. Tout ce qui sort du projet sans que tu l'aies demandé (mettre en ligne, envoyer un message) est préparé mais **pas exécuté** : ça t'attend dans le bloc « Reste » du récap, à lancer d'un mot. Avant de te laisser un geste, il essaie de le faire lui-même avec Chrome ou Cua Driver ; s'il te revient quand même (mot de passe, paiement), il t'ouvre la bonne page et te copie la valeur pour qu'il ne reste qu'un clic. Tape `/fonce` suivi de ta demande : il affiche sa condition de fin même quand la commande est en fin de message, et ne s'arrête plus sur un point d'étape tant qu'il reste du travail faisable. Dans Claude Code, colle la ligne `/goal …` qu'il affiche en tête pour qu'il enchaîne les tours sans toi ; sans elle, il s'arrête à la fin du premier tour et repart d'un « continue ». Le niveau d'effort se règle avant de lancer, pas pendant : `medium` suffit sur le travail courant, monte d'un cran sur du code exigeant. |
| `phrase-magique` | 1.18.1 | 24/12/2026 | Le mode « travail soigné ». Avant de produire quoi que ce soit, Claude te signale les limites ou les risques qu'il voit, te pose **jusqu'à 12 questions d'un coup** selon ce qui reste flou (12 seulement sur un gros chantier, jamais une question pour remplir, et ce qui est presque évident il le décide et te le dit) (même si ta demande te paraît claire), remplies au maximum — cases à cocher multiples, aperçus à comparer, l'option conseillée en premier avec sa raison — en trois salves au plus, toutes avant de produire. Et, quand c'est une petite tâche, il te donne déjà un premier jet dans le même message. Ensuite il écrit noir sur blanc à quoi ressemblera un travail réussi, te dit en une phrase ce qu'il va faire avant de commencer, vérifie vraiment — il ouvre ce qu'il a produit au lieu de supposer que c'est bon — et te dit s'il a raté quelque chose, sans s'excuser trois fois pour une virgule. À la fin il reprend chaque point un par un : FAIT avec la preuve sous les yeux, NON CONFORME avec ce qui manque, ou NON VÉRIFIÉ avec la raison. Une nouvelle demande dans la même conversation repart avec ses propres critères, sans retaper la commande. Sur un gros chantier il tient un fichier de bord (dossier `.phrase-magique/`, hors git), pour que tu puisses vider la conversation sans rien perdre. Les petites suites évidentes, il les fait et te le dit en une ligne au lieu de te demander (réparer un défaut de ce qu'il vient de livrer, corriger la même erreur ailleurs) ; ce qui coûte, ce qui ne s'annule pas et ce qui part à quelqu'un, il te le demande toujours. Il s'arrête au lieu de tourner en rond quand ça bloque deux fois de suite, il fait lui-même avec Chrome ou Cua Driver ce qu'il pourrait te demander de faire (et si un geste te revient quand même, il t'ouvre la bonne page et te copie la valeur pour qu'il ne reste qu'un clic), et il te propose de ranger dans le `CLAUDE.md` ou dans une skill ce que tu viens de lui réexpliquer. Une page de règles, pas un manuel : les 18 formulations à réutiliser dans tes propres demandes, et les preuves qui justifient chaque règle, sont rangées à côté — Claude les ouvre seulement quand tu les demandes. Tape `/skills-equipe:phrase-magique` pour l'activer. `mode normal` pour l'arrêter. |
| `revue-qualite` | 1.2.0 | 24/12/2026 | Le contrôle « avant de rendre ». Tu as fini ta tâche : tape `/skills-equipe:revue-qualite` (ou « revue qualité ») avant de l'annoncer à Julien. Claude relit la demande de départ, ouvre pour de vrai ce que tu as produit (la page en ligne, le post programmé, le fichier) et passe une grille : tout ce qui était demandé est fait, rien n'est inventé, tout est vérifié en ligne, le compte rendu est prêt. Pour un article ou une page web, il ajoute les contrôles SEO ; pour un post LinkedIn, il lance le script de `linkedin-mise-en-forme`. Il te donne les corrections les plus importantes (3 au plus), chacune avec ce qu'il faut faire tout de suite et ce qu'il faut retenir pour la prochaine fois. Le message tient en 400 mots ; tape « détail » pour voir tous les contrôles et toutes les pistes. Puis il te pose 4 à 8 questions sur **ton** travail (pourquoi ce choix, quelle preuve, qu'est-ce qui a été laissé de côté). Tu réponds, il juge chaque réponse, et il rend un verdict : **PRÊT** ou **À REPRENDRE**, avec la liste de ce qui reste. Ton direct, sans compliments pour la forme. Pressé ? Dis « juste le verdict » : il saute les questions. |
| `creation-page-web` | 1.2.0 | 24/12/2026 | Les consignes par défaut quand tu fais une page web (landing, page de site, page HTML, maquette) : un design qui ne fait pas « généré par l'IA » (avec `impeccable` si tu l'as), des textes relus pour sonner humain, l'essentiel en gras, 3 images générées au plus, un seul bouton d'action visible sans défiler, les bases du référencement, puis une relecture critique du design et un vrai essai sur téléphone (trois tailles d'écran, bouton, formulaire) avant de livrer. Tape `/creation-page-web` ou « applique les consignes page web ». |
| `parallelisation-et-routage` | 1.5.0 | 24/12/2026 | Le mode « économie ». Claude arrête de tout faire lui-même : il regarde ce que tu demandes, décide quel assistant suffit (Sonnet en effort bas pour le mécanique, Sonnet pour le courant, Opus pour ce qui demande vraiment de réfléchir) et lui passe le travail. Pour un gros lot (50 documents à résumer, 60 lignes à classer, 12 pages à auditer), il découpe et lance plusieurs assistants rapides en même temps. Les petites tâches sont regroupées, pour lancer moins d'assistants. Moins de tokens consommés, et plus rapide. À l'inverse de ce qu'on croit, elle sert surtout à **freiner** : Claude a tendance à lancer des assistants pour des broutilles, et elle lui dit quand ça n'en vaut pas la peine. Dis « parallélise ça » ou « active le routeur » ; « arrête le routage » pour l'arrêter. |
| `linkedin-mise-en-forme` | 1.18.0 | 24/12/2026 | Les règles de forme d'un post LinkedIn pour Claude Agency : accroche, gras (1 à 4 passages, sans accent), blocs, emojis, lisibilité, tournures interdites, jamais deux fins identiques. Un script (`scripts/verif-post.mjs verif <brouillon>`) contrôle le post et refuse ce qui sort des règles. Les autres skills LinkedIn la chargent d'elles-mêmes ; tu peux aussi la demander pour relire un post. Elle dit comment écrire ; quoi écrire vient de `contenu-linkedin` (skill personnelle de Julien, pas de ce paquet). |
| `linkedin-carrousel` | 1.13.0 | 24/12/2026 | « Fais-moi un carrousel sur [sujet] » : Claude compose un carrousel LinkedIn (PDF de 6 à 10 pages) pour Claude Agency, avec logo et photo de l'auteur sur chaque page. Des garde-fous contrôlent le texte (longueur, accents, chiffres sourcés, formulations interdites) et le rendu réel des pages. La publication passe par le workflow n8n 38, puis Claude te donne le lien LinkedIn. La première fois sur un poste : `npm ci` puis `npx playwright install chromium` dans le dossier de la skill. |
| `linkedin-commentaires` | 1.4.0 | 24/12/2026 | « Les commentaires du jour » : Claude trouve les posts de moins de 4 h chez les comptes cibles et rédige un commentaire (info chiffrée, désaccord argumenté, histoire vécue ou vraie question) pour julien-agency, ou une réponse à un commentaire reçu. Un script refuse un brouillon hors forme : lien, emoji, anecdote non sourcée, deux fois la même personne, promesse au nom de Julien (rendez-vous, prix, message privé). `node etat.js` donne le quota du jour avant de commencer, `node relever.js` trouve et trie les posts, `node controler.js` contrôle chaque texte ; rien ne part sans l'accord de Julien. |
| `linkedin-veille-virale` | 0.7.0 | 24/12/2026 | « Fais la veille du jour » : Claude surveille les comptes LinkedIn suivis, repère le post au meilleur score d'engagement (réactions, commentaires, partages rapportés aux abonnés) et rédige un post inspiré, toujours parti d'un fait réel de Julien, jamais traduit mot à mot. Jamais plus de trois par semaine et par compte, vérifié contre un registre ; deux le même jour sont permis depuis le 29/11/2026. La forme passe par `linkedin-mise-en-forme`. `node etat.js` donne un point de situation avant de commencer, `node relever.js` relève les posts, compte le quota et compare chaque post à l'habitude de son auteur. |
| `analyse-lundi-linkedin` | 1.6.0 | 24/12/2026 | « Lance l'analyse du lundi » : Claude lit les chiffres du compte julien-agency dans la table n8n `stats_linkedin`, remplie chaque lundi par le workflow 39 (réactions, commentaires, abonnés ; pas d'impressions), et écrit un rapport toujours de la même forme : semaine écoulée, week-end à part, médianes par format (texte, image, carrousel). Les calculs passent par des scripts, jamais de tête. « Vérifie les créneaux du calendrier » compare les posts prévus à la file de publication. Il lit seulement, il ne modifie rien. |
| `france-travail-extraction` | 11.25.0 | 24/12/2026 | « Extrais des candidats France Travail » : Claude parcourt une recherche de l'espace recruteur France Travail Pro, lit les CV et range les bons profils dans la base Notion « Leads France Travail ». **Une passe = deux commandes** : la première cherche, saute les profils connus, sans CV ou hors cible sans les ouvrir, lit les e-mails et affiche la liste à trier ; la seconde écrit dans Notion, relit, puis efface définitivement les CV et les fichiers de travail : aucun CV n'est gardé. Un e-mail dont le rattachement au candidat est douteux reste vide. Pour l'École, chaque fiche porte le métier d'origine, l'objet, l'accroche et la relance : une automatisation la met en campagne dans Warmbly et le premier mail part **sans relecture**. Un naturopathe déjà formé ou en formation n'est jamais gardé. **Chaque matin**, une routine tourne seule sur ton poste jusqu'à 100 candidats en campagne : après chaque passe, elle choisit la recherche la plus rentable parmi celles que Julien a validées. Une recherche au rendement trop bas revient pour un essai 14 jours après. Un jour se saute par une commande. Les adresses Microsoft (Hotmail, Outlook, Live) sont écrites mais ne comptent pas dans la cible, tant qu'elles sont mises de côté dans Warmbly. **Autres projets** : le profil `mdc` alimente Mes Droits Chômage, le profil `agency` les campagnes développeurs de Claude Agency. Claude n'écrit jamais lui-même à un candidat, et tu ne tapes ton mot de passe France Travail que s'il n'est pas prérempli. L'extraction est autorisée par la convention CVthèque signée avec France Travail le 29/09/2026 : elle impose d'informer chaque candidat de ses droits au premier contact et de supprimer sa fiche au bout de 24 mois sans contact. |
| `annonce-mission-linkedin` | 1.7.0 | 24/12/2026 | « Nouveau lot d'annonces de mission » : Claude rédige les annonces de mission freelance IA de Julien pour son profil Claude Agency, dans la structure de ses deux annonces virales (ligne « 💼 Mission freelance IA : intitulé, durée, lieu » avec « 800 € HT par jour » en gras, enjeu du client, ce que vous allez construire, qui je cherche, environnement, conditions, puis, mis en avant, « Vous avez fait un projet proche ? Racontez-le en commentaire » et l'invitation à créer sa fiche, lien en premier commentaire, avec les critères de sélection). Texte seul, sans image : les mesures d'octobre montrent plus de vues sans image. Il contrôle que les faits sont recopiés de la source, propose le planning et programme par n8n (workflow 38 ; aucun lien dans le texte). Toute annonce soumise par Julien est une mission dont il a le mandat. Rien n'est programmé sans tes trois accords (textes, planning, programmation). |
| `prospection-domaines-achetes` | 1.9.0 | 24/12/2026 | « Nouveau lot de domaines achetés » : Claude prend la liste des adresses de site en .fr créées un jour donné, garde celles dont le titulaire a laissé un e-mail au registre public, fait vérifier ces e-mails, lit chaque site, écrit trois versions d'un premier e-mail (A, B, C), de 100 à 125 mots visés hors post-scriptum, qui s'ouvrent sur une accroche frontale et se ferment sur un post-scriptum (formations finançables), dans la base Notion « Domaines achetés ». Une quatrième version, D, tient en deux phrases (« votre site n'apparaît ni dans Google ni dans ChatGPT, je vous envoie les deux captures ? ») : elle n'est écrite que pour les sites où Claude a fait les deux recherches et n'a rien trouvé. Claude prépare ensuite une campagne en brouillon par version dans Warmbly, l'outil d'envoi. **Rien ne part** : le démarrage attend l'accord de Julien. Le jour de l'envoi, une commande dit vert ou rouge (sites relus le jour même, boîtes à 8 e-mails par jour), une autre compte les e-mails partis et les rebonds, une troisième note dans la base la date et l'heure de départ de chaque e-mail (colonne « Date d'envoi ») et passe la ligne en « Contacté ». Le nombre de lignes s'affiche en tête de la base, et chaque ligne porte un secteur d'activité (30 au plus). Réservée à Claude Agency : il faut la clé Warmbly et l'accès à la base Notion. Se lance par `/skills-equipe:prospection-domaines-achetes`. |
| `email-prospection` | 1.1.0 | 24/12/2026 | « Rédige un mail de prospection » : Claude écrit un premier e-mail à quelqu'un qui ne nous connaît pas (partenariat, demande de lien, vente d'un service). Une accroche qui interrompt, une offre claire, une seule question, 125 mots au plus. Pour vendre à froid : première phrase frontale sur ce que le prospect perd, ton sec, une seule phrase pour dire qui écrit. Couvre aussi l'envoi en série par Warmbly. Rien n'est envoyé sans l'accord de Julien. |
| `mesure-analytics` | 1.1.0 | 24/12/2026 | « Fais l'audit de la mesure » : Claude vérifie que ce que ton site envoie à Google Analytics, Google Ads, Clarity et Meta arrive vraiment. Il lit le code du site et le conteneur Google en ligne, avec ou sans Google Tag Manager, repère un événement envoyé que personne n'écoute ou un pixel jamais chargé, ajoute une conversion de bout en bout, ou explique pourquoi Ads compte 3 rendez-vous quand l'agenda en montre 8. Il ne dit « ça marche » qu'après avoir vu la requête partir dans le navigateur, puis vérifié qu'Ads a bien reçu la balise. Chaque projet garde ses identifiants dans son propre `docs/plan-de-mesure.md`, jamais dans ce dépôt public. Tape `/skills-equipe:mesure-analytics`. |
| `veille-fusacq-of` | 1.2.0 | 24/12/2026 | Repère sur Fusacq les organismes de formation à racheter dans le budget (prix ≤ 50 k€, Qualiopi, EDOF ou CPF, société et non fonds de commerce), retrouve la société, son dirigeant et son email, contrôle un organisme par son SIREN avant tout engagement (forme, NDA, bilan, ventes CPF, BODACC), tient à jour le tableau RACHAT OF même ouvert dans Excel, et prépare un premier email au vendeur centré sur les dettes et le passif. Une routine n8n fait la veille tous les 3 jours et t'envoie les nouvelles annonces par email. |

> **Attention avec `fonce` :** il décide seul et va jusqu'au bout de ce que tu as demandé. Ce que tu n'as pas demandé et qui sort du projet (mettre le site en ligne, envoyer un message à un client), il ne le fait pas : il le laisse prêt dans « Reste ». Mais si ta demande le nomme, il le fait sans confirmation — relis ta phrase avant de taper `/fonce`.

> **Une nouvelle skill n'apparaît pas ?** Les mises à jour ne sont pas instantanées. Va dans **Réglages → Capacités → Plugins**, et rafraîchis (ou désinstalle puis réinstalle `skills-equipe`). Redémarrer Claude Desktop aide aussi.

## ⭐ Les modules à installer toi-même

Ceux-là ne sont pas dans notre paquet : ils appartiennent à Anthropic ou à d'autres gens, qui les mettent à jour de leur côté. Installe ceux qui servent à **ton** travail, pas tous.

La règle du dessus — rien ne s'active sans que tu le demandes — ne s'applique pas ici : ce sont les modules des autres, et certains se lancent tout seuls. `superpowers` par exemple démarre de lui-même quand le travail est compliqué. C'est normal, et c'est marqué dans la colonne « Comment l'utiliser ».

Il y a deux façons de les installer :

- **Depuis le catalogue** — *Personnaliser → Plugins → Parcourir les plugins*, tu tapes le nom, tu cliques **Installer**. C'est tout.
- **En ajoutant un magasin** — *Personnaliser → Plugins → **+** → Ajouter une marketplace*, tu colles l'adresse `auteur/dépôt`, tu valides, puis **Installer**.

| Module | Ce qu'il fait | Où le trouver | Comment l'utiliser |
|---|---|---|---|
| **superpowers** | Claude réfléchit et fait un plan **avant** de travailler, puis vérifie ce qu'il a fait. Le plus utile de la liste. | Catalogue : `Superpowers`. Sinon, magasin `obra/superpowers-marketplace` | Rien à faire, il se lance tout seul quand le travail est compliqué |
| **frontend-design** | Fabrique des pages web qui ont l'air faites par un humain, pas par une IA | Catalogue : `frontend-design` | Écris `/frontend-design` |
| **impeccable** | Donne à Claude l'œil d'un vrai graphiste : polices, couleurs, espaces, animations. Il repère aussi ce qui est moche. Va bien avec frontend-design. | Magasin `pbakaus/impeccable` | `/impeccable polish`, `/impeccable audit`, `/impeccable critique` (tape `/` pour voir le reste) |
| **marketing** | Écrire des posts, préparer une campagne, regarder si ça a marché, garder le même ton partout | Catalogue : `Marketing` | Dis simplement ce que tu veux : « prépare une campagne », « écris un post » |
| **searchfit-seo** | Aide le site à sortir dans Google **et** à être cité par les IA (ChatGPT, Perplexity) | Catalogue : `searchfit` | Tape `/` pour voir les commandes, ou explique ce que tu veux |
| **deep-research** | Fait une vraie recherche : il va chercher plusieurs sources et vérifie avant de te répondre. Pratique pour écrire un article sans dire de bêtises. | Skills officielles Anthropic : *Réglages → Capacités → Skills*, tape `deep research` | `/deep-research` puis ta question |
| **doc-coauthoring** | T'accompagne pour écrire un long document ou un article, étape par étape | Skills officielles Anthropic : *Réglages → Capacités → Skills*, tape `doc` | Se lance quand tu écris un document |

> **`ponytail` est revenu au module public.** Notre copie `skills-equipe:ponytail` a été retirée du paquet le 04/09/2026 : c'était le même texte en double, et c'est la version publique qui tourne pour de vrai — elle s'active toute seule à chaque session, ce que la nôtre ne faisait pas. **Installe le magasin `DietrichGebert/ponytail`** ; la skill s'appelle alors `ponytail:ponytail`.
>
> **Tu cherches un module pour écrire des textes de pages web ?** Il n'y en a pas à installer : c'est déjà dans **marketing**. Utilise `/draft-content` pour écrire, `/brand-review` pour faire relire.
>
> **Tu ne trouves pas un de ces modules ?** Relis la colonne « Où le trouver » : ceux qui viennent d'un magasin n'apparaissent dans le catalogue qu'une fois le magasin ajouté. N'installe pas un autre module qui porte un nom qui ressemble.

## 🔌 Les connecteurs (pour brancher tes outils)

Les modules du dessus apprennent à Claude **comment travailler**. Les connecteurs, eux, lui donnent **accès à tes outils** : ton navigateur, le code du site, tes fichiers.

Pour tous : **Personnaliser → onglet Connecteurs → + → Parcourir**, tu tapes le nom, tu cliques **Connecter**.

### À installer

| Connecteur | Ce qu'il fait | Comment |
|---|---|---|
| **Notion** | Ouvrir les pages Notion de l'équipe | Parcourir → `Notion` → Connecter |
| **GitHub** | Lire et modifier le code du site, mettre en ligne | Parcourir → `GitHub` → Connecter. C'est un **compte partagé** : les identifiants te sont remis à ton arrivée, ils ne sont pas écrits ici. Ne change pas le mot de passe et ne l'utilise que pour le travail |
| **Claude in Chrome** | Laisser Claude utiliser ton navigateur : lire des pages, remplir des formulaires. Indispensable dès qu'il faut **être connecté** au site (espace client, back-office, double authentification) | Ce n'est pas un connecteur mais une **extension**. Va sur Chrome → Chrome Web Store → cherche « Claude for Chrome » (par Anthropic) → Ajouter à Chrome → connecte-la à ton compte Claude |
| **OpenRouter** | Un seul compte pour utiliser plein d'autres IA. On s'en sert surtout pour **fabriquer les images** des articles | D'abord, crée un compte gratuit sur [openrouter.ai](https://openrouter.ai). Ensuite, donne ta clé à Claude et demande-lui de la retenir |
| **context7** | Donne à Claude les manuels techniques **à jour** (utile dès qu'on touche à WordPress) | Parcourir → `context7`. Sinon : *Ajouter un connecteur personnalisé* → Nom `context7` → Adresse `https://mcp.context7.com/mcp` |
| **Composio** | Un seul branchement pour accéder à plein d'outils extérieurs, surtout ceux de Google | D'abord, crée ton compte sur [dashboard.composio.dev](https://dashboard.composio.dev) et branches-y tes outils. Ensuite : Parcourir → `Composio` → Connecter |

### Tes fichiers : rien à installer

Pour que Claude lise et écrive tes fichiers, il n'y a **aucun connecteur à brancher**. Dans ton projet, clique **Connecter un dossier** et choisis ton dossier de travail. C'est intégré à Claude, ça marche partout (sur ton ordinateur comme dans le cloud), et Claude ne voit que ce dossier-là.

Fais-le dans tous les cas. Le tableau du dessous, c'est pour des besoins particuliers.

### Seulement si on te le demande

| Connecteur | Ce qu'il fait | Comment |
|---|---|---|
| **Cua Driver** | Piloter les **applications** de ton ordinateur : ouvrir Word ou l'Explorateur, cliquer, taper, faire une capture d'écran, sans te prendre la souris. **Pas pour tes fichiers** — pour ça, c'est « Connecter un dossier » | Absent du catalogue : une commande à coller, voir juste en dessous |

**Installer Cua Driver** — une seule fois, sur Windows. Trois gestes, rien à éditer.

1. Ouvre **PowerShell** : touche Windows, tape `powershell`, Entrée.
2. Colle cette ligne, appuie sur Entrée, laisse-la finir :

```powershell
irm https://raw.githubusercontent.com/JRAYES000/marketplace-equipe/main/scripts/install-cua-driver.ps1 | iex
```

3. Ferme complètement Claude, rouvre-le. Le connecteur apparaît dans *Personnaliser → Connecteurs*.

Le script dit à chaque étape ce qu'il fait. Il sauvegarde ta configuration avant d'y toucher, ne change rien si le connecteur est déjà là, et tu peux le relancer autant de fois que tu veux. Son contenu est lisible ici : [`scripts/install-cua-driver.ps1`](scripts/install-cua-driver.ps1).

⚠️ **Cua Driver donne à Claude la main sur les applications de tout l'ordinateur** : il peut donc ouvrir, modifier ou supprimer n'importe quel fichier. « Connecter un dossier » se limite au dossier que tu as choisi. Quand les deux savent faire le travail, prends toujours « Connecter un dossier ».

✅ **C'est bon quand** : dans *Personnaliser → Connecteurs*, tu vois ta liste et chacun est marqué **connecté**.

🆘 **Ça coince ?** Installe déjà ce qui marche et avance : Notion, Claude in Chrome, OpenRouter et context7 sont les plus faciles, et aucun ne dépend des autres. Les accès partagés (mot de passe d'équipe, comptes communs) te sont remis séparément — ils ne figurent pas dans ce guide.

> Certains projets ont besoin d'accès en plus (WordPress, hébergeur, Search Console…). Ils ne sont pas dans la liste : ils sont branchés au cas par cas, quand un projet en a vraiment besoin.

## ❓ Questions fréquentes

**Je ne vois pas les nouvelles skills — dans Claude Code (terminal).**
Deux commandes, dans cet ordre. La première rafraîchit le catalogue, la seconde met à jour ton installation — l'une sans l'autre ne suffit pas :

```
/plugin marketplace update marketplace-equipe
/plugin update skills-equipe@marketplace-equipe
```

Puis relance Claude Code.

**Je ne vois pas les nouvelles skills — dans Claude Desktop.**
D'abord : **ouvre une nouvelle conversation.** Une conversation déjà commencée garde les skills qu'elle avait à son démarrage — même après une mise à jour, elle continue avec les anciennes. Si une conversation neuve ne suffit pas, relance Claude, puis tape `/plugin marketplace update marketplace-equipe`.

**Le bouton « Mettre à jour » de Claude Desktop est grisé alors que le dépôt a bougé.**
Sur Desktop, le plugin n'est pas installé sur ton ordinateur : il vit sur les serveurs de Claude, qui relisent le dépôt à chaque nouveau numéro de version. Compte une vingtaine de minutes après un changement. Le numéro affiché dans le panneau est celui qu'**ils** connaissent, pas celui de GitHub — il n'y a donc rien à vider en local, et le bouton s'allumera de lui-même une fois la synchronisation faite. Si c'est urgent, désinstalle et réinstalle le plugin : ça force une relecture immédiate. Claude Code (terminal), lui, lit GitHub en direct — voir les deux commandes ci-dessus.

**Est-ce que ça va effacer mes skills à moi ?**
Non, jamais. Les skills du dépôt sont rangées dans un dossier séparé et portent une étiquette devant leur nom : `skills-equipe:phrase-magique`, `superpowers:brainstorming`. Les tiennes ne bougent pas. Même si deux skills ont exactement le même nom, elles vivent chacune de leur côté — dis le nom complet avec l'étiquette pour choisir laquelle tu veux.

**J'ai déjà installé un de ces modules de mon côté ?**
Aucun souci, tant que tu ne l'installes qu'**une** fois. Évite juste d'installer le **même** module depuis deux magasins différents : tu te retrouverais avec tout en double.

**Une skill a l'air cassée.**
Ouvre une issue sur le dépôt : [github.com/JRAYES000/marketplace-equipe/issues](https://github.com/JRAYES000/marketplace-equipe/issues). Décris ce que tu attendais et ce que Claude a fait. Corrigée une fois, la skill est réparée pour toute l'équipe.

## 🔧 Maintenir le dépôt

1. Ajouter ou modifier un dossier dans `plugins/skills-equipe/skills/` (un dossier = une skill avec son `SKILL.md`)
2. Pour une correction, ne touche pas au numéro de version : une minute après ton push, une GitHub Action (`.github/workflows/bump-version.yml`) l'augmente et fusionne elle-même une petite PR « synchronisation claude.ai ». C'est ce qui fait arriver la mise à jour chez tout le monde, parce que Claude compare des numéros de version, pas des contenus.
   Si le changement est important, monte toi-même `version` dans `plugins/skills-equipe/.claude-plugin/plugin.json` : mineur pour une nouvelle skill (0.1.0 → 0.2.0), majeur pour une refonte
3. Commit + push. Les membres reçoivent la mise à jour au redémarrage de Claude, ou avec `/plugin marketplace update marketplace-equipe`
