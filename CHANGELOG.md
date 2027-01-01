# Historique des skills

Ce que disait le tableau du README avant le 22/11/2026, quand chaque ligne empilait les changements datés. Le README ne garde plus que ce que fait la skill aujourd'hui.

## 01/01/2027

- grillmeperso 1.21.0 : nouveau nom de `phrase-magique`, règles inchangées. Commande : `/skills-equipe:grillmeperso`. Fichier de bord dans `.grillmeperso/` ; un ancien `.phrase-magique/` est encore lu. Plus bas, l'historique garde l'ancien nom.

## 30/12/2026

- france-travail-extraction 11.26.1 : vues de la base refaites. Lire « Classement des requêtes » avant de choisir les requêtes d'un lot.
- veille-fusacq-of 1.3.1 : les annonces écartées sont relues le 1er du mois.
- veille-fusacq-of 1.3.0 : la routine relit les annonces suivies ; changement de prix, retrait et entrée dans les critères détectés.
- veille-fusacq-of 1.2.3 : les nouvelles annonces arrivent sur contact@ecole-naturo.fr.

## 29/12/2026

- france-travail-extraction 11.26.0 : l'accroche est une seule phrase en « vous », sans formule ajoutée. Le pont vers la naturopathie vient du mail, par famille de métier.
- email-prospection 1.2.1 : ne pas expliquer son métier au destinataire, aucun détail gênant, « sans inscription ».
- email-prospection 1.2.0 : le pont entre le métier du destinataire et l'offre, un plan pour les indépendants et les particuliers, trois mails au plus par série, « un oui suffit » et la lecture annoncée retirés. Études dans references/preuves.md.
- france-travail-extraction 11.25.5 : les accroches et les relances ne citent plus France Travail et disent « nous ».
- email-prospection 1.1.5 : renvoi aux deux skills de prospection par achat de domaine retiré, projet abandonné par Julien.
- phrase-magique 1.20.0 : 9 à 12 questions dès qu'une demande contient au moins trois gros livrables. Elle s'arrêtait à 8.
- phrase-magique 1.19.0 : le minimum de 4 questions est de retour. Depuis le 23/12, la plupart des demandes partaient sans aucune question.

## 28/12/2026 (1.99.0)

Deux skills personnelles de Julien rejoignent le paquet : quatre skills d'équipe s'en servaient déjà.

- contenu-linkedin 1.0.0 : le fond d'un post LinkedIn. Contenu inchangé ; la licence des 20 formules (MIT) est jointe.
- humanizer 2.9.1-fr3 : la passe anti-IA. Contenu inchangé.
- Les deux se lancent sans commande, comme linkedin-mise-en-forme et email-prospection.

## 28/12/2026 (1.98.8)

Claude Agency et Claude Partners sont devenus un seul site, AI Skills Agency (aiskills-agency.fr).

- linkedin-carrousel 1.14.0 : charte refaite. Un seul gabarit, police Rubik, fond blanc, trois lignes de couleur ; le champ `metier` de la première page choisit la couleur du carrousel. Le contraste de tous les textes est mesuré (4,5 au moins), et un mot plus large que la page est refusé. Checklist A4 régénérée.
- linkedin-mise-en-forme 1.18.2 : une page d'offre d'aiskills-agency.fr est acceptée, l'ancien domaine aussi.
- annonce-mission-linkedin 1.7.1 : « portée par AI Skills Agency » dans le texte, le premier commentaire et le contrôle, comme les routines n8n.
- linkedin-commentaires 1.4.1, linkedin-veille-virale 0.7.1, veille-fusacq-of 1.2.2 : adresse contact@aiskills-agency.fr.
- email-prospection 1.1.4 : présentation au nouveau nom.
- france-travail-extraction 11.25.3, annonce-mission-linkedin 1.7.2 : nouveaux titres des bases Notion, workflow n8n 109.

## 26/12/2026 (1.98.6)

Ménage après l'audit des skills de Julien.

- analyse-lundi-linkedin : retirée du paquet. L'agent « Analyse du lundi » de Cadence fait ce calcul ; l'ancienne version reste dans l'historique Git.
- linkedin-mise-en-forme 1.18.1 : la description ne dit plus « activation manuelle », c'était faux. Reprend le test de lecture de la file n8n.
- email-prospection 1.1.3 : ne cite plus `cold-email`, supprimée.

## 26/12/2026 (1.98.5)

Tiré de l'analyse de vingt jours de sessions.

- email-prospection 1.1.2 : un vrai mail entier par variante est montré et accepté avant toute écriture en série.
- parallelisation-et-routage 1.5.1 : plafond par worker (constats, captures, texte), au-delà le lot se découpe.

## 24/12/2026 (1.98.4)

Deux skills existaient en double, elles sortent du paquet.

- creation-page-web : la copie personnelle de Julien reste seule. Celle du paquet a servi une fois, le 22/11.
- prospection-domaines-achetes : la copie du projet Claude Agency reste seule. Celle du paquet n'a jamais servi.
- email-prospection 1.1.1 : reprend la page sur l'API Warmbly, qui dépendait de la skill retirée, avec deux routes en plus, et le vérificateur d'adresses.

## 24/12/2026 (1.98.3)

Revue des seize skills, une par une, contre la documentation et les sources à jour.

- fonce 1.6.0 : la condition de fin s'affiche aussi quand la commande est en fin de message ; plus d'arrêt sur un point d'étape tant qu'il reste du travail faisable ; le sous-agent de lecture tourne sur Sonnet.
- phrase-magique 1.18.1 : noms d'outils et réglages par défaut remis à jour, aucune règle changée.
- revue-qualite 1.2.0 : n'invente plus de défauts pour arriver à trois ; chaque constat est retrouvé dans le livrable, et ce qui bloque est séparé d'un simple plus.
- parallelisation-et-routage 1.5.0 : regroupe les petites tâches, lance moins d'agents, surveille mieux les gros lots, un seul fichier de bord avec fonce et phrase-magique.
- creation-page-web 1.2.0 : une seule relecture du design, mieux cadrée ; marques visuelles de l'IA mises à jour ; règles allégées pour les pages internes.
- linkedin-mise-en-forme 1.18.0 : un post est comparé aux derniers posts réels du compte, les contrôles se lancent sans préparation, « Commente MOT-CLÉ » est refusé.
- linkedin-carrousel 1.13.0 : compte Claude Partners retiré, 9 ou 10 pages quand le sujet s'y prête, relecture sur une planche unique, PDF lisible par un lecteur d'écran.
- linkedin-commentaires 1.4.0 : les réponses visent le bon commentaire, un script trouve les posts du jour, un autre contrôle chaque texte, et rien n'est envoyé sans accord. Le compte julien-partners, fermé, est refusé.
- linkedin-veille-virale 0.7.0 : la veille à la main refonctionne. Un script relève les posts, compte le quota de la semaine et montre ceux qui sortent du lot pour leur auteur.
- analyse-lundi-linkedin 1.6.0 : relevé lu directement dans n8n, notre premier commentaire n'est plus compté, lundis sautés rattrapés.
- annonce-mission-linkedin 1.7.0 : tarif fixe de décembre et contrôle automatique de la structure avant programmation.
- france-travail-extraction 11.25.0 : une recherche au rendement trop bas revient après 14 jours au lieu d'être exclue pour toujours ; une passe sous un profil ne compte plus dans la routine de l'École ; une adresse déjà vérifiée n'est plus mise hors campagne à tort ; la consigne du lot automatique et les références suivent le SKILL.md.
- prospection-domaines-achetes 1.9.0 : la collecte annonce sa vraie durée (21 minutes), reprend après une coupure et sait tirer d'autres domaines du même jour ; un lot se choisit par date ; une ligne s'écarte par une commande ; les pages de parking IONOS sont reconnues ; réglages d'envoi à jour (8 boîtes).
- email-prospection 1.1.0 : mails plus courts, règles de vente à jour, « Re : » réservé aux vraies réponses, réglages d'envoi en série dans une page à part.
- mesure-analytics 1.1.0 : lit aussi les sites sans Google Tag Manager, et prouve une conversion de test par la dernière balise reçue par Ads, sans attendre le lendemain. Elle ne supprime plus d'action de conversion et demande un accord avant d'en rendre une principale.
- veille-fusacq-of 1.2.0 : contrôle public d'un organisme par son SIREN, et règles 2026 sur Qualiopi et l'accès CPF après un rachat de parts.

## 24/12/2026 (1.98.0)

- prospection-domaines-achetes 1.8.0 : les adresses passent d'abord par Icypeas (gratuit), puis par ZeroBounce pour celles qu'il ne valide pas (`scripts/verifier-emails.py`). Même tri sur 14 rebonds réels, moins de vérifications payées.
- analyse-lundi-linkedin 1.3.7 et annonce-mission-linkedin 1.6.1 : la documentation nomme GetAnyAPI, que les workflows 39 et 102 utilisent déjà à la place de ScrapeCreators.

## 24/12/2026 (1.97.0)

- france-travail-extraction 11.24.0 : `passe.sh abandonner` efface les CV d'un lot arrêté avant la clôture ; `extraire` efface ceux d'un lot interrompu depuis plus de 15 minutes.

## 24/12/2026 (1.96.5)

- france-travail-extraction 11.23.2, linkedin-carrousel 1.12.8, linkedin-commentaires 1.3.8 et linkedin-veille-virale 0.6.3 : quatre documents internes (journal des passes France Travail, audit, état des lieux et brouillon de mail LinkedIn) quittent ce dépôt public pour un dépôt privé. Aucune skill ne s'en sert pour tourner.

## 24/12/2026 (1.96.4)

- france-travail-extraction 11.23.1 : les exemples du journal, des scripts et des tests sont tous inventés. Le contrôle du dépôt refuse désormais un téléphone ou un e-mail réel dans cette skill, et reconnaît quatre formats de clés de plus.

## 24/12/2026 (1.96.1)

- veille-fusacq-of 1.1.1 : le tableau des annonces est lu et complété dans OneDrive, plus dans Google Drive.
- linkedin-mise-en-forme 1.17.2 et analyse-lundi-linkedin 1.3.6 : le dépôt des livrables est cherché dans `Documents/GitHub` ; l'ancien emplacement `OneDrive/PERSO/GitHub`, disparu, est retiré.

## 24/12/2026 (1.96.0)

