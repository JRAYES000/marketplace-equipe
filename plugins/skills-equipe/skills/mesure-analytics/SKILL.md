---
name: mesure-analytics
disable-model-invocation: true
description: >
  Audite et répare la mesure d'un site (GTM, GA4, conversions Google Ads, Clarity, pixel Meta,
  consentement) : ce qui remonte vraiment, ajout d'un événement de bout en bout, écart entre deux
  chiffres, plan de mesure du projet. Pour « audit de la mesure », « ajoute une conversion »,
  « pourquoi Ads ne compte pas les RDV ». Pas pour optimiser une campagne (audit-google-ads).
  Activation manuelle : sur demande explicite uniquement.
---

# Mesure analytics

Un chiffre de GA4 ou de Google Ads n'est pas une vérité : c'est le résultat d'une chaîne
(code du site → `dataLayer` → GTM → requête réseau → outil → rapport) qui casse en silence à
chaque maillon. Cette skill vérifie la chaîne avant de croire le chiffre.

## Étape 0 : le plan de mesure du projet

Chaque projet tient son plan dans **son propre dépôt privé**, `docs/plan-de-mesure.md` :
identifiants (GTM, GA4, Ads, Clarity, Meta), événements, conversions, sources de vérité,
journal des changements, pièges du site.

- Le lire avant tout. Absent → le créer depuis `references/modele-plan-de-mesure.md`, rempli à
  partir de l'état réel (code du site, `gtm.js` servi), jamais de mémoire.
- Ce dépôt-ci est public : **aucun identifiant de projet n'y entre**, ni dans cette skill.
- Le plan se met à jour dans le même geste que chaque changement de mesure, ligne de journal
  comprise (date, quoi, version GTM, ID de l'action Ads).

## Lire l'état réel, toujours par du texte

| Maillon | Comment le lire |
|---|---|
| Ce que pousse le site | `grep -rn "dataLayer.push\|fbq(\|gtag(" ` dans la source |
| Ce que fait GTM | `curl -s "https://www.googletagmanager.com/gtm.js?id=<GTM-ID>"` puis `scripts/lire-gtm.py` : balises, déclencheurs, labels Ads, sans ouvrir l'interface |
| Ce qui part vraiment | navigateur intégré, `read_network_requests` (voir « Preuve ») |
| Ce que compte Ads | API Google Ads (Composio), `conversion_action` et `segments.conversion_action` |
| Ce que compte GA4 | API Data GA4, rapport par `eventName` sur la même fenêtre |
| Source de vérité | l'agenda, le formulaire, le CRM, la caisse : ce qui existe sans pixel |

Le conteneur servi fait foi, pas l'espace de travail GTM : une modification non publiée
n'existe pas pour le visiteur.

## Les quatre usages

### 1. Auditer

1. Lister chaque `dataLayer.push` du site et chaque déclencheur du `gtm.js` servi. Rapprocher
   les deux listes : un événement poussé sans déclencheur, ou un déclencheur sans événement,
   est un défaut.
2. Pour chaque conversion Ads : label présent dans `gtm.js`, action ENABLED dans Ads,
   primaire ou secondaire, comptage « une » ou « toutes ».
3. Chercher les fonctions appelées sans leur chargeur (`fbq` sans `fbevents.js`, `clarity`
   sans tag) : l'appel est protégé par un `typeof`, il échoue sans bruit.
4. Noms d'événements GA4 : lettres, chiffres, `_`, commence par une lettre. Un nom avec
   espaces, accents ou `|` se signale ; contrôler dans GA4 s'il est collecté avant d'affirmer.
5. Consentement : refuser, puis accepter, dans un navigateur neuf ; lire le paramètre `gcs`
   des requêtes Google (`G100` tout refusé, `G111` tout accordé) et les cookies posés.
6. Rapport daté `docs/audit-mesure-AAAA-MM-JJ.md` dans le dépôt du projet, jamais écrasé :
   défauts classés par impact sur une décision (enchères, budget, choix de page), chacun avec
   sa preuve brute.

### 2. Ajouter un événement

1. Écrire d'abord la décision qu'il sert. Sans décision, on ne le crée pas.
2. Nom `objet_action` en minuscules (`brochure_form_success`, `calcom_booking_confirmed`).
   Paramètres de contexte, jamais d'e-mail, téléphone ou nom en clair (données hachées
   seulement par la voie prévue : conversions améliorées).
