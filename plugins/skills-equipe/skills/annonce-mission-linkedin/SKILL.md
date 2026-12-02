---
name: annonce-mission-linkedin
disable-model-invocation: true
description: >
  Rédige et publie les annonces de mission freelance IA de Julien sur son profil LinkedIn Claude Partners
  (julien-partners), dans la structure de ses deux annonces virales : texte seul, sans image, lien de la fiche
  dans le corps. Lecture de la source (.docx ou annonce transmise), rédaction, contrôle, planning,
  programmation, relevé à 48 h. Pour « nouveau lot d'annonces de mission », « fais l'annonce LinkedIn de
  cette mission ». Pas pour un post ordinaire (linkedin-mise-en-forme) ni un carrousel.
  Activation manuelle : sur demande explicite uniquement.
---

# Annonces de mission LinkedIn (Claude Partners)

Sommaire : Décisions du 28/11 · 1 Lire la source · 2 Comparer · 3 Rédiger (structure imposée) ·
4 Pas d'image · 5 Planning · 6 Programmer · 7 Relire la file · 8 Mail · 9 Relevé à 48 h · Fin.
Modèles : [references/posts-viraux.md](references/posts-viraux.md). Historique :
[references/historique.md](references/historique.md). Cas de test : [references/evals.md](references/evals.md).

Dépôt de travail : `livrables-Claude-Agency`. Dossier d'un lot : `sortants/annonces-missions/<AAAA-MM-JJ-slug>/`.
Lire d'abord le `CLAUDE.md` du dépôt (pièges connus).

## Décisions de Julien du 28/11/2026 (elles priment sur toute règle plus ancienne)

1. **Compte : `julien-partners`** (profil `julien-rayes-claude-partners`, `compte: partners`). Décision de
   Julien du 29/11/2026, qui remplace `julien-agency` (choisi le 28/11 quand ce profil était passé à Mes Droits
   Chômage). Les deux annonces virales y avaient été publiées.
2. **Structure imposée** : celle des deux annonces virales de Julien (étape 3), sans rien y ajouter.
3. **Aucune image** (étape 4).
4. **Le lien de la fiche est dans le corps**, dans la phrase finale exacte. Exception voulue à la règle 5 du
   14/10 (`linkedin-mise-en-forme`) pour les seules annonces de mission.
5. **Mandat présumé** : toute annonce que Julien soumet (document, annonce Upwork, demande de client) est une
   mission dont il a le mandat du client. La ligne Conditions dit donc « mission freelance portée par Claude
   Agency ». Ne pas redemander de confirmation écrite.
6. **Deux-points après « IA »** dans la ligne 1, jamais de tiret long (les originaux en avaient un ; choix
   de Julien).
7. **Dollars Upwork en euros, 1 pour 1** (Julien, 02/12/2026) : 800 $ par jour s'écrit 800 € par jour,
   15 à 35 $/h s'écrit « entre 15 et 35 € de l'heure ». Aucun taux de change ; ce n'est pas un écart de fait.

Trois accords distincts de l'utilisateur, dans la conversation en cours : textes, planning, programmation.
Rien n'est programmé avant le troisième. Aucun mail n'est envoyé par outil.

## Routine hebdomadaire Upwork : workflows n8n 101 et 102 (décision de Julien du 02/12/2026)

Les annonces Upwork ne passent plus par cette skill à la main : n8n les choisit, les rédige et les programme.
Pour les seules annonces de la routine, Julien a levé trois règles : **publication directe** (aucun des trois
accords), **samedi autorisé**, mandat présumé pour toute annonce choisie par la routine.

