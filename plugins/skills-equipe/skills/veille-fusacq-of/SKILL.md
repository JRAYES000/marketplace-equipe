---
name: veille-fusacq-of
disable-model-invocation: true
description: >
  Repère sur fusacq.com les organismes de formation à racheter qui tiennent dans le budget de Julien
  (prix ≤ 50 k€, Qualiopi, accès EDOF ou CPF, SAS, SASU, SARL ou EURL), les identifie
  (SIREN, dirigeant, email), tient à jour le tableau RACHAT OF et prépare le premier email au
  déposant. Décrit aussi la routine n8n qui fait la veille tous les 3 jours. Pour « annonces
  Fusacq », « OF à racheter », « mets à jour le fichier Fusacq », « nouvelle annonce Fusacq »,
  « identifie l'annonce 94032 ». Activation manuelle : sur demande explicite uniquement.
---

# Veille Fusacq : organismes de formation à racheter

Projet : `~/Claude/Projects/TOOLS/of-solo-cpf` (lire son `CLAUDE.md` avant d'agir).
Fichier tenu à jour : `~/OneDrive/03 AUTONOMIA PORTAGE/RACHAT OF/fusacq-annonces-of-2026-12-21.xlsx`
(OneDrive, même chemin sur les deux postes), onglet « Annonces Fusacq », tableau `Tableau1`.

## Critères (Julien, 21/12/2026)

Une annonce entre dans le fichier si **toutes** ces conditions tiennent :

1. Prix de cession souhaité **≤ 50 k€** (budget maximal). Prix non affiché : gardée, signalée.
2. **Qualiopi** cité dans l'annonce.
3. **EDOF ou CPF** (Mon Compte Formation) cité.
4. **Forme juridique SAS, SASU, SARL ou EURL**, et rien d'autre (liste blanche, décision de Julien
   du 21/12/2026). Seul le rachat des parts garde le SIREN, donc la NDA, Qualiopi, l'accès EDOF et les
   habilitations RS/RNCP. Écartés : fonds de commerce, entreprise individuelle, micro-entreprise,
   association, forme « Non communiquée » ou absente.
   Sources : conditions particulières EDOF V16 (oct. 2026, art. 2 : une cession créant une nouvelle
   entité refait sa demande de référencement) ; FAQ DREETS Nouvelle-Aquitaine (janv. 2026 : nouveau
   SIREN = nouveau numéro de déclaration) ; procédure de certification LQS (oct. 2025 : Qualiopi
   rattachée au SIREN et à la NDA, non transférable automatiquement).
   La forme affichée par Fusacq se vérifie au SIREN une fois la société identifiée : une annonce
   « SAS » peut cacher une EI (cas V94032, annoncée en fonds, EI au répertoire SIRENE).

Les lignes déjà présentes qui ne remplissent pas 2 à 4 restent : seules celles > 50 k€ ont été retirées.

## Lire Fusacq

Cloudflare bloque `curl`, `lire-page.py`, WebFetch et le VPS (403 « Just a moment »).

| Route | Résultat (21/12/2026) |
|---|---|
| Composio MCP `FIRECRAWL_SCRAPE`, `location.country: "FR"`, `formats: ["markdown"]` | passe à chaque fois, 1 crédit par page |
| API Firecrawl directe (`api.firecrawl.dev/v2/scrape`) | route de la routine n8n ; compte gratuit limité à 10 requêtes par minute (1 requête toutes les 7 s) |
| Composio par API REST (projet de n8n) | refusé : pas de compte Firecrawl connecté |
| Bright Data `mcp_unlocker` | 1 succès sur 6 (captcha, proxy) : inutilisable |
| Apify | jeton refusé (401) |

Liste du secteur : `https://www.fusacq.com/cession-entreprise-formation-professionnelle,30504_fr_?page=N`
(N = 1 à 7, ~8 annonces par page, 51 annonces le 21/12). Elle ne donne ni le prix ni la forme : il
faut lire chaque annonce `…/vente-entreprise-<slug>,<réf>_fr_`. Dans le markdown de l'annonce :

- `Prix de cession souhaité :\n**34 k€**` ; `Forme juridique : **SAS**` ;
- `Ancienneté de la société :\n**Moins de 5 ans**` ; `- CA :\n**50 k€**` ;
- `Posté le\n\n**08/12/2026**` ou `Mise à jour le\n**…**` (la date de 1re publication disparaît
  à la mise à jour ; la référence est chronologique).

