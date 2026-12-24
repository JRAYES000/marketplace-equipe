# Plan de mesure — <projet>

À ranger dans le dépôt **privé** du projet : `docs/plan-de-mesure.md`. Mis à jour le jour
de chaque changement. Chaque ligne d'état porte sa date de vérification.

## Identifiants

| Outil | Identifiant | Accès |
|---|---|---|
| Google Tag Manager | `GTM-…` ou « aucun, balise Google dans le code » | |
| GA4 (flux web) | `G-…` | |
| Google Ads (compte) | `…-…-…` ; balise `AW-…` | |
| Clarity | | |
| Pixel Meta | | |
| Bandeau de consentement | (« aucun » est un état normal) | |

## Chaîne

Où vit le code qui pousse les événements, où vit le conteneur, comment on publie, comment on
construit un aperçu sans balises.

## Événements

| Événement `dataLayer` | Poussé par (fichier) | Moment | Envoyé à (GA4 / Ads / Meta) | Clé GA4 | Décision servie | Vérifié le |
|---|---|---|---|---|---|---|

## Conversions Google Ads

| Action (nom) | ID | Label | Primaire | Comptage | Source de vérité | Vérifié le |
|---|---|---|---|---|---|---|

## Sources de vérité

Ce qui existe sans pixel (agenda, formulaire, CRM, caisse), et comment le compter sur une
fenêtre donnée.

## Pièges du site

Ce qui a déjà coûté du temps : navigateur qui bloque, cache des scripts, redirection qui vide
le journal réseau, compte de test.

## Journal

| Date | Changement | Version GTM | ID Ads | Par |
|---|---|---|---|---|
