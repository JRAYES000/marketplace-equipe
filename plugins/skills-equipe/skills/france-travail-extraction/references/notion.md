# Base Notion « Leads France Travail »

Depuis la v9.0 (29/09/2026), le run écrit dans la base Notion « Leads France Travail » par
**l'API publique Notion** (`scripts/notion.js`). Le connecteur Notion MCP n'est plus utilisé : il
plafonnait ses appels (`usage_limit_reached` en plein run, et `query_multiple_data_sources`
réservé à l'offre payante). L'API publique, elle, est gratuite sur tous les plans et sans quota
d'usage ; sa seule limite est ~3 requêtes par seconde, que le script respecte.

**NocoDB n'est plus utilisé** (v10.0, Julien 04/10/2026). La table NocoDB « Leads France
Travail » n'est plus alimentée ni lue : `nocodb.js` et le miroir de fin de run sont retirés. Ne
pas y revenir sans demande explicite de Julien.

Repères Notion : base `42ce7fe5dbf88158b7b4c02bc4e866de` (page ECOLE NATURO), source de données
`collection://42ce7fe5-dbf8-81bd-813e-000b1acb1dfc`, connexion interne « Leads France Travail -
API » (espace CLAUDE PARTNERS). Refaite le 04/12/2026 sur le modèle de la base Mes Droits
Chômage (mêmes vues, plus « Par métier ») ; l'ancienne base (`1cfd41a2…`, 471 fiches) est
supprimée, et les 387 anciens leads nommés restent sautés par leurs empreintes (`ecartes.json`,
section « Empreintes hors-cible »). Les 84 anciens anonymes ne sont plus reconnus.
Jeton `NOTION_TOKEN_FT` dans le coffre de secrets. Une nouvelle
base ou une base dupliquée doit être **connectée** à cette intégration (⋯ → Connexions → Ajouter
une connexion), sinon l'API répond 404 `object_not_found`.

## Autre base, autre projet (v11.2, 26/11/2026)

`NOTION_DB_FT` vise une autre base ; `FT_PROJET` range file d'attente, hors-cible et
téléchargements dans un dossier local à part. Les deux se posent par un profil
(`SKILL.md`, « Profils »), jamais l'un sans l'autre : le 26/11/2026, `situer` lancé sur la base
Mes Droits Chômage sans `FT_PROJET` a rendu les 134 hors-cible de l'École.

Base « Leads France Travail — Mes Droits Chômage » : `424e7fe5dbf8815dabbad0a4b3a00cfa`, sous
« Mes Droits Chômage — Simulateur ». Mêmes colonnes, sans `Accroche` ni `Commune` ; `Statut`
sans `Ecarte`, avec `Importe Warmbly`, écrit par `scripts/warmbly.js` seulement.

## Deux commandes pour un run

- `notion.js situer <connus.json>` (Phase 1) : une lecture, comptes par requête et noms connus.
- `notion.js publier <lot.json>` (Phase 5) : reprise de la file, retrait des doublons, écriture,
  relecture par date et requête. Codes : 0 ok, 2 écart, 3 file d'attente.

Les commandes de détail (`resume`, `connus`, `dedup`, `ecrire`, `reprendre`, `verifier`,
`export`) restent pour diagnostiquer, pas pour le run.

## Ce que fait publier (sorti de SKILL.md le 2026-11-22)

1. reprend la file d'attente d'un lot précédent ;
2. **retire les doublons** et les liste (`doublon retire : …`) : même email, même téléphone, ou
   même nom + prénom. Un profil **anonyme** (sans prénom) ne se compare que par email ou
   téléphone : son intitulé est partagé par d'autres (un nouvel anonyme était retiré à tort en
   v9.0). Un profil déjà en base est un doublon quel que soit son `Statut`. Une même personne
   présente deux fois dans le lot ne s'écrit qu'une fois (`deux fois dans le lot`) ;
3. crée les fiches une par une (~3 par seconde, réessais sur 429, 5xx et délai de 30 s) ;
4. **relit** par date et requête : `relu=N attendu=N notes_vides=0`. Si `relu` est en dessous
   d'`attendu`, il relit jusqu'à quatre fois à 5 s d'intervalle (`relecture en retard`) : l'index de
   Notion a parfois une fiche de retard juste après l'écriture (quatre passes du 06/12/2026).

Mesuré : 9 s pour 3 fiches.

## La file d'attente

