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
(code du site → `dataLayer` → GTM ou balise Google → requête réseau → outil → rapport) qui casse
en silence à chaque maillon. Cette skill vérifie la chaîne avant de croire le chiffre.

## Étape 0 : le plan de mesure du projet

Chaque projet tient son plan dans **son propre dépôt privé**, `docs/plan-de-mesure.md` :
identifiants (GTM, GA4, Ads, Clarity, Meta), événements, conversions, sources de vérité,
journal des changements, pièges du site.

- Le lire avant tout. Absent → le créer depuis `references/modele-plan-de-mesure.md`, rempli à
  partir de l'état réel (code du site, conteneur servi), jamais de mémoire. Question ciblée (un
  écart, un chiffre) : répondre d'abord, le créer ensuite.
- Ce dépôt-ci est public : **aucun identifiant de projet n'y entre**, ni dans cette skill.
- Le plan se met à jour dans le même geste que chaque changement de mesure, ligne de journal
  comprise (date, quoi, version GTM, ID de l'action Ads).

## Lire l'état réel, toujours par du texte

Identifiants absents du plan : les prendre d'abord dans la page servie,
`curl -sL <URL> | grep -oE '\b(GTM|G|AW|GT)-[A-Z0-9]{6,}' | sort -u`. Les lectures ci-dessous ne
dépendent pas l'une de l'autre : les lancer dans le même message.

| Maillon | Comment le lire |
|---|---|
| Ce que pousse le site | `grep -rn "dataLayer.push\|fbq(\|gtag(" ` dans la source |
| Ce que fait GTM | `python -I "${CLAUDE_SKILL_DIR}/scripts/lire-gtm.py" GTM-XXXX` : balises, déclencheurs, exceptions, labels Ads, sans ouvrir l'interface |
| Ce que règle GA4 (et le site sans GTM) | même script avec `G-XXXX` et `AW-XXXX` : événements clés, événements créés dans GA4 et leur source, mesures améliorées |
| Ce qui part vraiment | navigateur intégré, `read_network_requests` (voir « Preuve ») |
| Ce que compte Ads | API Google Ads (Composio, `GOOGLEADS_SEARCH_STREAM_GAQL`), `conversion_action` et `segments.conversion_action` |
| Ce que compte GA4 | API Data GA4 (Composio, `GOOGLE_ANALYTICS_RUN_REPORT`), par `eventName` et `sessionSourceMedium` sur la même fenêtre |
| Source de vérité | l'agenda, le formulaire, le CRM, la caisse : ce qui existe sans pixel |

Le conteneur servi fait foi, pas l'espace de travail GTM : une modification non publiée
n'existe pas pour le visiteur.

## Les quatre usages

### 1. Auditer

1. Lister chaque `dataLayer.push` du site et chaque déclencheur du `gtm.js` servi. Rapprocher
   les deux listes : un événement poussé sans déclencheur, ou un déclencheur sans événement,
   est un défaut. Site sans GTM : rapprocher les `gtag('event', …)` du code et les événements
   reçus dans GA4.
2. Pour chaque conversion Ads : label présent dans `gtm.js` ou dans le code (`send_to`), action
   ENABLED dans Ads, primaire ou secondaire, comptage « une » ou « toutes », dernière balise
   reçue (voir « Preuve »).
   Pour GA4 : un événement clé qui n'est plus envoyé, ou un engagement principal qui n'est pas
   clé, est un défaut ; un événement créé depuis `page_view` d'une page merci ou `form_submit`
   compte des rechargements et des envois non acceptés.
3. Chercher les fonctions appelées sans leur chargeur (`fbq` sans `fbevents.js`, `clarity`
   sans tag) : l'appel est protégé par un `typeof`, il échoue sans bruit.
4. Noms d'événements GA4 : lettres, chiffres, `_`, commence par une lettre. Un nom avec
   espaces, accents ou `|` se signale ; contrôler dans GA4 s'il est collecté avant d'affirmer.
   Collecté : ne pas le renommer, l'historique des rapports serait coupé.
5. Consentement, **seulement si le site a déjà un bandeau** : refuser, puis accepter, dans un
   navigateur neuf ; lire le paramètre `gcs` des requêtes Google (`G100` tout refusé, `G111`
   tout accordé) et les cookies posés. Site sans bandeau : ce n'est pas un défaut, n'en propose
   pas et ne retarde rien pour ce motif (Julien, 23/12/2026).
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
   La bannière « Optimiser le conteneur » fusionne les réglages des balises Google : jamais au
   passage, seulement comme un changement à part, testé.
   Site sans GTM : `gtag('event', …)` dans le code, avec `send_to` pour Ads.
   Événement clé GA4 : le marquer dès la création, avant la première réception ; l'effet n'est
   pas rétroactif. Le connecteur n'a que la lecture par défaut : souvent dans l'interface.
5. Ads : d'abord lister les actions existantes (`conversion_action`, type compris). Une action
   alimentée par import serveur (`UPLOAD_CLICKS`, workflow qui envoie les gclid) couvre déjà
   le lead : y ajouter une balise GTM le compterait deux fois. Sinon, action créée ou reprise,
   comptage choisi (« une » pour un lead), primaire seulement si elle pilote les enchères, sur accord.
   Par l'API, une action naît primaire et compte « toutes » : poser `counting_type`, puis
   `primary_for_goal` à faux par une mise à jour juste après la création, et relire.
   Import serveur à créer : par la Data Manager API, celle de Google Ads est fermée aux nouveaux
   depuis le 15/06/2026.
6. Cache : si le script du site est versionné par `?v=`, changer le numéro, sinon les
   visiteurs gardent l'ancien.
7. Preuve complète (ci-dessous), puis ligne au plan de mesure.

### 3. Expliquer un écart

Comparer **la même fenêtre** dans chaque outil, avec la source de vérité en premier.
Causes à éliminer dans cet ordre :

1. Périmètre : Ads ne compte que ses propres clics, GA4 toutes les sources. Comparer Ads à la
   ligne `google / cpc` de GA4, et `all_conversions` si l'action est secondaire.
2. Fuseau horaire différent entre outils.
3. Ads rattache la conversion **au jour du clic**, pas au jour de l'action : comparer avec
   `metrics.all_conversions_by_conversion_date`, daté du jour de l'action. GA4 met 24 à 48 h à
   se stabiliser, Ads 3 à 24 h : ne pas juger hier ni aujourd'hui.
4. Comptage « toutes » contre « une », ou double déclenchement : rechargement de la page merci,
   deux balises sur le même déclencheur, déclencheur « tous les événements » (il part aussi sur
   `gtag.config` depuis le 08/10/2026), pixel Meta et serveur sans le même `event_id`.
5. Bloqueur de publicité, navigation privée, consentement refusé si le site a un bandeau : perte
   normale, à chiffrer en comparant à la source de vérité, pas à corriger.
6. Fenêtre de conversion Ads plus courte que le délai réel de décision.
7. Événement poussé avant que GTM ou l'API de consentement soit chargée.

Clarity sur un site sans bandeau, donc sans signal d'accord : pour les visiteurs européens,
chaque page vue compte comme une session et un visiteur, les quick backs restent à 0 et les
entonnoirs sont faux. N'y lire que ce qui tient dans une page (clics, clics morts, défilement) ;
sessions et parcours se lisent dans GA4.

Le rapport donne le chiffre de chaque outil, étiqueté `mesuré`, et l'écart expliqué ou
`inexpliqué`.

### 4. Tenir le plan de mesure

Ajouter, retirer, renommer : le plan suit le jour même. Une conversion retirée garde sa
ligne au journal (ID Ads, nom, statut, raison) : l'historique d'enchères en dépend.

## Preuve : quand dire « ça marche »

Une poussée dans le `dataLayer` ne prouve rien. Une conversion Ads demande les deux signaux ; un
événement GA4, Meta ou Clarity, le premier.

1. **Requête vue partir**, dans le **navigateur intégré** (le Chrome de l'utilisateur peut
   bloquer `gtm.js`). Balise différée (premier geste, `load`) : défiler et attendre avant de lire
   le réseau.
   - Ads : `label=<label>`, le plus souvent sur `googleadservices.com/pagead/conversion/<AW-ID>/`.
     Filtrer sur le label, pas sur l'hôte : il change (`google.com`, ou
     `pagead2.googlesyndication.com` si le consentement est refusé) ;
   - GA4 : `google-analytics.com/g/collect` avec `en=<nom_evenement>`. GA4 regroupe souvent
     plusieurs événements dans le corps d'un POST : `en` absent de l'URL ne prouve pas l'échec.
     Preuve alors par le rapport temps réel GA4 (Composio, `GOOGLE_ANALYTICS_RUN_REALTIME_REPORT`,
     dimension `eventName`) : 30 dernières minutes, sans les paramètres d'événement ;
   - Meta : `facebook.com/tr` avec `ev=<Evenement>` ;
   - Clarity : `clarity.ms/collect` en 204.
   Une redirection vers une page merci vide le journal réseau : lire les requêtes avant,
   ou bloquer la redirection le temps du test.
