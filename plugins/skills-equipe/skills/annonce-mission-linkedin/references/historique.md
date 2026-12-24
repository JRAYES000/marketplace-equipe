# annonce-mission-linkedin : historique (sorti de SKILL.md le 2026-11-21)

- 08/10/2026 : chaîne d'origine, lot `v4/` (`livrables-Claude-Agency/NOTES.md`). Règle v4 : TJM jamais en gras,
  accroche « 450 € HT par jour pour… ».
- 08/10/2026, 15:55 Paris, Julien : « Vos objectifs reposent uniquement sur les métriques de Buffer. »
- 14/10/2026 : règles de Julien (linkedin-mise-en-forme, règle 0). Le lien passe du texte au premier
  commentaire (avant : lien dans le texte, premier commentaire vide).
- 18/10/2026 : décision de Julien, ligne 1 au format 💼 avec le TJM seul en gras (remplace la règle v4).
  Mesure qui l'a motivée :

  (Buffer, relevé du 18/10/2026, posts Partners publiés depuis plus de 48 h, médiane
  des impressions) : format 💼 avec TJM en gras **2 926** (n = 9, dont les 5 meilleurs posts du
  compte), format v4 « 450 € HT par jour pour… » sans gras **1 477** (n = 3). Biais connu : les 9
  annonces 💼 affichaient toutes 800 €, les v4 de 320 à 600 €. Refaire la mesure au prochain lot.

- La routine « LinkedIn - 5 Releve 48 h des annonces » avait une date de fin au 15/11/2026.
- 28/11/2026 : décisions de Julien (1.3.0). Structure de ses deux annonces virales imposée (Fabrique
  pédagogique IA, 116 079 impressions ; Portail de support B2B), archivées dans `posts-viraux.md`. Texte seul,
  sans image (mesure à l'étape 4). Lien de la fiche de retour dans le corps, phrase finale exacte. Compte
  julien-agency. Mandat présumé pour toute annonce soumise par Julien. Deux-points gardés en ligne 1.
  Retirés : phrase « pourquoi cette mission vaut le coup », phrase d'envoi, premier commentaire, fiches image,
  alternance avec / sans image. Programmation dans l'outil natif LinkedIn : le workflow 38 refuse les liens.
- 28/11/2026, plus tard (1.3.1) : bloc final mis en avant (👉 et « Vous vous reconnaissez ? » en gras), condition
  « si votre profil correspond parfaitement à ce que nous cherchons » et ligne des critères de sélection
  (expériences similaires, certifications officielles, tarif journalier). Demande de Julien.
- 28/11/2026 (1.3.2) : le workflow 38 admet le seul lien `https://lnkd.in/dekT3NU3` dans le texte (nœud
  `Preparer`, testé en brouillon). Programmation de nouveau par n8n ; l'outil natif LinkedIn devient le repli.
  « aucune phrase > 20 mots » sur la liste « Concrètement : » devient un échec connu de `verif-post.mjs`.
- 02/12/2026 (1.5.0) : routine Upwork hebdomadaire confiée à n8n (workflows 101 et 102). Choix de Julien :
  publication directe sans validation, mardi, jeudi et samedi, exécution n8n, clients hors France en repli,
  relevé à 48 h et bilan mensuel. Essais à blanc du 02/12 : 125 à 134 annonces lues, 26 à 43 candidates, 2 ou 3
  retenues ; textes trop longs et budget de 200 $ corrigés avant activation.
- 29/11/2026 : compte `julien-partners` (profil `julien-rayes-claude-partners`, `compte: partners`), décision de
  Julien qui remplaçait `julien-agency` (choisi le 28/11 quand ce profil était passé à Mes Droits Chômage).
  Les deux annonces virales y avaient été publiées.
- 04/12/2026 : profil Claude Partners restreint définitivement par LinkedIn. Annonces et automatismes passés
  sur `agency` (profil `julien-rayes`) par une autre session : workflow 101 à une annonce par jour à 12:00,
  dimanche compris ; lignes partners en file reprises sur agency ; le lien court `lnkd.in/dekT3NU3` remplacé
  par le lien long de la page d'inscription dans le texte (choix de Julien ce jour-là).
- 06/12/2026 : la ligne 74 passe en `erreur` : le workflow 38 refuse tout lien dans le texte autre que le lien
  court. Lien court vérifié mort dans Chrome (accueil de LinkedIn). Julien : « Oui, en commentaire » ; les 8
  lignes en file passent au texte « (lien en premier commentaire) » et au lien long en premier commentaire.
- 07/12/2026 : fiches Notion remises dans le 101, écriture Notion remise dans le 102, base Notion restaurée de
  la corbeille ; copies `w101-en-ligne.json` et `w102-en-ligne.json`.
- 08/12/2026 (optimisation) : skill remise en phase avec ces faits ; détail de la routine sorti vers
  `routine-upwork.md`, tableau de mesure de l'étape 4 vers `mesure-image.md`. Repli retiré : programmation
  dans l'outil natif de LinkedIn via Claude in Chrome sur le profil Partners (profil restreint).
- 12/12/2026 : statistiques LinkedIn du compte `agency` lues dans Chrome (49 posts, fenêtre de 90 jours).
  L'annonce « développeur full-stack et automatisation IA » du 10/12 fait 9 332 impressions (96 % hors réseau,
  48 visites de profil, 38 abonnés, 12 enregistrements) ; les cinq autres annonces au même gabarit font 330 à
  713. L'annonce opticiens republiée le 11/12 fait 404 contre 713 le 29/11. Julien fixe l'objectif du compte
  (recruter des freelances) et valide : métier en tête de l'intitulé, pas de republication, mission longue
  préférée dans le choix du 101. Un seul cas gagnant : à confirmer sur les annonces du 13 au 18/12. Cinq
  lignes en file (81, 82, 83, 84, 92) reçoivent le nouvel intitulé ; la 74 l'avait déjà.
