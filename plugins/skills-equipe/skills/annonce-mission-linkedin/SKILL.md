---
name: annonce-mission-linkedin
disable-model-invocation: true
description: >
  Rédige et programme les annonces de mission freelance IA de Julien sur LinkedIn (compte Julien Rayes,
  AI Skills Agency) dans la structure de ses deux annonces virales : texte seul, sans image, lien de la fiche en
  premier commentaire. Lecture de la source (.docx ou annonce transmise), rédaction, contrôle, planning,
  programmation, relevé à 48 h. Dit aussi l'état des routines n8n (workflows 100, 101, 102 et 109). Pour « nouveau
  lot d'annonces de mission », « fais l'annonce LinkedIn de cette mission », « fais une offre de mission sur
  LinkedIn ». Pas pour un post ordinaire (linkedin-mise-en-forme) ni un carrousel.
  Activation manuelle : sur demande explicite uniquement.
---

# Annonces de mission LinkedIn (compte Julien Rayes, AI Skills Agency)

Sommaire : Décisions de Julien · Automatismes n8n (100, 101, 102, 109) · 1 Lire la source · 2 Comparer ·
3 Rédiger (structure imposée) · 4 Pas d'image · 5 Planning · 6 Programmer · 7 Relire la file · 8 Mail ·
9 Relevé à 48 h · Fin.
Modèles : [references/posts-viraux.md](references/posts-viraux.md). Routines n8n :
[references/routine-upwork.md](references/routine-upwork.md). Mesure texte ou image :
[references/mesure-image.md](references/mesure-image.md). Historique :
[references/historique.md](references/historique.md). Cas de test : [references/evals.md](references/evals.md).

Dépôt de travail : `livrables-Claude-Agency`, cloné sous `~/Documents/GitHub` (autres emplacements :
`../../lib/livrables.mjs`). Dossier d'un lot :
`sortants/annonces-missions/<AAAA-MM-JJ-slug>/`. Lire d'abord le `CLAUDE.md` du dépôt (pièges connus).

## Décisions de Julien (elles priment sur toute règle plus ancienne)

1. **Compte : `agency`** (profil `julien-rayes`), seul compte LinkedIn depuis le 04/12/2026 : le workflow 38
   refuse `compte: partners` (profil restreint définitivement). Jamais de second compte, aucun outil d'automatisation tiers sur ce profil.