- france-travail-extraction 11.23.0 : aucun CV n'est plus gardé. La copie sur Google Drive est retirée, et les CV lus sont effacés définitivement à la clôture de la passe au lieu de partir à la corbeille. Un test ajouté.

## 23/12/2026 (1.95.17)

- france-travail-extraction 11.22.4 : le lot automatique reçoit toute sa consigne (elle s'arrêtait au premier guillemet, donc à une seule recherche), et les CV se lisent même quand Git Bash porte `MSYS_NO_PATHCONV`. Deux tests ajoutés.

## 23/12/2026 (1.95.15)

- france-travail-extraction 11.22.3 : sous le profil `mdc`, un contact importé reçoit désormais le mail « capital ou allocation » (scénario B), plus celui du simulateur.

## 23/12/2026 (1.95.13)

- france-travail-extraction 11.22.2 : le profil `mdc` fixe l'adresse du serveur Warmbly (sans elle, la CLI visait warmbly.com) ; l'accroche suit la nouvelle phrase du mail, « Je vous écris car… », en forme longue ; installation de la CLI notée.

## 23/12/2026 (1.95.12)

- fonce 1.5.5 : Cua Driver passe avant Windows MCP pour faire un geste à la place de l'utilisateur. README : le connecteur proposé est Cua Driver, avec son script `scripts/install-cua-driver.ps1`.

## 23/12/2026 (1.95.10)

- phrase-magique 1.18.0 : relue avec `writing-for-agents`. Règles sur les questions regroupées, répétitions retirées, consigne contradictoire sur les demandes déjà complètes corrigée. Deux questions inséparables (montant et période) n'en font plus qu'une.

## 23/12/2026 (1.95.8)

- phrase-magique 1.17.0 : questions mieux triées, d'après `grill-me`. Une question presque évidente et facile à corriger devient une hypothèse annoncée ; une question qui dépend d'une autre attend l'appel suivant. Le minimum de 4 questions disparaît. Tâche courante, trois passages par version : 3 questions au lieu de 4. Protocole après un compactage inchangé.
- fonce 1.5.4 : renvoi vers phrase-magique mis à jour.

## 22/12/2026 (1.95.6)

- phrase-magique 1.16.0 : tient mieux après un compactage. Fichier de bord à nom exact (`.phrase-magique/<sujet>.md`, hors git), relu en premier à la reprise ; critères en tête du premier message, là où l'utilisateur les voit ; suites directes faites sans demander (défaut du livrable, même erreur dans le fichier jumeau, lecture qui lève un `NON VÉRIFIÉ`) ; cible de longueur retirée. Deuxième demande après un compactage, six passages par version : critères visibles avant la première modification 6 fois sur 6 contre 3, clôture 6 contre 4, fichier jumeau corrigé 6 contre 0.

## 22/12/2026 (1.95.4)

- phrase-magique 1.15.0 : le protocole repart à chaque nouvelle demande de la session, critères écrits avant la première modification, option conseillée marquée « (Recommandé) », verdict `NON VÉRIFIÉ`. Comparée en aveugle à la 1.14.0 : 14 points sur 14 contre 13.
- creation-page-web 1.1.0 : s'ajoute à la 1.0.4 le parcours page neuve d'`impeccable`, l'essai réel sur téléphone à trois tailles, les pages sœurs, la page qui vend. Comparée à la 1.0.3 sur trois cas : 17 points sur 17 contre 13.

## 22/12/2026 (1.95.2)

- creation-page-web 1.0.4 : trois consignes précisées après un essai (11 images fabriquées en 3D, relecture sautée, 51 minutes). 3 images au plus en comptant les séries, produites par le générateur d'images et non par un rendu maison ; relecture `impeccable` `critique` obligatoire, avec ses constats cités à la livraison.

## 22/12/2026 (1.95.1)

- france-travail-extraction 11.22.1 : image de CV plafonnée à 2 340 px et délai par CV (une page géante bloquait la passe plus de 6 minutes) ; un lot qui passe minuit garde les rendements de la veille ; adresse coupée en fin de ligne à relire sur le CV.

## 21/12/2026 (1.95.0)

- france-travail-extraction 11.22.0 : une passe tient en deux commandes (`passe.sh extraire`, puis `cloturer` après le tri). Les profils connus, sans CV ou hors cible sont jugés depuis la liste de résultats, sans être ouverts ; le pré-filtre écarte aussi l'administratif, la vente et les métiers sans rapport. Après chaque passe, `routine.js suivante` choisit la recherche la plus rentable et repasse sur les meilleures jusqu'à la cible. Les adresses Microsoft sont écrites mais ne comptent plus dans la cible (`messageries_en_attente`). `routine.js pause` saute un jour. `choix.json` accepte une forme courte. SKILL.md passe de 54 à 12 Ko : profils, routine, pas à pas et tri détaillé partent dans `references/`.

## 21/12/2026 (1.94.0)

- veille-fusacq-of 1.1.0 : forme juridique en liste blanche (SAS, SASU, SARL, EURL), sources de la non-transmission de la NDA, de Qualiopi et d'EDOF hors rachat de parts.

## 21/12/2026 (1.93.2)

- veille-fusacq-of 1.0.1 : limite Firecrawl gratuite (10 requêtes/min), annonces non consultables relues au passage suivant, écriture des dates dans Excel.

## 21/12/2026 (1.93.0)

- veille-fusacq-of 1.0.0 : nouvelle skill. Critères de rachat d'un OF sur Fusacq (≤ 50 k€, Qualiopi, EDOF ou CPF, pas de fonds), routes de lecture mesurées (Firecrawl seul fiable), routine n8n tous les 3 jours et tâche Excel locale, identification de la société, email au déposant sur le passif.

## 18/12/2026 (1.89.4)

- prospection-domaines-achetes 1.7.0 : variante D en deux phrases, sans post-scriptum (« votre site n'apparaît ni dans Google ni dans ChatGPT, je vous envoie les deux captures ? »), réservée aux lignes où les deux recherches ont été faites et notées (`verif_d`) ; un contact qui change de variante est supprimé puis recréé tant que le lot est en brouillon.

## 18/12/2026 (1.89.3)

- prospection-domaines-achetes 1.6.0 : un post-scriptum sur les formations finançables par un OPCO ou France Travail (Autonomia nommée) ferme les trois variantes, à la demande de Julien ; le plafond passe à 160 mots.
- prospection-domaines-achetes 1.5.2 et 1.5.3 : la boîte d'envoi du test tourne entre les trois boîtes ; le texte de la réponse et son tri vont dans Notion ; la base s'appelle « Domaines achetés — Claude Partners ».

## 18/12/2026 (1.89.0)

- email-prospection 1.0.0 : la skill quitte le compte claude.ai de Julien pour le paquet d'équipe, avec la section « Vente à froid : l'accroche frontale » (décisions du 18/12/2026).

## 18/12/2026 (1.88.6)

- prospection-domaines-achetes 1.5.1 : la phrase « Ici, le risque est entièrement de notre côté. » revient dans la variante A, à la demande de Julien.

## 18/12/2026 (1.88.5)

- prospection-domaines-achetes 1.5.0 : accroche frontale en première ligne des trois variantes, ton sec, corps ramené à 100-125 mots, objets B et C refaits, à la demande de Julien ; le plafond passe à 135 mots.
- prospection-domaines-achetes 1.4.0 : le suivi des envois, des réponses et des rebonds dans Notion devient automatique (workflow n8n 115, `scripts/suivi_n8n.py`).

## 18/12/2026 (1.88.4)

- prospection-domaines-achetes 1.3.0 : la phrase de présentation (« Je suis Julien Rayes [...] École Naturo [...] ») sort des trois variantes, à la demande de Julien ; le plafond passe de 200 à 167 mots par e-mail.

## 17/12/2026 (1.88.3)

- prospection-domaines-achetes 1.2.0 : commande `warmbly.py envois`, qui recopie dans la base Notion l'heure de départ de chaque e-mail (colonne « Date d'envoi », créée si elle manque) et passe la ligne en « Contacté » ; les journaux Warmbly sont lus page par page, à la demande de Julien.

## 17/12/2026 (1.88.2)

- prospection-domaines-achetes 1.1.0 : le nombre de lignes s'écrit en tête de la base Notion après chaque ajout ou vérification (commande `compteur` pour le recalculer), et la skill décrit la colonne « Secteur » (30 options au plus), à la demande de Julien.

## 17/12/2026 (1.88.1)

- prospection-domaines-achetes 1.0.1 : deux notes internes retirées de la copie du marketplace, à la demande de Julien.

## 17/12/2026 (1.88.0)

- prospection-domaines-achetes 1.0.0 : nouvelle skill, à la demande de Julien. Lot de domaines .fr récemment créés (liste AFNIC, e-mail du titulaire lu au registre, vérification ZeroBounce), trois variantes de premier e-mail dans la base Notion « Domaines achetés », chargement en brouillon dans Warmbly, contrôles du jour de l'envoi et relevé des journaux. Rien ne part sans l'accord de Julien. Réservée à Claude Agency (clé Warmbly et base Notion). Exemples sans nom de prospect.

## 16/12/2026 (1.87.10)

- Aucun changement de skill : PR fusionnée pour déclencher la synchronisation de claude.ai (annonce-mission-linkedin 1.6.0).

## 16/12/2026 (1.87.9)

- annonce-mission-linkedin 1.6.0 : le bloc final invite à commenter (Julien). Question en gras « Vous avez fait un projet proche ? », invitation à raconter son projet en commentaire, puis la fiche et les critères de sélection. Workflows 100 et 101 et annonces en file mis à jour le même jour.

## 12/12/2026 (1.87.4)

- annonce-mission-linkedin 1.4.4 : le piège du 08/12 est levé. Les workflows 100 et 101 posent le bloc final « (lien en premier commentaire) » et le lien d'inscription en premier commentaire ; la skill et `routine-upwork.md` décrivent cet état.

## 12/12/2026 (1.87.3)

- annonce-mission-linkedin 1.4.3 : décision 8 de Julien, le métier recherché ouvre l'intitulé de la ligne 1 (« développeur d'agents IA, prise de rendez-vous… ») et une mission déjà parue ne se republie pas. Source : statistiques LinkedIn du 12/12 (annonce « développeur full-stack » à 9 332 impressions, les cinq autres au même gabarit de 330 à 713), un seul cas, à confirmer. Même consigne posée dans les prompts des workflows 100 et 101.