- **101** (`rzUSOjiqKr6C0YiD`, lundi 07:00) : 18 recherches Upwork par GetAnyAPI (France ; Belgique, Suisse,
  Luxembourg, Canada en repli), environ 0,13 $. Filtres : publiée depuis 10 jours au plus, paiement vérifié,
  100 propositions au plus, budget fixe d'au moins 300 $, aucun mot d'arnaque (clés, identifiants…).
  **Télétravail seulement** (Julien, 02/12/2026) : GetAnyAPI ne donne pas le mode de travail ; une annonce
  qui parle de sur site, hybride, présentiel ou déménagement est écartée par mots-clés, puis Claude classe
  chaque mission retenue et seules les missions « a_distance » passent. Déduction, pas un champ Upwork.
  **Anti-doublon** : table n8n `upwork_annonces` (`KuotLs0C77XXsRBx`), par identifiant Upwork et par titre
  normalisé (une annonce republiée est reconnue). Claude Sonnet choisit 3 missions au plus (note de 6/10
  minimum : mieux vaut 1 bonne que 3 moyennes). Le modèle de `ia_modeles.publier` (Cadence) rédige dans la
  structure de l'étape 3 ; la rémunération vient du code, pas du modèle, en euros au même chiffre que les dollars d'Upwork. Contrôle de forme : une alerte fait
  passer la ligne en `idee` dans Cadence au lieu de `a_publier`. Créneaux : prochains mardi, jeudi et samedi à
  13:00, puis 17:30 ou 08:30 si pris ; un jour déjà à 2 posts partners décale au lendemain (jamais un
  dimanche). Fiche dans la base Notion « Annonces Upwork — intermédiation IA » : tarif, durée, niveau, mode de
  travail, compétences (tags Upwork), à propos du client (pays, note, avis, dépenses, paiement, propositions),
  date de publication LinkedIn. **Aucune coordonnée client** : Upwork les masque et interdit le contact hors
  plateforme avant contrat ; seule la messagerie Upwork (proposition ou invitation) permet de le joindre. E-mail récapitulatif à Julien.
