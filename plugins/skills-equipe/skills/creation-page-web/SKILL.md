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

## Avant d'écrire

- **Design** : charger la skill `impeccable` si elle est disponible, avant d'écrire la page.
  Sinon, appliquer le crible anti-IA ci-dessous dès la première version.
- **Textes** : les passer par `humanizer` (si disponible) avant la mise en page.

## Dans la page

- **Gras** sur les mots et phrases clés : quelques-uns par section, pas plus.
- **3 images d'illustration au plus**, sur toute la page, en WebP compressé, texte alternatif
  descriptif.
  - Compter chaque visuel affiché, séries et vignettes comprises. Une photo fournie, un logo ou un
    pictogramme SVG ne comptent pas.
  - Les produire avec `generation-images-sites` si disponible, sinon avec l'outil de génération
    d'images présent, et les ranger dans le dossier de la page. Un rendu 3D ou canvas fait maison
    ne remplace pas le générateur (essai du 22/12/2026 : 11 visuels, environ 30 minutes).
  - Aucun générateur utilisable : livrer sans image et le dire.
- **Un seul appel à l'action**, visible sans faire défiler.
- **Bases SEO** : title, meta description, un seul H1, `alt` sur chaque image.

## Crible anti-IA (sans impeccable)

- Pas de dégradé violet-bleu générique, pas de grille de cartes à icônes emoji, pas de tout
  centré par défaut.
- Une palette assumée, tirée de la marque ; une vraie hiérarchie typographique (deux familles au
  plus, tailles contrastées).
- Une mise en page qui a un parti pris : asymétrie, rythme des sections, espace blanc voulu.
- Moins de composants, mieux finis : chaque bloc doit gagner sa place.

## Avant de livrer

- **Relecture du design, obligatoire** : lancer `impeccable` `critique` sur la page rendue et
  corriger ce qu'elle relève, puis `bolder` si la page reste trop sage. Sans impeccable, relire
  contre le crible ci-dessus. Faite quand le message de livraison cite les constats de la critique
  et ce qui a été corrigé ; vérifier soi-même ses captures ne la remplace pas.
- **Contrôle mobile** : rendu à 375 px vérifié par capture avant de livrer, sans défilement
  horizontal.
  - Piège : Chrome headless ne descend pas sous 500 px de large (`--window-size=375` rend à
    500 px, la capture paraît cassée alors que la page est saine). Afficher la page dans un
    `iframe` de 375 px de large et capturer ce cadre.
  - Dans ce cadre, une image en chargement différé peut rester vide : ce n'est pas un défaut de
    la page.
