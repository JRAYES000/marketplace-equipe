---
name: creation-page-web
disable-model-invocation: true
description: >
  Consignes par défaut d'une page web à créer ou refaire (landing, page de site, page HTML,
  artifact, maquette) : design non générique (impeccable si disponible), textes humanisés, gras
  sur l'essentiel, 3 images WebP générées au plus, un seul appel à l'action, bases SEO, contrôle
  à 375 px. Pour « /creation-page-web », « applique les consignes page web ». Pas pour un
  article de blog seul, un e-mail ni un post. Activation manuelle : sur demande explicite
  uniquement, même face à une demande de page web.
---

# Création de page web : consignes par défaut

Valables pour toute nouvelle page web, sauf consigne contraire du demandeur. Elles s'ajoutent aux
skills métier, elles ne les remplacent pas.

**Page interne**, vue seulement par le demandeur ou son équipe (rapport, tableau de bord, back-office ; pas un
espace client ou élève) : images, appel à l'action, SEO et PRODUCT.md sont sans objet ; avec impeccable, lire `craft-floor.md` et
`operate.md` au lieu de `new-work.md`. Le reste s'applique.

## Avant d'écrire

- **Design** : charger la skill `impeccable` si elle est disponible, avant d'écrire la page.
  Ses commandes ne sont pas dans le PATH : lanceur `impeccable` du sous-dossier « scripts » d'impeccable.
  - Page neuve ou refaite : suivre son `reference/new-work.md` jusqu'à la relecture finale, pas
    seulement `craft-floor.md` ; cette relecture (`impeccable-finish-reviewer`) est remplacée par la
    critique de « Avant de livrer ». Garder la marque du site. Choisir soi-même la structure et la dire en
    une ligne : pas de page de décision, pas de question dont la réponse est dans le dépôt.
  - Retouche d'une page en place : `layout.md`, `polish.md` ou `typeset.md`, sans tout refaire. Quelques
    mots ou un gras à poser : aucun de ces fichiers, faire la retouche et vérifier la page en ligne.
  - Dépôt sans PRODUCT.md : l'écrire d'abord (`init.md`) d'après le code et le site en ligne ; signaler
    en fin de travail les points supposés.

  Sans impeccable, appliquer le crible anti-IA ci-dessous dès la première version.
- **Textes** : les passer par `humanizer` (si disponible) avant la mise en page.

## Dans la page

- **Gras** sur les mots et phrases clés : quelques-uns par section, pas plus.
- **Lisible d'un coup d'œil** : ni pavé (3 lignes par paragraphe sur ordinateur), ni colonne ou
  hauteur vide. L'information cherchée (prix, date, adresse, téléphone) se voit sans lire le texte.
- **Pages sœurs** : une correction demandée sur un bloc sans limite précise vaut pour les pages du
  même projet qui ont le même bloc ; les corriger dans la même passe et les lister. Demande limitée
  (« uniquement », « le reste non », passage ou page cités) : ne toucher à rien d'autre, et citer en une
  ligne les autres pages qui ont le même bloc.
- **3 images d'illustration au plus**, sur toute la page, en WebP compressé, texte alternatif
  descriptif.
  - Compter chaque visuel affiché, séries et vignettes comprises. Une photo fournie, un logo ou un
    pictogramme SVG ne comptent pas.
  - Les produire avec `generation-images-sites` si disponible, sinon avec l'outil de génération
    d'images présent ; les ranger là où cette skill le dit, à défaut dans le dossier de la page. Un rendu 3D ou canvas fait maison
    ne remplace pas le générateur.
  - Aucun générateur utilisable : livrer sans image et le dire.
  - Chacune montre le sujet de sa section et la personne visée (âge, métier, situation). Pas de légende
    « image virtuelle » sous une illustration décorative ; jamais une personne générée présentée comme un
    vrai client, un vrai avis ou un vrai membre de l'équipe.
- **Un seul appel à l'action**, visible sans faire défiler.
- **Page qui vend** (offre, abonnement, inscription, rendez-vous) : ce que la personne obtient passe
  avant les fonctions ; mots simples, phrases courtes ; pas de section ajoutée qui ne réponde à
  aucune question de l'acheteur (déjà en ligne : proposer son retrait, ne pas l'ôter seul) ; formulaire réduit aux champs indispensables ; aucune mise en garde
  ajoutée de soi-même dans le corps. Ne jamais retirer une mention légale en place (bandeau, pied de page) ; si
  une mention paraît obligatoire, le signaler en fin de travail.
- **Bases SEO** : title, meta description, un seul H1, `alt` sur chaque image.

## Crible anti-IA (sans impeccable)

- Sauf si la marque les porte : pas de dégradé violet-bleu, de fond crème avec titres à empattements et
  accent terracotta, de noir avec un seul accent néon, de mot en italique dans les titres, de sections
  numérotées 01/02/03, d'étiquettes en chasse fixe, de boutons pilule, de grille de cartes égales à
  icônes, ni de tout centré.
- Une palette assumée, tirée de la marque ; une vraie hiérarchie typographique (deux familles au
  plus, tailles contrastées). Texte courant à 4,5:1 de contraste au moins.
- Une mise en page qui a un parti pris : asymétrie, rythme des sections, espace blanc voulu.
- Moins de composants, mieux finis : chaque bloc doit gagner sa place.

## Avant de livrer

- **Relecture du design, obligatoire pour toute page neuve ou refaite**, avant publication : lancer
  `impeccable` `critique` sur la page rendue, une seule fois. Donner au relecteur du design les
  captures déjà prises (`.impeccable/review/`) : il n'ouvre le navigateur que pour ce qu'elles ne montrent
  pas. Corriger directement ses constats P0 à P2 sans poser ses
  questions de fin ; seul un choix commercial (offre, prix, promesse) se demande, en une question à la
  fin. Puis `bolder` si la page reste trop sage. Sans impeccable, relire contre le crible ci-dessus.
  Faite quand le message de livraison cite les constats de la critique et ce qui a été corrigé ;
  vérifier soi-même ses captures ne la remplace pas.
- **Contrôle sur téléphone**, page rendue :
  - Captures : `impeccable shot <page> --viewport 320x640,375x812,414x896 --full`. Un PNG plus large
    que l'écran demandé = défilement horizontal à corriger.
  - Essai réel à 375 px, une image ne suffit pas : bouton fixe visible pendant le défilement, menu
    ouvert, zones à toucher de 44 px au moins, formulaire rempli. L'envoyer une fois si le projet a un mode
    de test ; sinon s'arrêter avant l'envoi et le dire.
  - Page de vente ou visée par une publicité : Lighthouse mobile ; performance sous 90, alléger d'abord
    les scripts tiers (avis, suivi, vidéo) et les images. Page visée par une publicité : voir partir
    l'événement de conversion, ou écrire « non vérifié ».
  - Piège sans impeccable : Chrome headless ne descend pas sous 500 px de large (`--window-size=375` rend à
    500 px, la capture paraît cassée alors que la page est saine). Capturer la page dans un `iframe` de
    375 px de large ; une image en chargement différé peut y rester vide, ce n'est pas un défaut.