## 08/12/2026 (1.87.2)

- france-travail-extraction revient à la 11.19.4 : la 11.20.0 (tri de l'École déplacé dans references/) n'a pas été rejouée sur un lot réel, et le premier mail part sans relecture. Elle attend ce test dans TOOLS/audit-skills/optimisation-2026-12-08/skills/france-travail-extraction/apres.

## 08/12/2026 (1.87.1)

Passe d'optimisation des 12 skills (faits périmés corrigés, frictions vues en session, critères de fin), chaque modification relue par un second agent. Aucun changement de comportement décidé sans Julien.

- analyse-lundi-linkedin 1.3.5 : Retouches à la marge : la skill ne renvoie plus vers Buffer (annexe et deux messages d'erreur), borne le contrôle de complétude à 28 jours, gagne un critère de fin et un piège sur le calendrier terminé. Le vrai sujet est un arbitrage : le test des formats est fini depuis le 01/11/2026 et la version n8n de la skill n'a jamais tourné en vrai.
- annonce-mission-linkedin 1.4.2 : La skill décrivait un état disparu depuis le 04/12 (compte Partners restreint, lien court mort, créneaux du workflow 101) : elle est remise en phase avec le n8n en ligne et la décision de Julien du 06/12 (lien en premier commentaire). Gain attendu : plus d'annonce rédigée pour un compte refusé ou avec un lien mort, et une réponse juste sur la routine Upwork sans réenquête.
- creation-page-web 1.0.3 : Un seul ajout : le piège de la capture à 375 px (Chrome headless ne descend pas sous 500 px) et le critère « sans défilement horizontal ». Gain attendu : plus de faux diagnostic « mobile cassé » ni de détour de recapture ; tout le reste est inchangé.
- fonce 1.5.3 : Trois retouches ciblées dans SKILL.md pour que le contrat /goal soit réellement affiché en tête de réponse (il ne l'était que dans 1 session sur 6) et que le fichier de bord soit mis hors git sans tâtonner. Tout le reste est inchangé : faits /goal vérifiés exacts, description et annexes intactes.
- france-travail-extraction 11.20.0 : Le corps de SKILL.md passe de 663 à 498 lignes (49,7 → 35,1 Ko) par déplacement mot pour mot des sections « Profils » et tri de l'École vers references/, et deux frictions répétées des lots du 06/12 sont réglées par script (relecture Notion en retard, présentation coupée à 90 caractères). Gain attendu : moins de contexte à chaque lot, règles de tri relues à chaque passe même après un résumé de session, plus de faux « relecture non conforme ». Version 11.20.0 non testée en lot réel.
- linkedin-carrousel 1.12.7 : Cinq faits périmés corrigés dans SKILL.md, dont le contrôle avant programmation qui relisait l'ancienne file Buffer et rendait « 0 constat » à tort, et l'installation à refaire à chaque version du plugin. Gain attendu : plus de détour d'installation (4 à 5 appels perdus par session en octobre), un contrôle qui porte sur la vraie file n8n, et un critère de fin vérifiable.
- linkedin-commentaires 1.3.7 : La réponse à un commentaire reçu (seul usage réel constaté) a maintenant sa section avec le paramètre de publication, et un piège signale que le quota et le .env disparaissent à chaque version du plugin. La skill grossit de 14 lignes : le gain est en justesse, pas en taille.
- linkedin-mise-en-forme 1.17.1 : La skill gagne les consignes qui manquaient lors des 4 sessions réelles : dépendance absente du plugin synchronisé, emplacement des livrables, format de la file n8n, limite du contrôle de variété. Gain attendu : plus de lancements ratés ni de détours avant le premier contrôle, et une variété qui n'est plus crue mesurée quand elle ne l'est pas. Scripts et description inchangés.
- linkedin-veille-virale 0.6.2 : La skill décrivait un état périmé : compte julien-partners retiré le 04/12, veille déjà automatisée par l'agent Cadence depuis le 01/12, jeton Apify révoqué. Le bandeau, la description, les pièges et un cas de test sont corrigés pour éviter un doublon, un dépassement de quota ou un post écrit pour un compte mort ; aucun script n'est touché.
- parallelisation-et-routage 1.4.7 : Retouches à la marge : la skill couvre maintenant les ressources partagées et les sessions parallèles (friction du 13/11), lève la contradiction entre `Explore` et le fichier de sortie par worker, et perd la section « À éviter » qui répétait le corps. Aucune règle retirée, aucun comportement changé.
- phrase-magique 1.13.1 : Une seule ligne change : la règle « Faire soi-même avant de demander » nomme maintenant Cua Driver, comme le CLAUDE.md global du 2026-12-03. La skill fonctionne bien dans les transcripts ; les vraies frictions sont dans le hook skills-empilees.js et le README, renvoyées en décisions.
- revue-qualite 1.1.5 : SKILL.md inchangé ; deux grilles de references/ corrigées : la table n8n de la file LinkedIn était fausse, et la commande curl de la grille web ne montrait ni code HTTP ni redirection. Gain : un contrôle « programmation vérifiée » qui regarde au bon endroit et une preuve fiable que la page lue est bien la page en ligne.

## 06/12/2026 (1.87.0)

- france-travail-extraction 11.19.4 : rendement mesuré de la deuxième tranche des recherches « professeur de yoga » (stable) et « formation hypnose » (en baisse), et un piège noté au journal (une personne, deux profils). Aucun changement de script.

## 06/12/2026 (1.86.0)

- france-travail-extraction 11.19.3 : deux recherches de plus notées à abandonner pour l'École (« auxiliaire de puériculture reconversion », « diététicienne reconversion ») ; un diététicien diplômé qui cherche un poste de diététicien est écarté (Julien, 06/12/2026). Aucun changement de script.

## 06/12/2026 (1.85.0)

- france-travail-extraction 11.19.2 : deux recherches enregistrées de plus pour l'École (« énergéticienne », « médecines douces »), avec leur rendement mesuré ; « médecines douces » est notée à abandonner. Aucun changement de comportement.

## 06/12/2026 (1.84.0)

- france-travail-extraction 11.19.1 : deux recherches enregistrées de plus pour l'École (« formation hypnose », « professeur de yoga »), avec leur rendement mesuré, et deux pièges notés au journal (adresses d'activité des praticiens, CV à colonnes sans nom détecté). Aucun changement de comportement.

## 06/12/2026 (1.83.0)

- france-travail-extraction 11.19.0 : sur une requête de pratique (« aromathérapie », « phytothérapie »), une préparatrice ou une pharmacienne qui reste en officine mais affiche la phytothérapie, l'aromathérapie ou la micronutrition reste dans la cible (Julien, 06/12/2026). La règle « reste dans son métier » ne vaut plus que pour les requêtes métier.

## 06/12/2026 (1.82.0)

- france-travail-extraction 11.18.0 : pour l'École, les praticiens du bien-être déjà installés (réflexologie, massage, conseil en aromathérapie ou en phytothérapie, herboristerie) restent dans la cible, comme les sophrologues (Julien, 06/12/2026) ; le naturopathe déjà formé reste écarté. Quatre recherches enregistrées de plus (« formation réflexologie », « massage bien-être », « aromathérapie », « phytothérapie ») et les volumes des requêtes sondées. Lot du jour : 197 fiches, base 192 → 389.

## 06/12/2026 (1.81.0)

- france-travail-extraction 11.17.0 : pour l'École, Claude écrit à l'extraction l'objet, l'accroche et la phrase de relance de chaque candidat qui a un e-mail (Julien, 06/12/2026). Le workflow n8n 43 les recopie dans Warmbly et range le contact dans la campagne « France Travail reconversion » A, B ou C : le premier mail part sans relecture, la relance sept jours après. Un lead douteux (e-mail sans rapport avec le nom, CV mal apparié, profil vide) est marqué hors campagne. Le lot est refusé si un de ces textes manque.

## 05/12/2026 (1.80.0)

- france-travail-extraction 11.16.0 : sur les requêtes métier, l'École ne garde que les profils qui disent quitter leur métier (Julien, 05/12/2026). Une infirmière qui cherche un poste d'infirmière, ou dont le profil ne parle d'aucun départ, est hors-cible. Le mot « reconversion » de la requête ne suffit pas.

## 05/12/2026 (1.79.3)

- france-travail-extraction 11.15.2 : deux tournures de plus dans le pré-filtre des naturopathes, vues au second lot réel du 05/12 : « je réalise / suis / effectue (actuellement) une formation en naturopathie », et un intitulé de profil anonyme qui commence par « Naturopathe » (« Naturopathe/Chef de cuisine »). « Suivre » ou « faire une formation » (projet) et « Naturopathie… » en tête restent gardés.

## 05/12/2026 (1.79.2)

- france-travail-extraction 11.15.1 : le pré-filtre des naturopathes reconnaît quatre tournures de plus, vues au lot réel du 05/12 : « naturopathe en cabinet / en libéral », « diplômé(e) / certifié(e) en naturopathie », « fini / terminé ma formation de naturopathe », et un titre qui finit par « naturopathe » (sauf après « future », « reconversion », « formation », « projet », « devenir »). Structure du panneau vérifiée sur le site : le titre précède directement la ligne « Disponibilité ».

## 05/12/2026 (1.79.0)

- france-travail-extraction 11.15.0 : les naturopathes anonymes ne sont plus retéléchargés à chaque lot. (1) Le pré-filtre reconnaît aussi « conseillère / thérapeute / consultante en naturopathie », « en qualité de naturopathe », « naturopathe humain » et « naturopathie en cours de formation », sauf après « devenir » ou « être ». (2) Un profil anonyme écarté laisse l'empreinte de son texte de présentation dans `ecartes.json` ; le lot suivant le saute avant le CV. Un anonyme gardé plus tard en sort. Testé sur les 5 profils du lot du 05/12, 6 contre-exemples et un dossier d'essai ; pas encore sur le site.

## 05/12/2026 (1.78.0)

- france-travail-extraction 11.14.0 : trois nouvelles cibles pour l'École (Julien, 05/12/2026). Filtres `estheticienne`, `auxiliaire-de-vie` et `vente-bio` dans `filtres.json`, aspirants à ces métiers sautés comme pour les autres ; `Metier` accepte `Estheticienne`, `Auxiliaire de vie` et `Vente bio ou parapharmacie` (`assembler.js`). Requêtes prévues notées dans `references/annexes.md`. Tests : 12/12 et extraction-profils sans échec.

## 05/12/2026 (1.77.1)

- france-travail-extraction 11.13.1 : plus aucune notification Windows ni sonnerie à l'ouverture du navigateur, la connexion étant automatique ; `notifier.ps1` est supprimé. Les sophrologues, formés ou en formation, restent dans la cible de l'École.

## 05/12/2026 (1.77.0)

- france-travail-extraction 11.13.0 : plus de clic à faire pour se connecter. Quand le navigateur a prérempli le mot de passe, `ft-connexion.js` clique lui-même « Se connecter » (rien n'est tapé) et rend `clic` : `fait`, `inutile`, `mot de passe non prerempli` ou `bouton absent`. Dans les deux derniers cas, il attend Julien comme avant. Testé sur le portail le 05/12 : connecté en 5 s, puis lot de 5 CV déroulé jusqu'au nettoyage.

## 05/12/2026 (1.76.3)

- france-travail-extraction : la recherche enregistrée « Formation sophrologie dispo immediate maj 3 mois » est ajoutée à la liste des annexes.

## 05/12/2026 (1.76.2)

- france-travail-extraction 11.12.1 : quand le site laisse la fenêtre d'un profil vide après « Suivant », le parcours la ferme, rouvre le profil suivant et relance le tour une fois, au lieu de s'arrêter sur « panneau absent » avec une page bloquée. La recherche enregistrée ferme aussi toute fenêtre ouverte avant de se lancer.

## 05/12/2026 (1.76.0)

- france-travail-extraction 11.12.0 : un lot se lance aussi dans Claude Desktop. Desktop connecte le serveur Playwright mais n'en montre qu'un outil sur 25 à la session ; `scripts/navigateur.js` appelle les mêmes outils par Bash, derrière un relais local qui garde page, session et téléchargements d'un appel à l'autre. Une seule route par lot, `navigateur.js arreter` en fin de lot. Plusieurs requêtes dans un même message : une passe par requête après une seule connexion.

## 05/12/2026 (1.75.4)

- phrase-magique 1.13.0 : jusqu'à 12 questions de cadrage au lieu de 8 (décision de Julien du 05/12/2026), seulement quand chaque question porte un axe distinct dont la réponse change le livrable. Trois appels `AskUserQuestion` enchaînés au plus, jamais de quatrième ; quatre axes ajoutés (échéance, moyens et accès, validation, risque à ne pas prendre).

## 04/12/2026 (1.75.3)

- france-travail-extraction 11.11.3 : un CV rangé dans le dossier d'un autre tour est retrouvé au dépôt sur Drive ; l'alarme de connexion attend la fenêtre Chromium (4 min, en arrière-plan) au lieu d'abandonner.

## 04/12/2026 (1.75.2)

- france-travail-extraction 11.11.2 : assistance dentaire et médecine esthétique ajoutées aux projets écartés pour l'École.

## 04/12/2026 (1.75.1)

- france-travail-extraction 11.11.1 : pour l'École, projet vers le soin ou le bien-être ; secrétariat médical, administratif, funéraire écartés (règle écrite en Phase 4).

## 04/12/2026 (1.75.0)

- france-travail-extraction 11.11.0 : aspirants au métier ciblé (« aspirante aide-soignante », « future préparatrice », DEUST, IFSI, IFAS) hors-cible pour l'École, dans les filtres métier et en Phase 4.

## 04/12/2026 (1.74.0)

- france-travail-extraction 11.10.0 : pré-filtre dans la page avant tout CV (`--filtre`, `filtres.json`) ; dossier d'état unique `~/.france-travail-extraction` (fin des deux copies AppData / Claude Desktop) ; lanceur `lancer-lot.ps1` (abonnement Claude forcé, Sonnet 5.5).

## 04/12/2026 (1.73.2)

- france-travail-extraction 11.9.2 : un candidat déjà en formation de naturopathie dans une autre école est hors-cible pour l'École (Julien).

## 04/12/2026 (1.73.1)

- france-travail-extraction 11.9.1 : recherches par métier confirmées dans les annexes (créées au premier lot), « Naturopathie animale » ajoutée ; clic « Rechercher » par JavaScript (le bandeau intercepte le vrai clic).

## 04/12/2026 (1.73.0)

- france-travail-extraction 11.9.0 : naturopathes déjà formés (diplômés, praticiens, en exercice) hors-cible d'office pour l'École ; recherches par métier (« <métier> reconversion ») notées dans les annexes.

## 04/12/2026 (1.72.0)

- france-travail-extraction 11.8.0 : base Notion de l'École refaite (nouvel identifiant `42ce7fe5…`, structure et vues de la base Mes Droits Chômage) ; colonne `Metier` obligatoire pour l'École (infirmière, préparatrice en pharmacie, aide-soignante, autre soin ou bien-être), vérifiée par `assembler.js lot` ; anciens leads gardés en empreintes locales.

## 02/12/2026 (1.71.2)

- annonce-mission-linkedin 1.5.2 : routine Upwork limitée aux missions en télétravail (mots-clés puis classement par Claude) ; fiche Notion enrichie (tarif, durée, niveau, mode, compétences, à propos du client) ; coordonnées client hors d'atteinte (règles Upwork).

## 02/12/2026 (1.71.1)

- annonce-mission-linkedin 1.5.1 : un montant Upwork en dollars s'écrit en euros au même chiffre (800 $ = 800 €), décision de Julien du 02/12/2026. Workflow n8n 101 aligné.

## 02/12/2026 (1.71.0)

- annonce-mission-linkedin 1.5.0 : routine hebdomadaire Upwork par les workflows n8n 101 (sélection, anti-doublon `upwork_annonces`, rédaction, programmation mardi, jeudi, samedi sur partners, fiche Notion, e-mail) et 102 (relevé à 48 h, bilan mensuel). Pour ces annonces, Julien lève les trois accords et autorise le samedi (décision du 02/12/2026).

## 02/12/2026 (1.70.0)

- phrase-magique 1.12.0 : 4 à 8 questions de cadrage au lieu de 4 (décision de Julien du 02/12/2026). Au-delà de 4, deux appels `AskUserQuestion` enchaînés aussitôt, sans rien produire entre les deux ; jamais de troisième appel ni de questions après production.

## 02/12/2026 (1.69.2)

- 11 skills passent en `disable-model-invocation: true` : analyse-lundi-linkedin, annonce-mission-linkedin, creation-page-web, fonce, france-travail-extraction, linkedin-carrousel, linkedin-commentaires, linkedin-veille-virale, parallelisation-et-routage, phrase-magique, revue-qualite. Elles sortent de la liste chargée au démarrage de chaque session (~4 000 jetons gagnés par session) et ne se lancent plus que par leur commande `/skills-equipe:<nom>`. linkedin-mise-en-forme reste invocable par Claude : les autres skills LinkedIn la chargent.

## 29/11/2026 (1.69.0)

- linkedin-veille-virale 0.6.0 : règle « jamais deux posts le même jour » levée (décision de Julien du 29/11/2026, aucune pénalité LinkedIn documentée). `validerQuotaHebdomadaire` ne refuse plus un 2e post le même jour ; le quota de 3 posts de veille par semaine et par compte reste.

## 29/11/2026 (1.68.0)

- annonce-mission-linkedin 1.4.0 : les annonces repartent sur le profil Claude Partners (`julien-partners`, `compte: partners`), décision de Julien du 29/11/2026. Les 7 annonces déjà programmées (lignes 37 à 43 de `publications_linkedin`) basculées de `agency` à `partners` le même jour.

## 29/11/2026 (1.67.0)

- Profil `julien-rayes-claude-partners` rétabli pour Claude Partners (décision de Julien du 29/11/2026) : fin de l'essai Mes Droits Chômage des 27 et 28/11.
- linkedin-mise-en-forme 1.17.0 : compte `julien-mdc` retiré (section de règles, préfixe `m<N>`, plafonds `LIMITES_PAR_COMPTE`, regex de `controle-avant-publication.mjs`). Le mécanisme des plafonds par compte reste, vide. Tests : mêmes 6 échecs CLI qu'avant le changement, aucun nouveau.
- analyse-lundi-linkedin 1.3.3, linkedin-carrousel 1.12.4, linkedin-commentaires 1.3.5, linkedin-veille-virale 0.4.4 : l'avertissement « compte recyclé » devient une note d'une ligne sur le profil rétabli.
- annonce-mission-linkedin 1.3.3 : la décision du 28/11 (compte `julien-agency`) reste ; sa justification est mise à jour.
- `lib/file-n8n.mjs` et référence `publication-linkedin-n8n.md` : `mdc` retiré (le workflow 38 refuse ce compte depuis le 29/11/2026).

## 28/11/2026 (1.66.2)

- annonce-mission-linkedin 1.3.2 : programmation de nouveau par le workflow n8n 38, dont le nœud `Preparer` admet désormais le seul lien `https://lnkd.in/dekT3NU3` dans le texte (tout autre lien reste refusé ; testé en brouillon le 28/11/2026). L'outil natif LinkedIn devient le repli. Cas de test 5 réécrit. Étape 3 : « aucune phrase > 20 mots » sur la liste « Concrètement : » devient un échec connu de `verif-post.mjs`.
- Référence `publication-linkedin-n8n.md` : exception du lien de la fiche dans la colonne `texte`.

## 28/11/2026 (1.66.1)

- annonce-mission-linkedin 1.3.1 : bloc final mis en avant (👉, « Vous vous reconnaissez ? » en gras), condition « si votre profil correspond parfaitement à ce que nous cherchons » et ligne des critères de sélection (expériences similaires, certifications officielles, tarif journalier). Gras : 4 passages ; emojis : 6 ; longueur cible 1 600 à 2 000.

## 28/11/2026 (1.66.0)

- annonce-mission-linkedin 1.3.0 : structure imposée, celle des deux annonces virales de Julien (sept blocs, phrase finale « Vous vous reconnaissez ? Créez votre fiche sur https://lnkd.in/dekT3NU3 et je reviens vers vous. »), modèles dans `references/posts-viraux.md`. Texte seul, sans image : médiane 647 impressions avec image contre 2 296 sans (octobre 2026, n = 3 et 4). Compte julien-agency, mandat présumé, lien dans le corps, programmation dans l'outil natif LinkedIn (le workflow 38 refuse les liens). Cas de test réécrits.
- linkedin-mise-en-forme 1.16.1 : exception à la règle 5 pour les annonces de mission (lien de la fiche dans le corps).

## 28/11/2026 (1.65.1)

- revue-qualite 1.1.3 : la grille web renvoie vers `site-ops-ecole-naturo` (ecole-naturo.fr est un site statique depuis le 28/11/2026) au lieu de `wordpress-ops-ecole-naturo`.

## 27/11/2026 (1.65.0)

- france-travail-extraction 11.7.0 : sous le profil `mdc`, `Objet` et `Accroche` de l'Email 1 Warmbly rédigés en Phase 4 (`choix.json`), écrits dans deux nouvelles colonnes Notion de la base mdc et posés en champs `objet` / `accroche` du contact Warmbly. `FT_WARMBLY_REQUIS=objet,accroche` (profil) : `assembler.js lot` refuse un lot où une fiche avec email n'a pas ses textes (ou dépasse 40 / 160 caractères, ou contient une accolade) ; `warmbly.js importer` laisse ces fiches « A importer » (`sans_texte=`). Cause : 27 e-mails partis sans objet les 26 et 27/11/2026. Sans profil, rien ne change.

## 27/11/2026 (1.64.0)

- linkedin-mise-en-forme 1.16.0 : plafonds par compte (`LIMITES_PAR_COMPTE` dans `scripts/lib.mjs`). `julien-mdc` accepte 8 passages en gras et exige 3 à 8 emojis (demande de Julien : plus de gras, des emojis pour la lisibilité) ; les autres comptes gardent 4 gras et 6 emojis au plus. 106 tests.

## 27/11/2026 (1.63.0)

- linkedin-mise-en-forme 1.15.0 : troisième compte `julien-mdc` (Mes Droits Chômage, même profil LinkedIn que `julien-partners`) avec sa section de règles (lecteur grand public, sources officielles, trois axes de provocation, lien UTM en commentaire). Préfixe `m<N>.final.txt` reconnu par `precedent.mjs` (déduction du compte et recherche des posts précédents), `controle-avant-publication.mjs` et `lib/file-n8n.mjs` (compte `mdc`, format `video`). Le domaine mesdroitschomage compte comme un lien. 105 tests.
- Référence `publication-linkedin-n8n.md` : compte `mdc` et format `video` (MP4 public, `LINKEDIN_UPLOAD_VIDEO`), ajoutés le même jour au workflow 38 et testés en brouillon.

## 27/11/2026 (1.62.3)

- Compte `julien-partners` recyclé : le profil `julien-rayes-claude-partners` devient `julien-rayes-mesdroitschomage` (Mes Droits Chômage). Avertissement en tête de analyse-lundi-linkedin, annonce-mission-linkedin, linkedin-carrousel, linkedin-commentaires, linkedin-veille-virale et linkedin-mise-en-forme : plus rien n'est publié au titre de Claude Partners sur ce compte sans l'accord écrit de Julien.

## 25/11/2026 (1.57.0)

- Retrait de `delegation-deepseek-openrouter` et `analyse-reseau-client` : presque jamais utilisées (1 et 0 session depuis juin, mesure sur 3 782 transcripts). Récupérables dans l'historique git.
- analyse-lundi-linkedin 1.3.1 : la description ne renvoie plus à analyse-reseau-client.
- README : liste des douze skills corrigée (annonce-mission-linkedin et creation-page-web manquaient), numéro du paquet à jour.

## 25/11/2026 (1.56.6)

- france-travail-extraction 11.1.1 : la section « Après l'extraction » (suivi des leads, hors run) passe dans `references/suivi.md`, mot pour mot ; le corps garde le renvoi et la règle « aucun message sans l'accord de Julien ». Sommaire retiré. Scripts inchangés.

## 25/11/2026 (1.56.5)

- fonce 1.5.1 : corps resserré (11,5 → 10,8 Ko) sans règle retirée ; les paragraphes de justification passent dans `references/pourquoi.md`. Évals avant/après identiques sur les trois cas de `references/evals.md`.

## 25/11/2026 (1.56.4)

- phrase-magique 1.11.1 : corps allégé (13,3 → 11,2 Ko) sans règle retirée ; les phrases de justification passent dans `references/pourquoi.md` (section « Justifications sorties de SKILL.md le 2026-11-25 »). Évals avant/après identiques sur les trois cas de `references/evals.md`.

## 25/11/2026 (1.56.3)

- fonce 1.5.0 : règle « Faire soi-même avant de laisser quoi que ce soit à la personne » (§7) : Claude in Chrome ou Windows MCP vérifiés avant de ranger un geste dans « Reste » ; geste restant réduit au minimum.

## 25/11/2026 (1.56.2)

- phrase-magique 1.11.0 : règle « Faire soi-même avant de demander » (Claude in Chrome ou Windows MCP vérifiés avant toute demande à l'utilisateur ; geste restant réduit au minimum : page ouverte, valeur copiée, lien direct, un seul geste décrit).

## 23/11/2026 (1.56.1)

- france-travail-extraction 11.1.0 : section « Après l'extraction » (suivi des leads dans Notion : statuts `Contacte`, `A repondu`, `Inscrit`, `Pas interesse`, `Dernier contact`, `Information RGPD donnee`, `Demande de suppression`) ; relance à 7 jours passée en règle (vue « À relancer ») ; aucun envoi sans l'accord de Julien. `references/notion.md` et `annexes.md` alignés ; scripts inchangés.

## 22/11/2026 (1.56.0)

- Posts programmés par n8n contrôlés : `lib/file-n8n.mjs` lit la table `publications_linkedin` ; `controle-avant-publication.mjs --n8n` (linkedin-mise-en-forme, texte complet) et `file-depuis-n8n.mjs` (analyse-lundi-linkedin, écrit la file pour `verifier-creneaux.mjs`).
- analyse-lundi-linkedin : heure de référence lue sur `n8n.claudeagency.fr` ; libellés « Buffer Insights » des rapports remplacés par la table n8n.
- linkedin-carrousel : PDF déposé dans le bucket R2 public `linkedin-medias` (URL r2.dev) pour `media_url`.
- annonce-mission-linkedin : routine Windows du relevé à 48 h arrêtée (15/11), relevé à la main.
- linkedin-mise-en-forme : gras facultatif dans la légende de carrousel écrit en clair.
- france-travail-extraction : `playwright.js recherche` à vérifier au premier lot réel.
- CLAUDE.md du dépôt : clause d'activation manuelle alignée sur la formule des skills.

## parallelisation-et-routage

Le mode « économie ». Claude arrête de tout faire lui-même : il regarde ce que tu demandes, décide quel assistant suffit (Haiku pour le mécanique, Sonnet pour le courant, Opus pour ce qui demande vraiment de réfléchir) et lui passe le travail. Pour un gros lot (50 documents à résumer, 60 lignes à classer, 12 pages à auditer), il découpe et lance plusieurs assistants rapides en même temps. Moins de tokens consommés, et plus rapide. À l'inverse de ce qu'on croit, elle sert surtout à **freiner** : Claude a tendance à lancer des assistants pour des broutilles, et elle lui dit quand ça n'en vaut pas la peine. Dis « parallélise ça », « active le routeur » ou « mode économie de tokens » ; `mode normal` pour l'arrêter.

## linkedin-mise-en-forme

**Évals de déclenchement le 21/11/2026** : `evals/evals.json`, 10 requêtes qui doivent lancer la skill et 10 quasi-voisines (carrousel, commentaires, veille, analyse du lundi) qui doivent aller ailleurs. **Audit du 21/11/2026** : la skill ne se lance plus d'elle-même, seulement quand tu la demandes ou qu'une autre skill LinkedIn la charge ; fiche réécrite au présent (historique à part) ; le repli sur Zernio pour retrouver les posts précédents est retiré (Zernio est abandonné). **Correctif des fins répétées le 22/10/2026** (demande de Nomena) : `controle-avant-publication` n'indexait pas `linkedin/posts-nouveaux/` (seuls les dossiers datés et les annonces), donc q2 et q3, tous deux finis par « Dix minutes, aujourd'hui », n'étaient jamais comparés (post marqué début seul) ; corrigé, avec test sur les textes réels. Les annonces de mission Partners sont exclues du contrôle des fins par leur type dans le registre (`;type=annonce-mission` dans `sujets.csv`), pas par leur texte. 108 tests. **Fins répétées entre les deux comptes le 22/10/2026** (demande de Nomena) : `controle-avant-publication` compare l'ouverture (3 premiers mots) du dernier paragraphe et de la dernière phrase de chaque post sur les 10 posts voisins, publiés ou programmés, Agency et Partners confondus ; la même ouverture (« Dix minutes, aujourd'hui ») est un constat bloquant. 3 tests. **Exception « offre » le 21/10/2026** (demande de Nomena) : `verif-post --offre <url>` dispense de « (source : ... ) » les chiffres de la page d'offre de claudeagency.fr citée, si le `.md` du post porte la ligne `Page d'offre : <url>` ; aucun autre post n'est touché. **Types d'accroche le 19/10/2026** (demande de Nomena) : `verif-post` classe l'accroche en six types au lieu de trois (question, citation, échéance, chiffre, annonce, affirmation) ; une quantité dite en lettres (« plus de la moitié », « un sur trois », « la majorité ») compte comme « chiffre » ; « situation » n'est pas calculée. 97 tests. **Gras et accroche le 18/10/2026** (demande de Julien, chiffres Buffer des posts Claude Partners) : jusqu'à 4 passages en gras par post au lieu de 2, jamais toute la première ligne, et le TJM en gras compte pour un seul passage. La skill liste les accroches qui marchent (un chiffre concret en ligne 1, le lecteur nommé par son métier) et celles qui ne marchent pas (« Et si… ? », question abstraite). 93 tests. **Noms propres à chiffre le 16/10/2026** (demande de Nomena) : le critère « aucun chiffre sans source » de `verif-post.mjs` lit la liste `linkedin/noms-propres-autorises.txt` des livrables (option `--noms-propres`). Seule la chaîne exacte est exemptée (« OPCO 2i »), les chiffres autour restent contrôlés. 91 tests. **Règles de Julien du 14/10/2026** : nouvelle règle 0 (2 posts par jour et par compte, un fait réel sans exemple inventé, moule cassé, sujet non répété sur 30 jours, lien en commentaire et aucune précaution, client qui s'arrête de défiler). Nouveau `scripts/controle-avant-publication.mjs` : avant de programmer, il lit la file Buffer relevée et les `.final.txt`, et refuse un jour à 3 posts, « inventé », « Ma position », un lien ou une précaution dans le corps, un sujet repris sur le compte avant 30 jours ou le même jour sur l'autre compte (registre `linkedin/sujets.csv` des livrables). `verif-post.mjs` : fourchette 1 300-1 900 abandonnée (plafond 3 000), critère « règles de Julien 14/10 », variété étendue à la longueur et aux fins en question à répétition ; la question finale n'est plus une consigne permanente ; le lien va en commentaire (remplace la consigne du 03/09). 90 tests. **Comptage des emojis corrigé le 03/10/2026** : un emoji suivi de son sélecteur invisible (❤️) comptait pour deux, et le sablier ⏳ ou le réveil ⏰ ne comptaient pas du tout — vu sur un post réel à 4 emojis mesuré à 3. Un test ajouté (76 au total). **Contrôle de variété étendu aux 5 derniers posts du compte le 30/09/2026** : `scripts/verif-post.mjs verif <brouillon>` ne compare plus seulement le post précédent. Il lit jusqu'à 5 `.final.txt` du même compte (les 5 derniers strictement avant le brouillon ; à défaut de dossier local, les 5 derniers posts publiés via Zernio) et ajoute le 16e critère « variété sur les 5 derniers posts », qui refuse et nomme le post en cause (n°1 = le plus récent) si le brouillon reprend : le même schéma (accroche, nombre de blocs, fin) qu'un de ces 5 posts ; les 3 premiers mots de l'accroche ; la même dernière ligne mot pour mot (un lien ou une ligne « Source » ne compte pas) ; une même phrase en gras (2 mots minimum). Un même *type* d'accroche ou de fin sur plusieurs posts reste permis (il n'y a que trois types, et finir sur une vraie question est une consigne permanente). Le critère « schéma différent du post précédent » reste. `precedent.mjs` : nouvelles `precedentsLocaux` et `derniersPostsZernio` (`limit=5`), `resoudrePrecedent` renvoie aussi `textes` et `sources`. 10 tests ajoutés (75 au total). **Post précédent branché automatiquement le 30/09/2026** (consigne de Julien du 29/09) : `scripts/verif-post.mjs verif <brouillon>` retrouve seul le post précédent du même compte (`a<N>.final.txt` = julien-agency, `p<N>.final.txt` = julien-partners) — le `.final.txt` le plus récent du compte dans `livrables-Claude-Agency/linkedin/` (chemin configurable : `--dossier` ou `LIVRABLES_LINKEDIN_DIR`), strictement avant le brouillon s'il s'y trouve ; sinon le dernier post publié via l'API Zernio (`GET /v1/posts`, lecture seule, clé jamais affichée) ; sinon un avertissement, sans échec. Options `--precedent`, `--compte`, `--dossier`, `--sans-precedent`. Nouveau `scripts/precedent.mjs`, 13 tests ajoutés (65 au total). **Règle de publication mise à jour dans `CLAUDE.md`** : feu vert permanent pour les posts `julien-agency` et `julien-partners`, le reste garde la règle du feu vert. Premier constat réel : `a6` a le même schéma que `a5`. **Consignes de Julien du 29/09/2026 (mail de 22h08), appliquées le 30/09/2026** : l'accroche est libre (question, prise de position, chiffre ou situation concrète ; les 2 premières lignes doivent donner envie de cliquer sur « … plus », plafond de 140 caractères conservé) ; 1 à 4 blocs, avec ou sans titre, plus d'émojis 👉 ⚡ ✅ imposés (6 au maximum, en tête de ligne) ; fin libre, « Et vous ? » n'est plus obligatoire ; gras : 1 ou 2 passages par post au maximum (remplace « au moins huit ») ; trois tournures interdites de plus (« Notre lecture : », « Testons-la. », « Suivons son regard. »), refusées aussi quand elles sont déjà en gras Unicode ; nouvelle règle de variété : jamais deux posts de suite sur un compte avec la même accroche, le même nombre de blocs et la même fin. `scripts/verif-post.mjs verif <brouillon> [<post-précédent>]` mesure désormais 14 critères (15 avec le post précédent, qu'il ne devine pas). Le contrôle des accents et des anglicismes ne change pas. 52 tests (`npm test`) ; deux fixtures et deux regex de `linkedin-veille-virale` adaptées pour rester au vert (45 tests). **Garde-fou d'accents réparé le 29/09/2026** (la 1re ligne de A4, « Confier l'IA a un seul salarie de l'equipe est-il un risque sous-estime ? », tout en gras sans accent, avait obtenu 14/14). Trois trous cumulés : « l'equipe » restait un seul mot (l'élision n'était pas découpée), « salarie »/« estime »/« sous-estime » existent aussi sans accent (homographes) donc le dictionnaire les jugeait valides, et « a » (une lettre) était ignoré d'office ; le gras Unicode coupé à chaque « ? », « - » ou virgule faisait en plus perdre tout contexte. Le contrôle lit désormais la ligne entière, découpe l'élision et ne juge que les mots en gras : « a » pour « à » (devant un infinitif, en début de phrase, après un infinitif sans sujet), mots en e- (« equipe », « etat »), composés (« peut-etre », « touche-a-tout ») et participes en -e qui existent en -é (après être/avoir, ou composé à préfixe en fin de propos, « sous-estime »). Pas de faux positifs sur « a-t-il », « il a », « l'a », « A4 », « projet », « risque ». Limite : un homographe sans indice de contexte (« un seul salarie ») ne se voit pas sans fréquence d'usage. Deux fixtures de test contenaient elles-mêmes la faute (« a noter » ; « Ce qui a change » dans linkedin-veille-virale) : corrigées. 9 tests ajoutés (44 au total). **Contrôle des anglicismes ajouté le 29/09/2026** (le post A1 du 28/09 était parti avec « process ») : 15e critère bloquant « aucun anglicisme » dans `scripts/verif-post.mjs` — le post est refusé, avec le mot fautif et son équivalent français (`"process" (dites plutôt "processus")`). Le contrôle réutilise la liste de `linkedin-carrousel/lib/valider-anglicismes.js` par import direct, sans copie : un mot ajouté là-bas vaut pour les deux skills. 5 tests ajoutés (« process », « deadline », « feedback », un mot en gras Unicode, un post propre, plus un test qui rejoue toute la liste partagée). **Garde-fou dictionnaire ajouté le 28/09/2026** (demande de Julien, après 3 posts publiés avec un accent retiré à tort dans le gras — « dependance », « coute », « defaillance », « declarent »— que rien ne détectait) : nouveau 14e critère « aucun accent manquant dans le gras », basé sur un dictionnaire français réel (`an-array-of-french-words`, ~336k mots) plutôt qu'une liste maison — un mot en gras dont la forme sans accent n'existe pas mais dont la forme accentuée existe est refusé, le mot fautif nommé ; un anglicisme ou nom propre sans équivalent accentué n'est jamais signalé à tort. 6 tests ajoutés rejouant les 4 cas exacts. Règles de forme obligatoires pour tout post LinkedIn de Julien, sur les deux comptes, depuis le 29/09/2026 : accroche libre qui donne envie de cliquer sur « … plus », 1 à 4 blocs avec ou sans titre, 1 ou 2 passages en gras au maximum (tous sans accent — le gras Unicode de LinkedIn n'a pas de lettre accentuée), 6 emojis au plus et en tête de ligne, phrases de 20 mots maximum, corps entre 1 300 et 1 900 caractères, jamais deux posts de suite sur le même schéma. `scripts/verif-post.mjs verif <brouillon>` mesure désormais quinze critères (contre neuf au départ) et sort en code 1 si l'un échoue ; `scripts/verif-post.mjs gras "<segment>"` fabrique le gras et refuse un segment accentué. Test adversarial du 22/09/2026 (même méthode que le 18/09 sur les autres skills LinkedIn) : ajoute un critère « aucun chiffre sans source » (repris de `linkedin-carrousel`, absent jusque-là — un chiffre inventé passait sans encombre) et corrige un contournement réel de la banque de formulations interdites (« C O M M E N T E Z O U I » espacée lettre par lettre, ou séparée par un tiret/de la ponctuation, passait à travers). Documente aussi deux limites sciemment non couvertes (une troisième police Unicode « gras » silencieusement ignorée ; le contrôle de langue de l'accroche, volontairement absent). Logique extraite dans `scripts/lib.mjs`, 35 tests (`npm test`). Se combine avec `contenu-linkedin` (une skill de projet, dans le dépôt `visibilite-ops` — pas une skill de ce paquet, donc pas toujours chargeable selon le dossier de travail), qui dit quoi écrire.

## linkedin-carrousel

**Audit du 21/11/2026** : le gras du texte du post sort désormais dans la même police que `linkedin-mise-en-forme` (gras sans empattement), donc plus de refus « mauvaise police » ; fiche ramenée de 870 à 220 lignes, historique à part. **Description sans chevrons le 16/10/2026** : claude.ai supprimait `<sujet>` et affichait deux avertissements à chaque synchronisation, la description dit maintenant « [sujet] ». **Règles de Julien du 14/10/2026** : légende sans gras, sans emoji et sans question d'accroche désormais acceptée (règle 3) ; « inventé », « Ma position », lien dans le corps et précaution refusés, en clair comme en gras Unicode. 197 tests. **Installation documentée le 03/10/2026** : la première fois sur un poste, lance `npm ci` puis `npx playwright install chromium` dans le dossier de la skill. Sans ces deux commandes, la fabrication du PDF échoue (62 tests sur 196 en échec sur un poste neuf, 196 sur 196 après). **Exemple `julien-agency-2026-09-14-v2` débarrassé de « process » le 29/09/2026** (validé par Julien) : diapos 2 et 4, `commentary.txt` et `.brouillon.txt` corrigés (« votre recrutement perd… », « une démarche non pilotée », « votre recrutement hésite », « ce recrutement »), contrôle des anglicismes 0 refus sur les 12 fichiers, 196 tests verts, PDF régénéré en local sans rien publier. Le post publié le 15/09 reste en ligne avec l'ancien texte (correction à la main par Julien). **Garde-fou dictionnaire ajouté le 28/09/2026** (demande de Julien, même incident que `linkedin-mise-en-forme` — la liste fermée `MOTS_SANS_ACCENT_VERS_CORRECT` ne couvrait pas « dependance », « defaillance », « declarent ») : `verifierMotsAccentuesEnGras` (`lib/valider-post.js`) est désormais doublé d'un vrai dictionnaire français (`an-array-of-french-words`, ~336k mots) en plus de la liste fermée existante, qui reste active pour le texte hors gras. 5 tests ajoutés rejouant les 4 cas exacts. **Deux finitions de la checklist recrutement le 26/09/2026** (demande de Julien) : ligne avant la signature reformulée (« Accusés de réception, relances à 48 h : l’IA peut les envoyer pour vous. C’est le métier de Claude Agency. ») ; ligne de source reformulée (« Source du délai de deux semaines (point 2) : Yaggo/Ifop, baromètre expérience candidat, janvier 2026. »). Vérifié par rendu réel (page unique, rien de coupé). **Quatre retouches de la checklist recrutement le 26/09/2026** (demande de Julien) : point 2 ne répétait plus que le titre, remplacé par une action (« Annoncez au candidat la date de votre réponse dès le premier échange »), la ligne de source en bas de page précise désormais qu'elle justifie le délai de deux semaines du point 2 ; point 4 recentré sur une action datée (« Notez la date de chaque échange. Sans nouvelle de vous depuis 48 h, relancez. ») ; une ligne ajoutée avant la signature sur le métier de Claude Agency (accusés de réception et relances automatiques), sans chiffre promis ; `claudeagency.fr` ajouté au pied de page. Vérifié par rendu réel (page unique, rien de coupé, texte foncé ≥14px). **Checklist PDF A4 ajoutée le 26/09/2026 (demande de Julien) : `generer-checklist-pdf.js` produit un lead magnet une page (10 points actionnables avec exemple concret) à partir d'un nouveau gabarit `templates/checklist-a4.html` (mêmes polices/couleurs/logo que les carrousels, canevas 794×1123px = A4 à 96dpi, mesure réelle de la hauteur avant export pour refuser tout débordement). Premier usage : la checklist recrutement promise dans le carrousel julien-agency programmé le 26/09/2026 08:30 Paris (`a-publier/julien-agency-2026-09-26-checklist-recrutement.pdf`), en continuité du carrousel source (même chiffre Yaggo/Ifop, même délai de relance 48h, même réseau de recommandations). « Fais-moi un carrousel » : compose un carrousel LinkedIn (PDF de 6 à 10 pages) pour Claude Agency ou Claude Partners à partir d'un sujet. Refonte complète du dessin le 24/09/2026 (demande de Julien) : 6 modèles de page (accroche, gros chiffre, comparaison, checklist, citation, appel à l'action) au lieu d'un seul ; logo réel, photo de l'auteur et couleurs de marque visibles sur CHAQUE page (avant : masqués sur la page 1) ; polices Bricolage Grotesque + Schibsted Grotesk (mesurées réellement sur les deux sites de marque, plus Fraunces/Inter jugées « IA ») ; emplacement image optionnel signalé explicitement tant que fal.ai n'est pas accessible. Quatre corrections le même jour après relecture du premier carrousel de test : limite de mots relevée à 60 (avant 25) et comptée sur TOUS les champs visibles d'un modèle (titre, texte, chiffre, items, colonnes, citation, auteur, bouton — pas seulement titre+texte comme avant, un vrai trou de couverture) ; nombre de diapos ramené à 6-10 (avant 8-12, conforme au brief initial qui l'avait déjà spécifié) ; numéro de page reformulé en « N/Total » (ex. « 3/10 ») à la place de « 01 », cité par Julien parmi les défauts du dessin ; règle ajoutée interdisant toute citation ou témoignage inventé (incident réel : une citation attribuée à « un dirigeant de PME » sur le carrousel de test, jamais publiée, corrigée avant tout envoi). **Publication reelle basculée sur Zernio le 24/09/2026** (mail de Julien : Composio ne sait publier aucun document/PDF, ce qui partait sous ce canal jusque-là était en réalité une grille d'images, pas un vrai carrousel feuilletable) : `publier-zernio.js <compte> <pdf> <documentTitle> [texte-post.txt] [--publier]`, en trois appels (`POST /v1/media/presign`, upload sur l'URL signée, `POST /v1/posts` avec un média `document` et `platformSpecificData.documentTitle`), avec vérification réelle (`GET /v1/accounts`) que l'`accountId` Zernio utilisé correspond bien au compte demandé avant tout envoi — jamais d'appel `/v1/posts` sans le drapeau `--publier` explicite. `node etat.js` donne un point de situation avant de commencer. **Le 25/09/2026, premier vrai carrousel publié pour julien-agency** (sujet sourcé Bpifrance/Insee) : révèle un bug jamais vu jusque-là, l'emplacement image des modèles checklist/comparaison n'avait aucune règle CSS (introduit le 24/09/2026, jamais utilisé avec une vraie image avant) — une image sans hauteur contrainte faisait déborder le bloc et chevaucher le bandeau logo, corrigé dans les deux templates (hauteur fixe 480px, `object-fit: cover`). Publication automatique désormais actée pour julien-agency et julien-partners uniquement (mail de Julien du 24/09/2026), voir SKILL.md. **Corrigé le 25/09/2026 (même jour, premier carrousel julien-partners)** : le correctif ci-dessus ne s'appliquait en réalité JAMAIS — un second bloc CSS `.image-slot` plus ancien, laissé après la refonte du 24/09, écrasait la hauteur fixe par la cascade (dernière règle du fichier gagne), retirant `height: 480px` et repassant `img { height: auto }`. Trouvé par rendu réel (l'image débordait encore malgré le « correctif »), corrigé en supprimant le bloc dupliqué dans les deux templates, confirmé par les 132 tests (`node --test`) et un nouveau rendu visuel propre. Premier carrousel réel publié pour julien-partners le 25/09/2026, sujet « le temps gagné par l'IA sert-il vraiment à quelque chose, ou isole-t-il davantage ? » (sources Opinium pour OpenAI et Collective.work/Shine), 1 image fal.ai réelle (flux/schnell) sur la diapo checklist — un second essai d'image sur une diapo `comparaison`/`gros-chiffre` a débordé la diapo (texte trop dense pour 480px d'image) et a été retiré plutôt que publié en l'état. **Six corrections le même jour (25/09/2026), après relecture par Julien du carrousel julien-agency publié plus haut** (`urn:li:ugcPost:7509117168333287425`) : photo d'ordinateur à l'écran vide retirée d'une diapo ; titre qui touchait le trait décoratif du haut, corrigé dans les deux gabarits (`.image-slot` réduite de 480px à 380px — un premier correctif avait déplacé le débordement du haut vers le bas plutôt que de le résorber, corrigé après un second rendu réel) ; texte de soutien des pages « gros chiffre » agrandi et assombri (40px gris → 46px encre) dans les deux gabarits ; garde-fou d'accents élargi après une faille réelle (un mot toujours accentué, écrit sans son accent À L'INTÉRIEUR d'un passage en gras, échappait à tout contrôle — `convertirGras` vérifie désormais aussi ces mots, et `documentTitle`, jamais vérifié jusque-là, passe maintenant par le même contrôle avant tout envoi Zernio) ; règle ajoutée — le texte d'un post de carrousel fait 5 lignes maximum (accroche/promesse/appel à l'action), la fourchette 1300-1900 caractères de `linkedin-mise-en-forme` ne s'applique plus ici ; une page utile ajoutée (« Comment choisir votre premier process »). Bug d'environnement trouvé au passage, sans rapport : un `.env` à fins de ligne Windows (CRLF) faisait échouer silencieusement la lecture de `ZERNIO_API_KEY`, corrigé. Carrousel corrigé republié pour julien-agency, ancien post volontairement conservé (Julien fera le ménage lui-même). **Cinq nouveaux garde-fous le même jour (deuxième mail de Julien, 25/09/2026)** : anglicismes courants refusés (process, deadline, feedback, workflow, business...) sur les diapos, le titre du document et le texte du post ; une page « Comment... »/« méthode » sans exemple concret refusée ; modèle « citation » redessiné pour ne plus jamais se lire comme une page vide (fond contrasté plein, guillemet et texte agrandis, vérifié par rendu réel) ; image réelle exigeant désormais un `imagePrompt` tracé, refusé si le sujet est un décor générique (clavier, écran vide...) ; rappel verrouillé par test que les 5 lignes maximum du post et les accents sur les 3 mêmes surfaces restent actifs. Carrousel de test généré et rendu localement, jamais publié. **Bug trouvé en vérifiant ce carrousel (même jour)** : un titre qui se termine par une phrase complète produisait un nom de fichier « ...pourquoi..pdf » (double point) — corrigé par une fonction partagée (`retirerPointFinal`) appliquée au nom de fichier ET au `documentTitle` envoyé à Zernio. **Quatre corrections le même jour après relecture page par page du carrousel de test (deuxième vérification de Nomena)** : une citation attribuée à « Julien Rayes » qu'il n'a jamais publiée — corrigé par un nouveau champ `citationSource` (URL/document réel), sans lequel l'attribution ne s'affiche plus jamais, quel que soit le contenu du champ `auteur` ; toute page qui affiche un chiffre montre désormais sa source en petit en bas de page, refusée sinon par le validateur ; texte de corps unifié (gris/taille) sur tous les modèles, plus une consigne « page fusionnée plutôt que laissée à moitié vide » ; règle « un seul fil » ajoutée (exemples, avant/après et chiffres doivent tous servir le sujet de l'accroche — incident réel : un chiffre sur l'adoption de l'IA glissé sous un hook sur la disparition des candidats, vrai mais hors sujet). Carrousel de test régénéré avec un sujet cohérent de bout en bout, un vrai chiffre sourcé (France Travail) et une vraie image fal.ai déjà présente dans le dépôt. **Troisième relecture le même jour, 3 corrections** : la page 5 débordait réellement (titre qui touchait le trait du haut, image jusqu'au pied de page) — corrigée sur ce carrousel (image déplacée sur une page moins chargée) ET nouveau garde-fou `validerEspacementReel` qui mesure par rendu Playwright réel l'écart haut/bas de chaque page, refuse sinon ; l'appel à l'action « En savoir plus » ne menait nulle part dans un PDF — remplacé par une action concrète faisable depuis LinkedIn, et un garde-fou réutilise désormais la banque de formulations interdites du texte du post sur le modèle « cta » ; le chiffre ne prouvait pas l'accroche — remplacé par une vraie donnée sourcée (Yaggo/Ifop, janvier 2026) qui mesure exactement ce que l'accroche annonce, après une recherche qui a écarté un chiffre circulant sur plusieurs blogs sans source primaire vérifiable. **Programmation ajoutée le 26/09/2026** (demande de Julien) : `publier-zernio.js` accepte désormais `--schedule <scheduledFor> <timezone>` (heure locale ISO + fuseau IANA, ex. « 2026-09-26T08:30:00 » / « Europe/Paris »), confirmé réel en lisant directement l'exemple officiel de `docs.zernio.com/quickstart` — `publishNow` passe automatiquement à `false` dès qu'une programmation est demandée, jamais les deux en même temps.

## linkedin-commentaires

**Exemple anonymisé le 12/10/2026** (demande RGPD) : le nom d'un commentateur retiré d'un test et d'un commentaire de code, comportement inchangé. **Genre « reponse » ajouté le 07/10/2026** : les réponses aux commentaires reçus sous les posts de Julien (Buffer Community) ont leur propre genre dans `validerCommentaire`, au lieu d'être déclarées « desaccord_argumente » pour passer. Mêmes contrôles de forme que les commentaires (longueur, accents, tournures vides, lien, anecdote non sourcée, généralisation vague), plus un refus de toute promesse au nom de Julien : recontact ou message privé (« je reviens vers vous », « en message privé »), rendez-vous, prix. Une réponse n'entre ni dans le quota, ni dans le registre, ni dans la base Notion des commentaires. **Comptes cibles julien-agency le 07/10/2026** : Michel Diaz et Estelle Marocco ajoutés (validés par Julien), 16 comptes. **Corrigé le 30/09/2026** : `lib/notion.js` définissait `appelNotion` sans l'exporter, ce qui faisait planter tout script de création de lignes Notion qui l'importait (`appelNotion is not a function`) ; il est désormais exporté, sans changer le comportement des autres fonctions. **Corrigé le 30/09/2026** : le canal MCP Composio (`connect.composio.dev/mcp`) ne renvoie plus d'en-tête `Mcp-Session-Id` (serveur sans état) et `lib/composio.js` refusait alors toute publication Agency (« aucun Mcp-Session-Id recu ») ; l'en-tête étant facultatif dans le protocole MCP, la session absente est désormais tolérée (aucun en-tête envoyé ensuite), seuls les vrais échecs (HTTP ≠ 200, réponse illisible) restent des erreurs. **Sortie du dry-run isolée le 29/09/2026** : `dry-run.js` n'écrit plus jamais la fixture versionnée `commentaires-exemple-fixture.json` (un dry-run avec une clé Apify réelle y déposait des identifiants de vrais posts LinkedIn dans un dépôt public) ; le résultat va dans `dry-run-sortie/dernier-dry-run.json`, ignoré par git, et la fixture n'est plus que lue. **Chargement autonome du `.env` ajouté le 29/09/2026** (même mécanisme que `linkedin-carrousel`) : `dry-run.js`, `creer-page-notion.js` et `mettre-a-jour-stats.js` lisent désormais le `.env` de la skill au démarrage, une clé déjà dans l'environnement restant prioritaire ; sans clé, le script s'arrête avec un message explicite, jamais de repli fixture silencieux. « Les commentaires du jour » : trouve des posts récents (moins de 4h en priorité) sous des comptes ciblés pour Claude Agency ou Claude Partners, et rédige un commentaire sur mesure dans l'un des quatre genres prévus — jamais une expérience inventée sans confirmation réelle, jamais plus de 5 par jour ni deux fois la même personne. Publie désormais chaque compte sur son bon canal (Claude Agency et Claude Partners ne partagent plus la même connexion), et journalise aussi les échecs de publication, pas seulement les succès. **Corrigé le 25/09/2026** : un post publié dans un groupe LinkedIn (ex. « NBC Réseaux d'Affaires ») pouvait être retenu comme candidat prioritaire par la fenêtre de fraîcheur puis refusé par LinkedIn à la publication (403, aucun compte n'a la permission de commenter dans un groupe) — `estPostDeGroupe` (`lib/trouver-posts.js`) écarte désormais ces posts avant même le tri par fraîcheur. Corrige le 22/09/2026 un vrai contournement trouvé par test adversarial : un domaine nu sans « www. » ni « http(s):// » (ex. « monsite.fr », « bit.ly/abc123 ») échappait entièrement à l'interdiction de lien. Même correctif de `valider-orthographe.js` que `linkedin-carrousel`. Deuxième passage adversarial le même jour, 3 failles réelles corrigées : un lien avec espaces insérés autour du point (« mon site . fr ») échappait aussi à l'interdiction ; une variation d'espace interne dans le nom d'une personne ciblée (double espace, tabulation) contournait « jamais deux fois la même personne » ; une date de publication future ou non parsable passait le plafond dur de fraîcheur de 48h sans erreur (comparaison silencieusement fausse avec `NaN`). `node etat.js` donne le quota du jour avant de commencer.

## linkedin-veille-virale

**Règles de Julien du 14/10/2026** : un post de veille part d'un fait réel de Julien, jamais du seul post viral d'un autre ; le gras n'est plus obligatoire ; les règles 2, 3 et 5 passent par le pont vers `linkedin-mise-en-forme`. 47 tests. **Veille julien-agency élargie le 07/10/2026** : 8 comptes francophones propres à Agency (formation, IA), validés par Julien, avec leurs abonnés dans `abonnes-comptes.json` ; la liste de julien-partners ne change pas. Une page d'entreprise (C-Campus) a été retirée : l'acteur Apify ne renvoie pas d'identifiant d'auteur, donc pas de score. **Renvoi aux règles de forme nettoyé le 03/10/2026** : la skill recopiait encore les règles du 18/09 (accroche en question, huit passages en gras, trois titres), périmées depuis le 29/09. Elle renvoie désormais à `linkedin-mise-en-forme` sans rien recopier ; son contrôle automatique, lui, était déjà à jour. **Corrigé le 30/09/2026** : `lib/notion.js` définissait `appelNotion` sans l'exporter (`appelNotion is not a function` pour tout script qui l'importait) ; il est désormais exporté, comportement des autres fonctions inchangé. **Sortie du dry-run isolée le 29/09/2026** : `dry-run.js` n'écrit plus jamais la fixture versionnée `veille-exemple-fixture.json` (même correctif que `linkedin-commentaires` 1.2.10) ; le résultat va dans `dry-run-sortie/dernier-dry-run.json`, ignoré par git. **Chargement autonome du `.env` ajouté le 29/09/2026** (même mécanisme que `linkedin-carrousel`) : `dry-run.js`, `creer-page-notion.js`, `mettre-a-jour-stats.js` et `bilan.js` lisent désormais le `.env` de la skill au démarrage, une clé déjà dans l'environnement restant prioritaire ; sans clé, le script s'arrête avec un message explicite, jamais de repli fixture silencieux. « Fais la veille du jour » : surveille des comptes LinkedIn suivis, calcule un vrai score d'engagement (réactions, commentaires, partages rapportés aux abonnés) et propose un post recyclé/inspiré pour Claude Agency ou Claude Partners — jamais deux fois le même jour, jamais plus de trois par semaine, vérifié contre un registre réel. Rebranché le 22/09/2026 sur les critères de `linkedin-mise-en-forme` (import réel, `lib/valider-mise-en-forme.js`) au lieu des 3 critères repris jusque-là de `linkedin-carrousel` — les deux posts déjà publiés (Bernard Marr, Andrew Ng) n'auraient obtenu que 6-7/13 sur le vrai barème. Ses propres garde-fous de quota/registre (date stricte AAAA-MM-JJ, semaine lundi-dimanche) ont été passés au crible par le même test adversarial du 22/09/2026 sans qu'aucun contournement n'y soit trouvé — déjà durcis lors de l'audit du 15/09/2026. La voie réelle actuelle (Buffer, geste manuel) reste hors de portée de ce garde-fou. `node etat.js` donne un point de situation avant de commencer.

## analyse-lundi-linkedin

**Règles de Julien du 14/10/2026** : nouveau `scripts/objectif-julien.mjs` pour le point du 28/10 (médiane d'Agency sur les posts du 15 au 28/10, posts mûrs seulement, comparée à 163 et au seuil de 500). 25 tests. « Lance l'analyse du lundi » : Claude relève les chiffres des deux comptes LinkedIn (Claude Agency et Claude Partners) dans Buffer Insights, seule source depuis le 08/10/2026 à la demande de Julien, et écrit un rapport qui a toujours la même forme : la semaine écoulée, le week-end à part, et l'historique par format. Il ne garde que les chiffres fixés par Julien : impressions, réactions, commentaires, taux d'engagement. Il suit aussi le test des formats d'octobre (texte, image et carrousel) sur 4 semaines : les calculs sont faits par un script, jamais de tête, et le verdict reste provisoire tant que les 4 semaines ne sont pas passées. « Vérifie les créneaux du calendrier » contrôle les posts prévus contre la file Buffer. Il ne modifie rien, il lit seulement.

## annonce-mission-linkedin

**Retour au format 💼 le 18/10/2026** : la première ligne redevient « 💼 Mission freelance IA : intitulé, durée, lieu », suivie du TJM en gras. C'est le format des 5 meilleurs posts du compte (Buffer). **Règles de Julien du 14/10/2026** : le lien de la fiche va en premier commentaire, plus dans le texte ; une annonce compte dans les 2 posts par jour ; un post décalé à 17:30 seulement si le jour reste à 2 posts. « Nouveau lot d'annonces de mission » : Claude reprend toute la chaîne des annonces freelance IA de Julien sur la page Claude Partners. Il lit le document de Julien, le compare aux annonces d'origine, rédige, fait les fiches image, propose le planning, teste une annonce avec image dans Buffer avant le reste, relit la file, prépare le mail du planning en brouillon et met en place le relevé à 48 h. Rien n'est programmé sans la confirmation écrite de Julien qu'il porte les missions, ni sans tes trois accords (textes, images, programmation).