- **102** (`y4SBw0UfA7Edcdhr`) : chaque jour à 10:00, relevé à 48 h (ScrapeCreators : réactions,
  commentaires, abonnés ; **pas d'impressions**) dans `upwork_annonces` et la fiche Notion ; le 1er du mois à
  08:00, bilan du mois précédent par e-mail (médianes par pays, jour, type de rémunération, analyse Claude).
- Sources : `build.py`, `build102.py` et leurs scripts dans `livrables-Claude-Agency/outils/n8n-101-upwork/`.
  Modifier un prompt : le modifier là, régénérer, puis `PUT /api/v1/workflows/<id>`.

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

👉 **Vous vous reconnaissez ?** Créez votre fiche sur https://lnkd.in/dekT3NU3 et je reviens vers vous si votre profil correspond parfaitement à ce que nous cherchons.
Mes critères de sélection : le nombre de vos expériences sur des projets similaires, vos certifications officielles et votre tarif journalier.
```

- **Ligne 1** : `💼 Mission freelance IA : intitulé, durée, lieu.` puis le TJM, seul passage en gras de la
  ligne, fabriqué par `verif-post.mjs gras "800 € HT/jour."` (le « € » reste maigre).
- **Bloc final mot pour mot** (Julien, 28/11/2026), lien compris, mis en avant par 👉 et le gras de
  « Vous vous reconnaissez ? » (seule partie sans accent : le gras Unicode n'a pas de lettres accentuées) :
  « 👉 Vous vous reconnaissez ? Créez votre fiche sur https://lnkd.in/dekT3NU3 et je reviens vers vous si votre profil correspond parfaitement à ce que nous cherchons. »
  puis, à la ligne : « Mes critères de sélection : le nombre de vos expériences sur des projets similaires, vos certifications officielles et votre tarif journalier. »
  Le lien mène à `https://claudepartners.fr/prestataires/inscription/` (200 le 28/11/2026) : le vérifier
  avant chaque lot.
- **Gras : 4 passages exactement** : le TJM, les deux titres de bloc, « Vous vous reconnaissez ? ».
- **Emojis : les 6 de la structure** (💼 🎯 🧭 ⚙️ 📍 👉), en tête de ligne, aucun autre.
- **Longueur : 1 600 à 2 000 caractères** (modèles viraux : 1 535 et 1 649, plus 200 environ pour le bloc final).
- **Écriture en « je »** seulement dans « Qui je cherche » et le bloc final ; le reste décrit la mission.
- **Interdits dans une annonce** (absents des posts viraux) : phrase « pourquoi cette mission vaut le coup »,
  « Vous pensez à quelqu'un… Envoyez-lui ce post », ligne de test Claude Code, ligne `Source :`,
  hashtags, question finale, premier commentaire, image.
- **Les FAITS sont recopiés mot pour mot** de la source : TJM, durée, lieu, rythme, démarrage, environnement.
  Avec un .docx : `node scripts/controler-faits.mjs <document.docx> NN.final.txt --fait "6 mois" …`
  (0 écart attendu). Sans .docx : tableau fait par
  fait dans le README du lot, avec la phrase de la source en regard. Un fait absent de la source n'est pas
  écrit : TJM inconnu → le demander à Julien avant de rédiger.
- Charger `linkedin-mise-en-forme` pour le reste de la forme (phrases, accents dans le gras, anglicismes).
- Fichiers par annonce : `NN.md` (relecture, gras en `**…**`) et `NN.final.txt` (gras Unicode, à coller).
- `verif-post.mjs verif` sur chaque annonce. Échecs connus et assumés : « aucun chiffre sans source » (TJM,
  durée), « règle 5 lien » (le lien de la fiche, voulu) et « aucune phrase > 20 mots » quand la phrase
  signalée est la liste « Concrètement : » (puces sans point final, voulues par la structure ; le post viral
  Fabrique échoue aussi sur ce critère, vérifié le 28/11/2026). Tout autre échec se corrige. La variété entre
  annonces porte sur l'intitulé et la phrase 2, pas sur la structure, qui reste identique.
- Passe `humanizer` si la skill existe sur le poste, sans toucher à la structure ni à la phrase finale.

## 4. Pas d'image : décision du 28/11/2026

Les annonces partent en **texte seul**. Mesures (Buffer Insights, octobre 2026, canal Claude Partners,
`NOTES.md` des livrables, tableau « Relevé à 48 h des annonces ») :

| Groupe | Annonces | Impressions | Médiane | Taux d'engagement médian |
|---|---|---|---|---|
| Annonces de Julien, texte seul (identifiées par leur créneau, texte non vérifié) | 4 | 117 023, 29 427, 25 125, 10 621 | 27 276 | non relevé |
| Nos annonces sans image | 4 (02, 05, 06, 09) | 2 733, 1 253, 1 860, 8 580 | 2 296 | 0,39 % |
| Nos annonces avec image | 3 (01, 03, 04) | 1 279, 647, 597 | 647 | 0,70 % |

Lecture : l'image donne un meilleur taux sur moins de vues ; l'objectif est la portée, donc pas d'image.
Petits groupes (3 et 4) et biais : nos annonces n'avaient pas la structure de Julien. Les études 2026
consultées (Metricool, Socialinsider) ne comparent pas la portée texte contre image ; elles donnent un meilleur
taux d'engagement aux images, cohérent avec nos chiffres. À remesurer après 10 annonces dans la nouvelle
structure.

## 5. Planning

- 13:00 Paris, **en semaine**, **un jour libre entre deux annonces**, sauf décision contraire de Julien.
- Une annonce compte dans les **2 posts par jour du compte** (règle 1 du 14/10) ; son sujet s'inscrit dans
  `linkedin/sujets.csv` (« annonce : <mission> »).
- Relire la file de publication en direct avant de fixer les dates.
- Si le 13:00 est pris, l'annonce passe à 17:30 le même jour seulement si ce jour reste à 2 posts au plus ;
  sinon au prochain jour ouvré libre. **Jamais au week-end.**
- **Ne jamais déplacer un post de Julien** : tout post de la file absent de nos fichiers est à lui.

## 6. Programmer

Par le **workflow n8n 38** : une ligne `a_publier` par annonce dans `publications_linkedin`
(`compte: partners`, `format: texte`, sans `premier_commentaire`, `source: annonce-mission-linkedin`) ;
référence : `../../references/publication-linkedin-n8n.md`. Depuis le 28/11/2026, le contrôle « lien dans
le texte » du nœud `Preparer` admet **le seul lien `https://lnkd.in/dekT3NU3`** (ponctuation finale
tolérée) ; tout autre lien fait passer la ligne en `erreur`.

- `texte` = le `.final.txt` tel quel, lien compris ;
- programmer d'abord **une seule** annonce, relire sa ligne (`statut`, `publier_le`), puis les autres ;
- après le créneau, relire le post en ligne (`post_url`) : texte identique au fichier, lien cliquable.

Repli si le workflow 38 est en panne : outil natif de programmation de LinkedIn, profil Julien Rayes -
Claude Partners (`julien-rayes-claude-partners`), via Claude in Chrome ; date, heure et décalage du navigateur notés dans le README du lot.

## 7. Relire la file

Relire **toutes** les publications programmées du compte partners (LinkedIn et table `publications_linkedin`) :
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