Si Notion refuse une écriture après 5 essais (panne, 429 persistant, jeton invalide, délai de
30 s), `publier` sort en code 3 et range les fiches non écrites dans
`~/.france-travail-extraction/notion-attente.json` (données de candidats : locale,
jamais versionnée, jamais sur GitHub). `situer`, `dedup` et `publier` en tiennent compte.
`reprendre` (ou le prochain `publier`) la repousse, sans recréer une fiche déjà arrivée. La file
est propre à chaque poste.

## Contrôles utiles

- `notion.js export <fichier.json>` : toute la base en JSON. Supprimer le fichier après usage.
- `notion.js verifier <AAAA-MM-JJ> <requête>` : compte et notes vides d'un lot.
- `notion.js archiver-test TEST-…` : archive les fiches d'essai (refuse toute autre requête).

## Colonnes (sorti de SKILL.md le 2026-11-21)

Colonnes (ASCII, ce sont des identifiants de schéma) : `Nom` (MAJUSCULES, à défaut l'intitulé),
`Prenom`, `Email` (du CV uniquement), `Telephone` (`06 XX XX XX XX`, CV d'abord),
`Fonction`, `Metier` (base de l'École seulement, v11.8 : `Infirmiere`, `Preparatrice en
pharmacie`, `Aide-soignante`, `Estheticienne`, `Auxiliaire de vie`, `Vente bio ou parapharmacie` (v11.14),
`Autre soin ou bien-etre`, exigé par `assembler.js lot`),
`Requete`, `Date extraction` (jour **et heure** du `lot`, v10.5 ; `--heure HH:MM` si
le lot est rejoué un autre jour), `Profil mis a jour`, `Statut` (`A importer` par défaut),
`Note` (jamais vide). La colonne `Accroche` des fiches anciennes (premier e-mail SalesHandy) ne
s'écrit plus dans la base de l'École. Base `mdc` seulement (v11.7, 27/11/2026) : `Objet` et
`Accroche`, textes de l'Email 1 Warmbly, écrits depuis `choix.json` et exigés par l'import.
Base de l'École (v11.17, 06/12/2026) : `Objet`, `Accroche` et `Relance`, textes de la séquence
Warmbly « France Travail reconversion », écrits depuis `choix.json` et exigés par `assembler.js
lot` sur chaque fiche avec email, sauf `HorsCampagne` (motif reporté dans `Note`, aucune colonne).
Le workflow n8n 43 les lit : avec les trois, le contact entre en campagne et le mail part.

Posés hors extraction, jamais écrits par `notion.js` (23/11/2026) : les valeurs de `Statut`
`Contacte`, `A repondu`, `Inscrit`, `Pas interesse` ; les colonnes `Dernier contact` (date),
`Information RGPD donnee` (case), `Demande de suppression` (date) et la formule `A supprimer
avant` ; les vues « À appeler », « À relancer », « RGPD - à supprimer ». Valeurs anciennes encore
présentes dans l'ancienne base seulement : `Importe SalesHandy`, `Ecarte`. La base de l'École
du 04/12/2026 n'a plus `Commune` ; `Objet`, `Accroche` et `Relance` y sont revenues le 06/12/2026. Règles de suivi : `references/suivi.md`.

## Empreintes hors-cible (sorti de SKILL.md le 2026-11-21)

Il range aussi les **hors-cible** : chaque nouveau profil nommé absent de `choix.json` laisse son
empreinte (SHA-256 tronqué du « prénom nom ») dans
`~/.france-travail-extraction/ecartes.json`, 180 jours au plus. Jamais un nom en
clair, rien dans Notion. Les lots suivants sautent ces profils sans CV ni OCR. Un profil gardé
plus tard est retiré de la liste. Un profil anonyme y entre par l'empreinte de son texte de présentation (v11.15, entrée `p: 1`, 40 caractères au moins) : `situer` la joint aux `presentations`, et la page le saute (`run.sautesPres`). Texte trop court : rien n'est rangé. La liste est propre à
chaque poste.

## Ce que contient connus.json (sorti de SKILL.md le 2026-12-08)

- `connus.json` reçoit `{"noms": ["Prenom NOM", …], "ecartes": [empreintes]}`. Les noms viennent
  de Notion et de la file d'attente, seulement pour les lignes avec prénom : un profil anonyme
  n'est jamais sauté (deux personnes peuvent avoir le même intitulé). Les empreintes sont celles
  des hors-cible déjà vus (Phase 5). Mesuré : 17 profils sur 20 déjà en base,
  chacun coûtait un CV et un OCR pour rien.

`connus.json` porte aussi `presentations` (v11.6) : l'empreinte du texte de présentation de chaque
fiche. La page s'en sert pour sauter un profil **anonyme** déjà en base, qu'aucun nom ne désigne
(`run.sautesPres`). Avant, il était retéléchargé à chaque lot.
