---
name: annonce-mission-linkedin
disable-model-invocation: true
description: >
  Rédige et programme les annonces de mission freelance IA de Julien sur LinkedIn (compte Claude Agency, réseau
  Claude Partners) dans la structure de ses deux annonces virales : texte seul, sans image, lien de la fiche en
  premier commentaire. Lecture de la source (.docx ou annonce transmise), rédaction, contrôle, planning,
  programmation, relevé à 48 h. Dit aussi l'état de la routine Upwork n8n (workflows 100 à 102). Pour « nouveau
  lot d'annonces de mission », « fais l'annonce LinkedIn de cette mission », « fais une offre de mission sur
  LinkedIn ». Pas pour un post ordinaire (linkedin-mise-en-forme) ni un carrousel.
  Activation manuelle : sur demande explicite uniquement.
---

# Annonces de mission LinkedIn (réseau Claude Partners, compte Claude Agency)

Sommaire : Décisions de Julien · Automatismes n8n (100, 101, 102) · 1 Lire la source · 2 Comparer ·
3 Rédiger (structure imposée) · 4 Pas d'image · 5 Planning · 6 Programmer · 7 Relire la file · 8 Mail ·
9 Relevé à 48 h · Fin.
Modèles : [references/posts-viraux.md](references/posts-viraux.md). Routine Upwork :
[references/routine-upwork.md](references/routine-upwork.md). Mesure texte ou image :
[references/mesure-image.md](references/mesure-image.md). Historique :
[references/historique.md](references/historique.md). Cas de test : [references/evals.md](references/evals.md).

Dépôt de travail : `livrables-Claude-Agency`. Dossier d'un lot : `sortants/annonces-missions/<AAAA-MM-JJ-slug>/`.
Lire d'abord le `CLAUDE.md` du dépôt (pièges connus).

## Décisions de Julien (elles priment sur toute règle plus ancienne)

1. **Compte : `agency`** (profil `julien-rayes`), seul compte LinkedIn depuis le 04/12/2026 : le profil Claude
   Partners est restreint définitivement par LinkedIn et le workflow 38 refuse `compte: partners`. Jamais de
   second compte, aucun outil d'automatisation tiers sur ce profil.