2. **Structure imposée** : celle des deux annonces virales de Julien (étape 3), sans rien y ajouter.
3. **Aucune image** (étape 4).
4. **Le lien de la fiche va en premier commentaire** (Julien, 06/12/2026), le texte dit « (lien en premier
   commentaire) ». Le lien court `https://lnkd.in/dekT3NU3` est mort (il renvoie à l'accueil de LinkedIn) : ne
   plus l'écrire nulle part.
5. **Mandat présumé** : toute annonce que Julien soumet (document, annonce Upwork, demande de client) est une
   mission dont il a le mandat du client. La ligne Conditions dit donc « mission freelance portée par AI Skills
   Agency ». Ne pas redemander de confirmation écrite. Annonce tirée d'un post LinkedIn repéré par la veille :
   « mission repérée par AI Skills Agency » (Julien, 13/12/2026).
6. **Deux-points après « IA »** dans la ligne 1, jamais de tiret long (les originaux en avaient un ; choix
   de Julien).
7. **Tarif fixe : « 800 € HT par jour »** sur toute annonce, quel que soit le tarif de la source (Julien, 13 et
   16/12/2026). Jamais « TTC », « sur devis », ni un taux horaire. Le tarif de la source se note dans le README
   du lot, en euros au même chiffre s'il est en dollars (02/12/2026) ; l'écart n'est pas une question à poser.
8. **Métier recherché en tête de l'intitulé** (Julien, 12/12/2026) : l'objectif du compte est de recruter des
   freelances. L'intitulé de la ligne 1 commence par le métier, dans les mots qu'un freelance tape
   (« développeur full-stack », « développeur d'agents IA », « ingénieur machine learning »), puis la
   spécialité. Jamais le livrable, l'outil ou le secteur seuls en tête. Une mission déjà parue sur ce compte
   ne se republie pas. Mesure et limites : [references/historique.md](references/historique.md), 12 et 24/12/2026.

Trois accords distincts de l'utilisateur, dans la conversation en cours : textes, planning, programmation.
Rien n'est programmé avant le troisième. Aucun mail n'est envoyé par outil.

## Automatismes n8n : à connaître avant de rédiger à la main

Les annonces Upwork ne passent plus par cette skill à la main (Julien, 02/12/2026) : n8n les choisit, les
rédige et les programme. Pour les seules annonces de la routine, Julien a levé trois règles : **publication
directe** (aucun des trois accords), **samedi autorisé**, mandat présumé pour toute annonce choisie.

- **Pause** : l'interrupteur de Cadence (table n8n `cadence_reglages`, `wxshEwBYa9Qu9Y59`, clé `pauses`) arrête les
  routines (`annonces`) ou toute publication (`publication`). Le lire avant de programmer et avant de chercher une panne :
  une ligne dont l'heure passe pendant la pause devient `en_pause`, ne part pas, et demande une nouvelle date.
- **101** (`rzUSOjiqKr6C0YiD`, lundi 07:00) : recherche Upwork, 3 missions au plus, puis une annonce par jour à
  12:00 Paris, à la suite de la dernière mission en file, dimanche compris.
- **109** (`NyYA6g3i6jUgoCXH`, lundi 08:00) : posts LinkedIn de la semaine qui cherchent un prestataire IA ou
  décrivent un besoin, 4 annonces « repérée par » au plus, à 13:00 en semaine, les jours à moins de 2 posts.
- **102** (`y4SBw0UfA7Edcdhr`) : relevé à 48 h chaque jour à 14:00, bilan mensuel le 1er à 08:00.
- **100** (`G2TbqrEhDMaOaj2O`) : une fiche de mission (.docx, .md, .txt) devient une annonce déposée en `idee`
  dans Cadence, jamais programmée : `python outils/annonce-mission.py fiche.docx --nom "Client X"` depuis
  `~/Claude/Projects/CLAUDEAGENCY` (doc : `docs/annuaire/qualification-leads-et-annonces.md`). Julien relit, puis
  programme.

Le code des workflows 100 et 101 pose le tarif fixe, le bloc final et le premier commentaire de l'étape 3. Ne pas
modifier un workflow sans la décision de Julien.

Question sur la routine, panne, filtre ou prompt à changer : lire
[references/routine-upwork.md](references/routine-upwork.md) (filtres, anti-doublon, sources, écart connu du 109),
puis l'état réel par le MCP n8n (`n8n:get_workflow_details`), qui fait foi.

## 1. Lire la source

- **Document .docx** : extraire le texte par script, pas à la main :
  `node scripts/extraire-docx.mjs <document.docx> [sortie.txt]`. Si un document précédent existe :
  `node scripts/comparer-docx.mjs <ancien.docx> <nouveau.docx>` et lister ce qui change.
- **Annonce transmise** (Upwork, mail, demande de client) : la relire à la source (connecteur, page) et
  l'archiver dans `source.md` du lot, avec sa date de lecture.
- Aucune offre inventée.

## 2. Comparer avec l'annonce d'origine

Retrouver l'annonce d'origine si elle existe (Free-Work, LeHibou, Upwork…) et comparer durée, lieu,
démarrage, environnement (le tarif suit la décision 7). Tout écart va dans `sources-origine.md` et devient une
question à Julien ; on ne corrige pas sa source de soi-même.

## 3. Rédiger : structure imposée

Sept blocs, dans cet ordre, une ligne vide entre chaque. Rien d'autre.
Le dernier bloc (appel à candidater) compte deux paragraphes. Entre `<…>`, ce qui varie ; le reste est fixe.

```text
💼 Mission freelance IA : <intitulé>, <durée>, <lieu>. **800 € HT par jour.**

<Une phrase : « Un <type de client> veut <objectif concret>, <contrainte ou exigence>. »>

🎯 **Ce que vous allez construire**

<Une ou deux phrases : le livrable, et ce qui le borne.>

Concrètement :
• <verbe à l'infinitif + objet, sans point final>
• … (5 puces)

🧭 **Qui je cherche**

<Années d'expérience et domaines. Puis le profil attendu. Puis un atout « apprécié ». 2 ou 3 phrases.>

⚙️ Environnement : <outils, séparés par des virgules>.

📍 Conditions : mission freelance portée par AI Skills Agency. <durée>, <rythme>, <lieu détaillé>. Démarrage <…>. Rémunération : 800 € HT par jour.

👉 **Vous avez fait un projet proche ?** Racontez-le en commentaire : le contexte, ce que vous avez construit, ce que vous referiez autrement.

Pour être retenu, créez votre fiche (lien en premier commentaire). Mes critères de sélection : le nombre de vos expériences sur des projets similaires, vos certifications officielles et votre tarif journalier.
```

- **Intitulé** (décision 8) : « développeur d'agents IA, prise de rendez-vous pour instituts de beauté », pas
  « agent IA rendez-vous pour instituts de beauté ». Aucun niveau (senior, junior) que la source ne donne pas.
  Mission sans IA : « 💼 Mission freelance : » (annonce du plombier, 17/11/2026) ; le script rend un avis.
- **Bloc final mot pour mot** (Julien, 16/12/2026 : inviter à commenter), recopié du modèle ci-dessus.
  La question porte sur l'expérience du lecteur, jamais « commentez OUI » ni « Intéressé ». Aucune promesse de
  réponse aux commentaires.
- **Aucun lien dans le texte.** Premier commentaire, mot pour mot :
  « Pour candidater et être référencé sur nos missions, créez votre fiche prestataire sur AI Skills Agency (import LinkedIn en 2 minutes) : https://aiskills-agency.fr/prestataires/inscription/?utm_source=linkedin&utm_medium=comment&utm_campaign=missions-agency »
  Vérifier avant chaque lot que cette page répond 200.
- **Gras : 4 passages exactement** : le tarif, les deux titres de bloc, « Vous avez fait un projet proche ? ».
- **Emojis : les 6 de la structure** (💼 🎯 🧭 ⚙️ 📍 👉), en tête de ligne, aucun autre.
- **Longueur : 1 600 à 2 100 caractères** (modèles viraux : 1 535 et 1 649, plus 250 environ pour le bloc final).
  Source courte : rester dessous plutôt que remplir.
- **Écriture en « je »** seulement dans « Qui je cherche » et le bloc final ; le reste décrit la mission.
- **Interdits dans une annonce** (absents des posts viraux) : phrase « pourquoi cette mission vaut le coup »,
  « Vous pensez à quelqu'un… Envoyez-lui ce post », ligne de test Claude Code, ligne `Source :`,
  hashtags, toute autre question que celle du bloc final, lien dans le texte, image.
- **Aucun critère interdit par la loi**, même s'il est dans la source : lieu de résidence, âge, sexe,
  nationalité, langue maternelle (loi 2008-496, qui protège aussi les indépendants). Pas de statut imposé non plus
  (« auto-entrepreneur », « EURL » : France Travail le proscrit). Écrire la contrainte de travail :
  « 3 jours par semaine à Paris », pas « vous vivez en Île-de-France ».
- **Les FAITS sont recopiés mot pour mot** de la source : durée, lieu, rythme, démarrage, environnement.
  Avec un .docx : `node scripts/controler-faits.mjs <document.docx> NN.final.txt --fait "6 mois" …`
  (0 écart attendu ; ne pas lui passer le premier commentaire, son lien n'est pas dans le .docx). Sans .docx :
  tableau fait par fait dans le README du lot, avec la phrase de la source en regard. Un fait absent de la source
  n'est pas écrit.
- Charger `linkedin-mise-en-forme` pour le reste de la forme (phrases, accents dans le gras, anglicismes).
- Un seul fichier par annonce : `NN.final.txt`, gras écrit `**…**` (le workflow 38 le convertit). Pour coller à la
  main dans LinkedIn : `verif-post.mjs gras "…"` sur chaque passage.
- Passe `humanizer` si la skill existe sur le poste, sans toucher à la structure ni à la phrase finale.
- Contrôles, en un seul appel, sur le texte définitif :

  ```bash
  S="<dossier skills du plugin>"; F="<lot>/01.final.txt"
  node "$S/annonce-mission-linkedin/scripts/controler-annonce.mjs" "$F"
  node "$S/linkedin-mise-en-forme/scripts/verif-post.mjs" verif "$F" --sans-precedent
  ```

  Le premier doit rendre 0 écart. Échecs connus et assumés du second : « aucun chiffre sans source » (tarif,
  durée) et « aucune phrase > 20 mots » pour la liste « Concrètement : » et la phrase des critères de sélection.
  Tout autre échec se corrige. La variété porte sur l'intitulé et la phrase 2, pas sur la structure.

## 4. Pas d'image : décision du 28/11/2026

Les annonces partent en **texte seul** : l'objectif est la portée, et nos annonces sans image ont fait plus
de vues. Une demande de fiche image se refuse en renvoyant à la mesure :
[references/mesure-image.md](references/mesure-image.md). Si Julien la maintient : skill `linkedin-image`.

## 5. Planning

- 13:00 Paris, **en semaine**, **un jour libre entre deux annonces écrites à la main** (les routines, elles, en
  publient une par jour), sauf décision contraire de Julien.
- Une annonce compte dans les **2 posts par jour du compte** (règle 1 du 14/10) ; son sujet s'inscrit dans
  `linkedin/sujets.csv` :
  `../sortants/annonces-missions/<lot>/NN.final.txt;annonce : <mission>;type=annonce-mission`.
- Avant de fixer une date, lancer `controle-avant-publication.mjs` (skill `linkedin-mise-en-forme`) avec
  `--brouillon`, `--date`, `--heure`, `--sujet` et `--n8n api` : il lit la file en direct et refuse un jour à
  3 posts ou un sujet répété. Les annonces des routines (12:00 et 13:00) comptent dans les 2 posts du jour.
- Si le 13:00 est pris, l'annonce passe à 17:30 le même jour seulement si ce jour reste à 2 posts au plus ;
  sinon au prochain jour ouvré libre. **Jamais au week-end.**
- **Ne jamais déplacer un post de Julien** : tout post de la file absent de nos fichiers est à lui.

## 6. Programmer

Par le **workflow n8n 38** : une ligne `a_publier` par annonce dans `publications_linkedin`
(`compte: agency`, `format: texte`, `etiquettes: mission`, `source: annonce-mission-linkedin`) ;
référence : `../../references/publication-linkedin-n8n.md`.

- `texte` = le `.final.txt` tel quel, sans lien : le nœud `Preparer` passe en `erreur` toute ligne dont le
  texte contient un lien ;
- `premier_commentaire` = la phrase de l'étape 3, lien compris ;
- lire d'abord la pause (« Automatismes n8n ») : si `publication` est arrêtée, le dire à Julien, ne pas la lever ;
- programmer d'abord **une seule** annonce, relire sa ligne (`statut`, `publier_le`), puis les autres ;
- après le créneau, relire le post en ligne (`post_url`) : texte identique au fichier, premier commentaire
  présent, lien cliquable.

Si le workflow 38 est en panne : ne rien publier par un autre moyen, le dire à Julien, qui décide.

## 7. Relire la file

Relire **toutes** les publications programmées du compte `agency` (LinkedIn et table `publications_linkedin`) :
chaque annonce à son créneau, jamais 3 posts le même jour, aucun post de Julien déplacé. Noter le nombre.

## 8. Mail du planning à Julien

Seulement si un collaborateur utilise la skill ; à Julien, le planning se donne dans le chat. Fichier
`linkedin/mails/AAAA-MM-JJ-planning-annonces.md` puis brouillon Gmail dans la boîte de l'utilisateur (adresse à
lui demander), via Claude in Chrome, jamais envoyé par outil. Une ligne par annonce
(date, heure, intitulé, TJM), les annonces non programmées et pourquoi, le lien GitHub du lot vérifié.
Aucun texte à trou ; Julien vouvoyé.

## 9. Relevé à 48 h

Ajouter dans `NOTES.md` le tableau « Relevé à 48 h des annonces » : une ligne par annonce avec
« Publication prévue » et « Relevé à faire le » (publication + 48 h, heure de Paris), colonnes
« Impressions », « Réactions », « Commentaires », « Taux d'engagement », « Abonnés (canal) », « Lien LinkedIn ».
Relevé à la main sous le post avec Claude in Chrome (le workflow 39 ne relève que les posts du 38, sans
impressions). **Identification** : intitulé exact de la ligne 1 ET date de publication prévue ; si l'ambiguïté
reste, « ALERTE : identification ambiguë » avec les candidats, rien d'écrit dans la ligne. Un post absent de
nos fichiers n'est jamais relevé : c'est un post de Julien. **Indicateurs fixés par Julien, et eux seuls** :
impressions, réactions, commentaires, taux d'engagement, abonnés du compte au moment du relevé.

## Fin

NOTES.md à jour (fait, reste, décisions), commit et push des fichiers nommés un par un,
puis « Livrable » et « Statut ».