- 12/12/2026 (suite) : Julien décide de corriger l'écart du 08/12. Workflows 100 (`84d0f0ce`) et 101
  (`bcbd4811`) : bloc final « (lien en premier commentaire) », lien d'inscription posé dans
  `premier_commentaire`, alerte « lien dans le texte ». Ligne 92 de la file corrigée et relue. Le workflow 100
  n'a pas été rejoué (clé du webhook absente du poste) : premier contrôle réel au passage du 101, lundi 07:00.
- 16/12/2026 (1.6.0) : bloc final réécrit pour inviter à commenter (Julien). Question en gras « Vous avez fait un
  projet proche ? », invitation à raconter le contexte, ce qui a été construit, ce qui serait refait autrement ;
  puis la fiche et les critères. Aucune promesse de réponse. Appliqué aux workflows 100 et 101 et aux six
  annonces `a_publier` en file (lignes 74, 92, 99, 100, 101, 103). Génération test du 100 : 1 714 caractères,
  aucune alerte. Gain de portée inconnu : à lire au relevé à 48 h (commentaires).
- 13/12/2026 : Julien fixe le tarif affiché à 800 € par jour pour toutes les missions, quel que soit celui de la
  source ; hors taxe depuis le 16/12 (« 800 € HT par jour », jamais TTC). Remplace, pour le tarif affiché, le
  « 1 dollar = 1 euro » du 02/12. Le même jour, la veille LinkedIn (workflow 109) publie des annonces « mission
  repérée par Claude Agency ».
- 24/12/2026 (1.7.0) : la skill reprend ces deux décisions, qu'elle ignorait, l'interrupteur de pause et le 109.
  Ligne 1 sans « IA » admise pour une mission qui n'en comporte pas (annonce du plombier, 17/11). « Un jour libre
  entre deux annonces » ne vise que celles écrites à la main : les routines en publient une par jour.
  Nouveau `controler-annonce.mjs`. Critères de sélection interdits par la loi : l'annonce publiée le 18/12 (ligne
  100) demandait de vivre en Île-de-France. Mesure des annonces du 05 au 21/12 (`upwork_annonces`, relevé à 48 h) :

  | Tarif affiché | Annonces | Réactions, médiane (étendue) | Commentaires, médiane (étendue) |
  |---|---|---|---|
  | 800 € par jour | 8 (du 14 au 21/12) | 92 (28 à 157) | 34 (8 à 107) |
  | horaire, forfait ou « sur devis » | 9 (du 05 au 13/12) | 1 (0 à 20) | 3 (1 à 15) |

  Limites : les deux groupes ne sont pas publiés aux mêmes dates, 3 des 9 avaient une image, les impressions ne sont
  pas relevées. Le métier en tête ne suffit pas seul (6, 13 et 20 réactions sans le tarif). Le bloc final du 16/12
  n'explique pas la hausse : 150, 127 et 55 réactions avec l'ancien, les 14, 15 et 16/12. Rien ne dit combien de
  candidatures valables en sortent.
