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
   du 21/12/2026). Seul le rachat des parts garde le SIREN, auquel tiennent la NDA, Qualiopi et l'accès
   EDOF. Il ne les garantit pas : voir « Contrôler avant de s'engager ». Écartés : fonds de commerce,
   entreprise individuelle, micro-entreprise, association, forme « Non communiquée » ou absente.
   La forme affichée par Fusacq se vérifie au SIREN une fois la société identifiée : une annonce
   « SAS » peut cacher une EI (cas V94032, annoncée en fonds, EI au répertoire SIRENE).

Les lignes déjà présentes qui ne remplissent pas 2 à 4 restent : seules celles > 50 k€ ont été retirées.

## Lire Fusacq

Cloudflare bloque `curl`, `lire-page.py`, WebFetch et le VPS (403 « Just a moment »).

- **Une annonce à la main** : Composio MCP `FIRECRAWL_SCRAPE`, `location.country: "FR"`,
  `formats: ["markdown"]`. Passe à chaque fois, 1 crédit par page.
- **Routine n8n** : API Firecrawl directe (`api.firecrawl.dev/v2/scrape`), compte gratuit limité à
  10 requêtes par minute (1 toutes les 7 s).
- **Ne pas retenter** (21/12/2026) : Composio par API REST (Firecrawl non connecté), Bright Data
  (1 succès sur 6), Apify (jeton refusé).

Liste du secteur : `https://www.fusacq.com/cession-entreprise-formation-professionnelle,30504_fr_?page=N`
(N = 1 à 7, ~8 annonces par page, 51 annonces le 21/12). Elle ne donne ni le prix ni la forme : il
faut lire chaque annonce `…/vente-entreprise-<slug>,<réf>_fr_`. Dans le markdown de l'annonce :

- `Prix de cession souhaité :\n**34 k€**` ; `Forme juridique : **SAS**` ;
- `Ancienneté de la société :\n**Moins de 5 ans**` ; `- CA :\n**50 k€**` ;
- `Posté le\n\n**08/12/2026**` ou `Mise à jour le\n**…**` (la date de 1re publication disparaît
  à la mise à jour ; la référence est chronologique).

## La routine (déjà en place)

1. **n8n** `FQ9UisI8ZmAquhmo` « Veille · Fusacq, OF à racheter ≤ 50 k€ », tous les 3 jours à 7 h
   (Paris) : lit les 7 pages et la table `fusacq_annonces` (`2okloakEd6YEevR4`), puis ouvre les
   nouvelles annonces, celles de l'Excel, et les écartées dont la date a changé dans la liste
   (choix de Julien, 30/12/2026). Le 1er du mois, toutes les écartées encore en ligne sont relues ;
   même chose à la demande avec `?mensuel=1` au bout de l'adresse de lancement. Il enregistre tout et envoie un email à
   contact@ecole-naturo.fr pour une nouvelle retenue, une écartée entrée dans les critères ou un
   changement de prix. Un retrait se marque sans email, et seulement si l'annonce manque dans une liste
   lue en entier **et** que sa page dit « Annonce introuvable ». Une annonce de l'Excel n'en sort jamais.
   Lancement manuel : nœud webhook « Lancer à la main » du workflow (adresse dans n8n, pas ici : dépôt public).