3. Pousser l'événement au moment où l'engagement est **acquis** (réservation confirmée,
   formulaire accepté par le serveur), pas au clic.
4. GTM : déclencheur « événement personnalisé » sur le nom exact, balise GA4, balise Ads si
   c'est une conversion. Publier avec un nom de version qui dit quoi ; noter le numéro.
5. Ads : d'abord lister les actions existantes (`conversion_action`, type compris). Une action
   alimentée par import serveur (`UPLOAD_CLICKS`, workflow qui envoie les gclid) couvre déjà
   le lead : y ajouter une balise GTM le compterait deux fois. Sinon, action créée ou reprise,
   comptage choisi (« une » pour un lead), primaire seulement si elle pilote les enchères.
6. Cache : si le script du site est versionné par `?v=`, changer le numéro, sinon les
   visiteurs gardent l'ancien.
7. Preuve complète (ci-dessous), puis ligne au plan de mesure.

### 3. Expliquer un écart

Comparer **la même fenêtre** dans chaque outil, avec la source de vérité en premier.
Causes à éliminer dans cet ordre :

1. Fuseau horaire différent entre outils.
2. Ads rattache la conversion **au jour du clic**, pas au jour de l'action ; délai de
   remontée jusqu'à 24-48 h (estimé, à relire plutôt qu'à supposer).
3. Comptage « toutes » contre « une », ou double déclenchement (rechargement de la page
   merci, deux balises sur le même déclencheur).
4. Consentement refusé, bloqueur de publicité, navigation privée : perte normale, à chiffrer
   en comparant à la source de vérité, pas à corriger.
5. Fenêtre de conversion Ads plus courte que le délai réel de décision.
6. Événement poussé avant que GTM ou l'API de consentement soit chargée.

Le rapport donne le chiffre de chaque outil, étiqueté `mesuré`, et l'écart expliqué ou
`inexpliqué`.

### 4. Tenir le plan de mesure

Ajouter, retirer, renommer : le plan suit le jour même. Une conversion retirée garde sa
ligne au journal (ID Ads, nom, statut, raison) : l'historique d'enchères en dépend.

## Preuve : quand dire « ça marche »

Une poussée dans le `dataLayer` ne prouve rien. Deux signaux, les deux obligatoires :

1. **Requête vue partir**, dans le **navigateur intégré** (le Chrome de l'utilisateur peut
   bloquer `gtm.js`) :
   - Ads : `googleadservices.com/pagead/conversion/<AW-ID>/` avec `label=<label>` ;
   - GA4 : `google-analytics.com/g/collect` avec `en=<nom_evenement>`. GA4 regroupe souvent
     plusieurs événements dans le corps d'un POST : `en` absent de l'URL ne prouve pas l'échec.
     Preuve alors par le rapport temps réel GA4 (API Data, `runRealtimeReport` filtré sur
     `eventName`), qui compte l'événement à la minute ;
   - Meta : `facebook.com/tr` avec `ev=<Evenement>` ;
   - Clarity : `clarity.ms/collect` en 204.
   Une redirection vers une page merci vide le journal réseau : lire les requêtes avant,
   ou bloquer la redirection le temps du test.
2. **Compteur Ads relu le lendemain** pour la conversion de test, par l'API.

Entre les deux : « requête vue, compteur Ads non relu ». Rien d'autre ne s'écrit « vérifié ».
Un test qui crée une vraie donnée (réservation, inscription) s'annule ensuite et se dit.

## Ce que la skill fait seule

Lecture partout ; publication GTM ; création, renommage, passage primaire/secondaire et
suppression d'actions de conversion Ads. Avant une suppression ou un changement de
primaire : ligne au journal du plan (état complet avant), car Smart Bidding réapprend.

## Annexes

- `references/modele-plan-de-mesure.md` : gabarit du plan de mesure d'un projet.
- `scripts/lire-gtm.py` : `python -I scripts/lire-gtm.py <gtm.js>` liste balises, labels,
  noms d'événements GA4 et déclencheurs du conteneur servi.