2. **Balise reçue par Ads**, par l'API : `metrics.conversion_last_received_request_date_time`,
   `FROM conversion_action`, lue avant puis après le test (fuseau du compte) : elle doit tomber à
   l'heure du test. Relire après quelques heures, 24 h au plus. Une heure plus tardive vient d'un
   autre visiteur : la balise est reçue, ton test n'est pas isolé, le dire. Le compteur de
   conversions ne prouve rien ici : un test sans clic sur une annonce n'y entre jamais.
   Appel depuis le site (`WEBSITE_CALL`) : la balise part à chaque page vue, sa réception ne
   prouve aucun appel.
   Import serveur : ce champ reste à `1970-01-01` ; lire `last_upload_date_time`,
   `successful_event_count` et `alerts` dans `offline_conversion_upload_conversion_action_summary`.

Entre les deux : « requête vue, réception Ads non relue ». Rien d'autre ne s'écrit « vérifié ».
Un test qui crée une vraie donnée (réservation, inscription) s'annule ensuite et se dit.

## Ce que la skill fait seule

Lecture partout ; publication GTM ; création d'une action de conversion Ads secondaire et
renommage. Création d'une action primaire ou passage primaire/secondaire : seulement sur accord
donné dans la conversation, car Smart Bidding réapprend ; ligne au journal du plan avant (état
complet). Jamais de suppression d'une action : la passer en secondaire et retirer sa balise.