2. **Tâche Windows `FusacqVersExcel`** (PC de bureau depuis le 26/12/2026, 10 h à Sofia, et à l'ouverture de session) :
   `n8n/fusacq_vers_excel.py` ajoute les retenues `ajoute_excel = false` et reporte prix, « Statut » et
   « Changements » des lignes `maj_excel = true`, sans toucher aux autres colonnes ni recréer une ligne supprimée. Fichier ouvert : écrit dans Excel lui-même et enregistre ;
   fermé : l'ouvre en arrière-plan, enregistre, referme. Journal : `n8n/fusacq_vers_excel.log`.
3. Sources du workflow : `n8n/construire.py` (republie, `FIRECRAWL_CRED_ID` requis pour l'activer),
   `extraire.js`, `choisir.js`, `analyser.js`, `email.js`. Une annonce mal lue n'est pas enregistrée : relue au
   passage suivant, de même qu'une annonce qui renvoie vers l'accueil de Fusacq (pas encore consultable, sans `Réf. :`).
   Fusacq change parfois un prix sans changer la date (92625) : une écartée peut attendre le 1er du mois.
   Les titres sont en `#` ou `##` selon la route. Coût : ~22 crédits par passage (7 pages, 13 suivies, quelques nouvelles), ~37 de plus le 1er du mois.

## Identifier la société d'une annonce

Fusacq masque le nom. Croiser, dans cet ordre (scripts `identifier_fusacq*.py` : ajouter la référence et ses
filtres dans `CIBLES`). `data/` manque sur le poste → sources 1, 2 et 4 par API, sans téléchargement (adresses en
tête de `scripts/controle-of.py` de la skill) ; pour un département peu peuplé, commencer par l'Annuaire :
`https://recherche-entreprises.api.gouv.fr/search?est_qualiopi=true&departement=52&nature_juridique=5710,5499&per_page=25`
(5710 = SAS ou SASU, 5499 = SARL ou EURL ; pages suivantes par `&page=2`), puis trier sur la date de création et
l'ancienneté affichée.

1. Catalogue CPF de la CDC (`data/catalogue.csv`) et entrées CPF par SIRET.
2. Liste DGEFP des OF (département, Qualiopi, stagiaires, formateurs).
3. Habilitations des fiches RS/RNCP (export France Compétences, `data/francecompetences/`).
4. API Annuaire des entreprises (forme, date de création, dirigeants), puis BODACC
   (`registre like "SIREN"`) : un changement de dirigeant après l'annonce = sans doute déjà vendue.
5. Email : contact déclaré sur Mon Compte Formation (`contacts_mcf.py`), puis site, mentions
   légales, LinkedIn.

Introuvable : la mise en relation Fusacq donne nom, téléphone et email du déposant, pas la société. Prix au
24/12/2026 : 40 à 65 € HT selon le CA (45 € payés le 21/12), ou 150 € HT les 5, valables un an ; annonce
périmée ou déposant injoignable = une autre offerte, à réclamer. C'est à Julien de l'acheter. Avec un nom de
personne : `nom_personne` + `prenoms_personne` dans l'API Annuaire.

## Contrôler avant de s'engager

SIREN connu, avant d'écrire au déposant : `python -I "${CLAUDE_SKILL_DIR}/scripts/controle-of.py" SIREN`
(plusieurs SIREN possibles ; données publiques, ~4 s chacun). Il donne forme, création, NDA, dernière
déclaration, offres et entrées CPF, BODACC, avec des lignes ALERTE à reporter dans « Avis et points à négocier ». Trois risques survivent au rachat des parts :

- **Qualiopi obtenu depuis moins de 14 mois** par un organisme alors dans sa première année : la vente peut le
  suspendre jusqu'à un audit sur site (règle du 01/11/2026). La date de première certification n'est pas publique :
  sans ALERTE, le risque n'est pas écarté.
- **Aucune vente CPF depuis un an** : la Caisse des dépôts peut désactiver l'accès EDOF.
- **BPF non déposé ou sans activité** : la NDA est caduque.

Lis `references/avant-achat.md` dès qu'un déposant a répondu, avant de parler prix, garantie ou signature, et
pour citer une source. Pas de signature conseillée sans la réponse écrite du certificateur si la première
certification a moins de 14 mois, et de la DREETS si le BPF est en doute.

## Mettre à jour le tableau

- Julien garde le fichier ouvert et ajoute ses colonnes (« Contacté ? ») : **modifier en place**,
  jamais régénérer. PowerShell 5 (`powershell.exe`), en reprenant l'ouverture de `n8n/ajouter_lignes.ps1` :
  ouvert depuis OneDrive, le classeur porte une adresse `https://d.docs.live.net/…` et `BindToMoniker` sur le
  chemin local échoue (0x800401EA) ; `[ClasseurOuvert]::Cherche` le retrouve. Écrire, puis `$wb.Save()`.
  Écrire une ligne d'un bloc (`$listRow.Range.Value2 = object[,]`) : cellule par cellule, des chaînes
  lèvent « cast non valide ». Date : `FormulaLocal = "21/12/2026"` (un numéro de série s'affiche en nombre et `NumberFormat` est refusé).
- Copie de sauvegarde dans `data/` avant toute suppression de lignes.

## Premier email au déposant

Skill `message-outlook`, vouvoiement, envoi depuis contact@aiskills-agency.fr **seulement après accord
de Julien sur le texte**. Julien ne négocie pas le prix : le dire. Ne pas demander ce que le contrôle a déjà
montré. Les questions du premier email portent sur ce qui élimine :

- nom, SIREN, répartition du capital ;
- dettes, même faibles : fournisseurs, impôts, URSSAF, emprunt, comptes courants d'associés ;
- formations déjà facturées, salarié, litige ou contrôle (CDC, DREETS, Qualiopi) ;
- date de la **première** certification Qualiopi et du dernier audit ;
- accès EDOF demandé ou obtenu, date de la dernière vente CPF ; dernier BPF déposé ;
- accord de principe sur une **garantie d'actif et de passif**.

Les pièces se demandent au deuxième message, une fois la vente confirmée : statuts, derniers comptes ou relevé
bancaire, attestations de régularité fiscale et URSSAF, certificat et rapport d'audit Qualiopi, récépissé NDA,
BPF, conventions d'habilitation. Pas de Kbis : l'attestation RNE est gratuite sur `data.inpi.fr/entreprises/<SIREN>`.

Entreprise individuelle ou fonds découverts après coup : décliner poliment en citant les sources de
`references/avant-achat.md` (modèle : réponse à V94032 du 21/12/2026). Après l'envoi, dater la colonne « Contacté ? ».