## La routine (déjà en place)

1. **n8n** `FQ9UisI8ZmAquhmo` « Veille · Fusacq, OF à racheter ≤ 50 k€ », tous les 3 jours à 7 h
   (Paris) : lit les 7 pages, garde les références absentes de la table `fusacq_annonces`
   (`2okloakEd6YEevR4`), lit chaque nouvelle annonce, applique les critères, enregistre tout
   (retenue ou motif du rejet) et envoie un email à contact@claudeagency.fr s'il y a des retenues.
   Lancement manuel : nœud webhook « Lancer à la main » du workflow (adresse dans n8n, pas ici : dépôt public).
2. **Tâche Windows `FusacqVersExcel`** (laptop, 9 h et à l'ouverture de session) :
   `n8n/fusacq_vers_excel.py` copie les retenues `ajoute_excel = false` dans le tableau, puis les
   marque ajoutées. Fichier ouvert : écrit dans Excel lui-même (`BindToMoniker`) et enregistre ;
   fermé : l'ouvre en arrière-plan, enregistre, referme. Journal : `n8n/fusacq_vers_excel.log`.
3. Sources du workflow : `n8n/construire.py` (republie, `FIRECRAWL_CRED_ID` requis pour l'activer),
   `extraire.js`, `analyser.js`, `email.js`. Une annonce mal lue n'est pas enregistrée : relue au
   passage suivant, de même qu'une annonce qui renvoie vers l'accueil de Fusacq (pas encore consultable, sans `Réf. :`).
   Les titres sont en `#` ou `##` selon la route. Coût : ~7 crédits par passage + 1 par nouvelle annonce.

## Identifier la société d'une annonce

Fusacq masque le nom. Croiser, dans cet ordre (scripts `identifier_fusacq*.py`) :

1. Catalogue CPF de la CDC (`data/catalogue.csv`) et entrées CPF par SIRET.
2. Liste DGEFP des OF (département, Qualiopi, stagiaires, formateurs).
3. Habilitations des fiches RS/RNCP (export France Compétences, `data/francecompetences/`).
4. API Annuaire des entreprises (forme, date de création, dirigeants), puis BODACC
   (`registre like "SIREN"`) : un changement de dirigeant après l'annonce = sans doute déjà vendue.
5. Email : contact déclaré sur Mon Compte Formation (`contacts_mcf.py`), puis site, mentions
   légales, LinkedIn.

Introuvable : la mise en relation Fusacq coûte **45 € HT** (nom, téléphone, email du déposant, pas
la société). C'est à Julien de l'acheter. Avec un nom de personne : `nom_personne` + `prenoms_personne`
dans l'API Annuaire.

## Mettre à jour le tableau

- Julien garde le fichier ouvert et ajoute ses colonnes (« Contacté ? ») : **modifier en place**,
  jamais régénérer. Fichier ouvert → PowerShell 5 (`powershell.exe`),
  `[Runtime.InteropServices.Marshal]::BindToMoniker("<chemin>")`, écrire, `$wb.Save()`.
  Écrire une ligne d'un bloc (`$listRow.Range.Value2 = object[,]`) : cellule par cellule, des chaînes
  lèvent « cast non valide ». Date : `FormulaLocal = "21/12/2026"` (un numéro de série s'affiche en nombre et `NumberFormat` est refusé).
- Copie de sauvegarde dans `data/` avant toute suppression de lignes.

## Premier email au déposant

Skill `message-outlook`, vouvoiement, envoi depuis contact@claudeagency.fr **seulement après accord
de Julien sur le texte**. Julien ne négocie pas le prix : le dire. Les questions portent sur le
risque de passif :

- nom, SIREN, répartition du capital ;
- dettes, même faibles : fournisseurs, impôts, URSSAF, emprunt, comptes courants d'associés ;
- formations déjà facturées, salarié, litige ou contrôle (CDC, DREETS, Qualiopi) ;
- accès EDOF demandé ou obtenu ;
- pièces : Kbis, statuts, derniers comptes ou relevé bancaire, attestations de régularité fiscale
  et URSSAF, certificat Qualiopi, NDA ;
- accord de principe sur une **garantie d'actif et de passif**.

Entreprise individuelle ou fonds découverts après coup : décliner poliment en citant les sources
du critère 4 (modèle : réponse à V94032 du 21/12/2026). Après l'envoi, dater la colonne « Contacté ? ».