2. **Structure imposée** : celle des deux annonces virales de Julien (étape 3), sans rien y ajouter.
3. **Aucune image** (étape 4).
4. **Le lien de la fiche va en premier commentaire** (Julien, 06/12/2026), le texte dit « (lien en premier
   commentaire) ». Le lien court `https://lnkd.in/dekT3NU3` est mort (il renvoie à l'accueil de LinkedIn) : ne
   plus l'écrire nulle part.
5. **Mandat présumé** : toute annonce que Julien soumet (document, annonce Upwork, demande de client) est une
   mission dont il a le mandat du client. La ligne Conditions dit donc « mission freelance portée par Claude
   Agency ». Ne pas redemander de confirmation écrite.
6. **Deux-points après « IA »** dans la ligne 1, jamais de tiret long (les originaux en avaient un ; choix
   de Julien).
7. **Dollars Upwork en euros, 1 pour 1** (Julien, 02/12/2026) : 800 $ par jour s'écrit 800 € par jour,
   15 à 35 $/h s'écrit « entre 15 et 35 € de l'heure ». Aucun taux de change ; ce n'est pas un écart de fait.
8. **Métier recherché en tête de l'intitulé** (Julien, 12/12/2026) : l'objectif du compte est de recruter des
   freelances. L'intitulé de la ligne 1 commence par le métier, dans les mots qu'un freelance tape
   (« développeur full-stack », « développeur d'agents IA », « ingénieur machine learning »), puis la
   spécialité. Jamais le livrable, l'outil ou le secteur seuls en tête. Une mission déjà parue sur ce compte
   ne se republie pas. Mesure et limites : [references/historique.md](references/historique.md), 12/12/2026.

Trois accords distincts de l'utilisateur, dans la conversation en cours : textes, planning, programmation.
Rien n'est programmé avant le troisième. Aucun mail n'est envoyé par outil.

## Automatismes n8n : à connaître avant de rédiger à la main

Les annonces Upwork ne passent plus par cette skill à la main (Julien, 02/12/2026) : n8n les choisit, les
rédige et les programme. Pour les seules annonces de la routine, Julien a levé trois règles : **publication
directe** (aucun des trois accords), **samedi autorisé**, mandat présumé pour toute annonce choisie.

- **101** (`rzUSOjiqKr6C0YiD`, lundi 07:00) : recherche Upwork, 3 missions au plus, rédaction dans la structure
  de l'étape 3, puis une annonce par jour à 12:00 Paris sur `agency`, à la suite de la dernière mission en
  file, dimanche compris.
- **102** (`y4SBw0UfA7Edcdhr`) : relevé à 48 h chaque jour à 10:00, bilan mensuel le 1er à 08:00.
- **100** (`G2TbqrEhDMaOaj2O`) : une fiche de mission (.docx, .md, .txt) devient une annonce déposée en `idee`
  dans Cadence, jamais programmée : `python outils/annonce-mission.py fiche.docx --nom "Client X"` depuis
  `~/Claude/Projects/CLAUDEPARTNERS-FR` (doc : `docs/qualification-leads-et-annonces.md`). Julien relit, puis
  programme.

Depuis le 12/12/2026, les workflows 100 et 101 posent le bloc final « (lien en premier commentaire) » et le
lien d'inscription dans `premier_commentaire` ; un lien dans le texte y devient une alerte. Depuis le 16/12/2026,
ce bloc s'ouvre sur la question « Vous avez fait un projet proche ? » (script
`outils/n8n/annonces-bloc-final-commentaire.py` du dépôt claudepartners.fr). Ne pas modifier
un workflow sans la décision de Julien.

Question sur la routine, panne, filtre ou prompt à changer : lire
[references/routine-upwork.md](references/routine-upwork.md) (filtres, anti-doublon, fiches Notion, sources),
puis l'état réel par le MCP n8n (`n8n:get_workflow_details`), qui fait foi.

## 1. Lire la source

- **Document .docx** : extraire le texte par script, pas à la main :
  `node scripts/extraire-docx.mjs <document.docx> [sortie.txt]`. Si un document précédent existe :
  `node scripts/comparer-docx.mjs <ancien.docx> <nouveau.docx>` et lister ce qui change.
- **Annonce transmise** (Upwork, mail, demande de client) : la relire à la source (connecteur, page) et
  l'archiver dans `source.md` du lot, avec sa date de lecture.
- Aucune offre inventée.

## 2. Comparer avec l'annonce d'origine

Retrouver l'annonce d'origine si elle existe (Free-Work, LeHibou, Upwork…) et comparer TJM, durée, lieu,
démarrage, environnement. Tout écart va dans `sources-origine.md` et devient une question à Julien ; on ne
corrige pas sa source de soi-même.

## 3. Rédiger : structure imposée

Sept blocs, dans cet ordre, une ligne vide entre chaque. Rien d'autre.
Le dernier bloc (appel à candidater) compte deux lignes, sans ligne vide entre elles.

```text
💼 Mission freelance IA : <intitulé>, <durée>, <lieu>. **<TJM> € HT/jour.**

<Une phrase : « Un <type de client> veut <objectif concret>, <contrainte ou exigence>. »>

🎯 **Ce que vous allez construire**

<Une ou deux phrases : le livrable, et ce qui le borne.>

Concrètement :
• <verbe à l'infinitif + objet, sans point final>
• … (5 puces)

🧭 **Qui je cherche**

<Années d'expérience et domaines. Puis le profil attendu. Puis un atout « apprécié ». 2 ou 3 phrases.>

⚙️ Environnement : <outils, séparés par des virgules>.

📍 Conditions : mission freelance portée par Claude Agency. <durée>, <rythme>, <lieu détaillé>. Démarrage <…>. Rémunération : <TJM> € HT par jour.

👉 **Vous avez fait un projet proche ?** Racontez-le en commentaire : le contexte, ce que vous avez construit, ce que vous referiez autrement.

Pour être retenu, créez votre fiche (lien en premier commentaire). Mes critères de sélection : le nombre de vos expériences sur des projets similaires, vos certifications officielles et votre tarif journalier.
```

- **Ligne 1** : `💼 Mission freelance IA : intitulé, durée, lieu.` puis le TJM, seul passage en gras de la
  ligne, fabriqué par `verif-post.mjs gras "800 € HT/jour."` (le « € » reste maigre).
- **Intitulé = métier, puis spécialité** (décision 8) : « développeur d'agents IA, prise de rendez-vous pour
  instituts de beauté », pas « agent IA rendez-vous pour instituts de beauté ». Le métier vient de la source :
  aucun niveau (senior, junior) qu'elle ne donne pas.
- **Bloc final mot pour mot** (Julien, 16/12/2026 : inviter à commenter), mis en avant par 👉 et le gras de
  « Vous avez fait un projet proche ? » (sans accent : le gras Unicode n'a pas de lettres accentuées) :
  « 👉 Vous avez fait un projet proche ? Racontez-le en commentaire : le contexte, ce que vous avez construit, ce que vous referiez autrement. »
  puis, après une ligne vide : « Pour être retenu, créez votre fiche (lien en premier commentaire). Mes critères de sélection : le nombre de vos expériences sur des projets similaires, vos certifications officielles et votre tarif journalier. »
  La question porte sur l'expérience du lecteur, jamais « commentez OUI » ni « Intéressé ». Aucune promesse de
  réponse aux commentaires.
- **Aucun lien dans le texte.** Premier commentaire, mot pour mot :
  « Pour candidater et être référencé sur nos missions, créez votre fiche prestataire sur Claude Partners (import LinkedIn en 2 minutes) : https://claudepartners.fr/prestataires/inscription/?utm_source=linkedin&utm_medium=comment&utm_campaign=missions-agency »
  Vérifier avant chaque lot que cette page répond 200.
- **Gras : 4 passages exactement** : le TJM, les deux titres de bloc, « Vous avez fait un projet proche ? ».
- **Emojis : les 6 de la structure** (💼 🎯 🧭 ⚙️ 📍 👉), en tête de ligne, aucun autre.
- **Longueur : 1 600 à 2 100 caractères** (modèles viraux : 1 535 et 1 649, plus 250 environ pour le bloc final).
- **Écriture en « je »** seulement dans « Qui je cherche » et le bloc final ; le reste décrit la mission.
- **Interdits dans une annonce** (absents des posts viraux) : phrase « pourquoi cette mission vaut le coup »,
  « Vous pensez à quelqu'un… Envoyez-lui ce post », ligne de test Claude Code, ligne `Source :`,
  hashtags, toute autre question que celle du bloc final, lien dans le texte, image.
- **Les FAITS sont recopiés mot pour mot** de la source : TJM, durée, lieu, rythme, démarrage, environnement.
  Avec un .docx : `node scripts/controler-faits.mjs <document.docx> NN.final.txt --fait "6 mois" …`
  (0 écart attendu ; ne pas lui passer le premier commentaire, son lien n'est pas dans le .docx). Sans .docx : tableau fait par
  fait dans le README du lot, avec la phrase de la source en regard. Un fait absent de la source n'est pas
  écrit : TJM inconnu → le demander à Julien avant de rédiger.
- Charger `linkedin-mise-en-forme` pour le reste de la forme (phrases, accents dans le gras, anglicismes).
- Fichiers par annonce : `NN.md` (relecture, gras en `**…**`) et `NN.final.txt` (gras Unicode, à coller).
- `verif-post.mjs verif` sur chaque annonce. Échecs connus et assumés : « aucun chiffre sans source » (TJM,
  durée) et « aucune phrase > 20 mots » quand la phrase
  signalée est la liste « Concrètement : » (puces sans point final, voulues par la structure ; le post viral
  Fabrique échoue aussi sur ce critère, vérifié le 28/11/2026). Tout autre échec se corrige. La variété entre
  annonces porte sur l'intitulé et la phrase 2, pas sur la structure, qui reste identique.
- Passe `humanizer` si la skill existe sur le poste, sans toucher à la structure ni à la phrase finale.

## 4. Pas d'image : décision du 28/11/2026

Les annonces partent en **texte seul** : l'objectif est la portée, et nos annonces sans image ont fait plus
de vues que celles avec image (qui ont un meilleur taux d'engagement sur moins de vues). Chiffres, biais et
sources : [references/mesure-image.md](references/mesure-image.md). À remesurer après 10 annonces dans la
structure de l'étape 3. Une demande de fiche image se refuse en renvoyant à cette mesure.

## 5. Planning

- 13:00 Paris, **en semaine**, **un jour libre entre deux annonces**, sauf décision contraire de Julien.
- Une annonce compte dans les **2 posts par jour du compte** (règle 1 du 14/10) ; son sujet s'inscrit dans
  `linkedin/sujets.csv` (« annonce : <mission> »).
- Relire la file de publication en direct avant de fixer les dates. La routine 101 y pose ses annonces à 12:00,
  une par jour : chacune compte dans les 2 posts de son jour.
- Si le 13:00 est pris, l'annonce passe à 17:30 le même jour seulement si ce jour reste à 2 posts au plus ;
  sinon au prochain jour ouvré libre. **Jamais au week-end.**
- **Ne jamais déplacer un post de Julien** : tout post de la file absent de nos fichiers est à lui.

## 6. Programmer

Par le **workflow n8n 38** : une ligne `a_publier` par annonce dans `publications_linkedin`
(`compte: agency`, `format: texte`, `etiquettes: mission`, `source: annonce-mission-linkedin`) ;
référence : `../../references/publication-linkedin-n8n.md`.

- `texte` = le `.final.txt` tel quel, sans lien : le nœud `Preparer` passe en `erreur` toute ligne dont le
  texte contient un lien (il n'admet que l'ancien lien court, mort) ;
- `premier_commentaire` = la phrase de l'étape 3, lien compris ;
- programmer d'abord **une seule** annonce, relire sa ligne (`statut`, `publier_le`), puis les autres ;
- après le créneau, relire le post en ligne (`post_url`) : texte identique au fichier, premier commentaire
  présent, lien cliquable.

Si le workflow 38 est en panne : ne rien publier par un autre moyen, le dire à Julien, qui décide.

## 7. Relire la file

Relire **toutes** les publications programmées du compte `agency` (LinkedIn et table `publications_linkedin`) :
chaque annonce à son créneau, jamais 3 posts le même jour, aucun post de Julien déplacé. Noter le nombre.

## 8. Mail du planning à Julien

Fichier `linkedin/mails/AAAA-MM-JJ-planning-annonces.md` puis brouillon Gmail dans la boîte de l'adresse
Gmail de l'utilisateur (à lui demander), via Claude in Chrome, jamais envoyé par outil. Une ligne par annonce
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
