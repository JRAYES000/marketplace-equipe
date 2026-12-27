---
name: linkedin-carrousel
disable-model-invocation: true
description: >
  Compose, rend en PDF et publie un carrousel LinkedIn pour AI Skills Agency à partir d'un sujet, avec
  garde-fous d'écriture et contrôle du rendu. Pour « fais-moi un carrousel », « génère le carrousel
  du jour », « carrousel LinkedIn sur [sujet] ». Activation manuelle : sur demande explicite
  uniquement.
---

# linkedin-carrousel

Sommaire : Installation · Déroulé · Comptes · Modèles de page et charte · Règles de contenu ·
Garde-fous automatiques · Publication · Pièges · Annexes.

## Installation, à refaire après chaque mise à jour du plugin

Le dossier du plugin est remplacé à chaque version : `node_modules` disparaît avec lui. Si
`node_modules/playwright` manque, dans le dossier de cette skill :

```bash
npm ci
npx playwright install chromium
```

Sans la première, `playwright` et le dictionnaire français manquent ; sans la seconde, tout rendu
échoue (« Executable doesn't exist »). `npm ci` et non `npm install`, qui réécrirait `package-lock.json`.
Tests : `npm test`.

Lancer les scripts depuis ce dossier. Ils chargent le dossier `lib/` du plugin, deux niveaux plus
haut : une copie de la skill seule échoue. Si le dossier refuse l'écriture, copier tout `skills-equipe/` dans le scratchpad.

## Déroulé

1. **Point de situation**, dans un même message : `n8n:get_data_table_rows` (table
   `publications_linkedin` : `dataTableId` `GCjlt3vNRlqbBfUB`, `projectId` `2MVl33qcS1OYz0eZ`, filtre
   `format = carrousel`) pour ce qui est programmé ou publié, et
   `node etat.js julien-agency` pour les brouillons de `a-publier/` (ceux livrés avec le plugin
   datent de septembre 2026). Sans brouillon, il propose un repli.
2. **Composer** le fichier de diapos JSON (6 à 10 diapos, voir « Règles de contenu ») dans le ton du
   compte, à partir d'un fait réel (règles de Julien : `linkedin-mise-en-forme`, règle 0).
3. **Rendre et inspecter** : `node generer-images.js par-diapo <compte> <diapos.json> [dossier]`
   refuse d'abord les diapos hors règles, puis produit un PNG par diapo et `planche.png` (toutes les
   pages à la largeur d'un téléphone). À chaque itération, inspecter la planche ; ouvrir en grand
   les pages douteuses et, avant le PDF final, chaque page. Donner un `[dossier]` et un
   `[sortie.pdf]` dans le projet en cours : `sortants/` par défaut est dans le dossier du plugin,
   effacé à la mise à jour suivante. Y garder aussi le JSON des diapos et le texte du post.
   Un `[sortie.pdf]` donné remplace le nom automatique : nommer le fichier comme le titre du hook,
   sans point final, casse et accents conservés (voir « Sorties »).
4. **Itérer** : un carrousel demande environ une heure et au moins 5 vraies itérations
   (corriger, rerendre, relire). Ne jamais présenter une diapo rendue une seule fois comme prête.
5. **PDF final** : `node generer-pdf.js <compte> <diapos.json> [sortie.pdf]` (valide les diapos
   avant tout rendu, mesure l'espacement réel après).
6. **Texte du post** : brouillon avec le gras en `**étoiles**`, puis
   `node generer-post.js <brouillon.txt> [sortie.txt]` qui valide et convertit le gras
   (code de sortie 1 au premier refus).
7. **Contrôle avant programmation**, sur la file réelle :

   ```bash
   node ../linkedin-mise-en-forme/scripts/controle-avant-publication.mjs --n8n api --brouillon <post.txt> --compte julien-agency --date <AAAA-MM-JJ> --heure <HH:MM> --sujet "<sujet>"
   ```

   (règles 1, 2, 4, 5 ; code 1 au moindre constat). Date : un jour de semaine, sauf demande contraire. `--n8n api` lit la table en direct ; sans clé n8n
   sur le poste, passer un export (`linkedin-mise-en-forme`, « Contrôle avant programmation »). Sans
   `--n8n`, le script relit l'ancienne file Buffer : « 0 constat » à tort.
   Ce script ne lit pas les diapos : relire chaque diapo contre la règle 2 (fait réel) avant le rendu.
8. **Publier** (voir « Publication »). Terminé quand la ligne relue dans la table porte
   `format: carrousel`, le bon `publier_le` et un `media_url` qui rend `200 application/pdf`.
   Donner à Julien la date de publication, puis le lien LinkedIn (`post_url`) dès que la ligne
   passe à `publie`.

## Comptes

- **julien-agency** : seul compte actif (profil `julien-rayes`, AI Skills Agency), ton dans
  `reglages-comptes.json`.
- **julien-partners** : fermé définitivement par LinkedIn (12/2026), refusé par n8n 38. N'y composer
  ni programmer aucun carrousel.
- **page-claude** : en pause sur décision de Julien (autorisation d'organisation LinkedIn non
  validée). Ne pas publier dessus.

Claude Agency et Claude Partners sont devenus une seule marque, **AI Skills Agency**, le 28/12/2026.
Les trois identifiants restent (fichiers et scripts les lisent) ; les trois rendent le même gabarit,
`templates/carrousel.html`.

## Modèles de page et charte

Le champ `modele` d'une diapo choisit parmi 6 modèles (détail des champs en tête de
`generer-pdf.js`) : `accroche`, `gros-chiffre`, `comparaison` (deux colonnes), `checklist`,
`citation`, `cta`. Sans `modele`, la diapo 1 est rendue en `accroche`, les autres en
titre + texte.

- **Diapo 1** : `role: "hook"`, sans texte de soutien, avec un champ `accent` obligatoire, sous-chaîne
  exacte du `titre`, rendue à la couleur du métier. Les autres diapos restent sans accent.
- **Métier** : champ `metier` de la diapo 1, qui colore tout le carrousel. `former` (magenta) :
  former les équipes ; `clients` (vert) : trouver des clients, SEO, publicité, site ; `auto` (bleu,
  par défaut) : automatiser, agents, outils, Claude Code. Un carrousel = un seul métier.
- **Logo et photo sur chaque page**, injectés depuis `assets/` par
  `lib/assets.js` : remplacer un fichier suffit, aucun changement de gabarit. La photo
  `assets/photo-julien-rayes.png` est provisoire (capture du profil LinkedIn) : la remplacer par le
  fichier source dès que Julien le fournit.
- **Police** : Rubik seule, auto-hébergée dans `assets/fonts/`, aucun CDN au rendu.
- **Couleurs** : fond blanc `#FFFFFF`, encre `#151B44`, magenta `#B80F68`, vert `#08734A`, bleu
  `#0A62BD`. `citation` est sur un aplat du métier, `cta` sur fond encre, tout le reste sur blanc.
  Source : `DESIGN.md` et `app/src/charte/tokens.css` du dépôt du site.
- **Lignes** : trois lignes et leur arrêt sur la diapo 1 et sur `cta` ; ailleurs, la ligne du métier
  avance d'un arrêt à chaque page. Interdits : crème, terracotta, corail, étoile, soleil, hexagone,
  ombre, petites capitales au-dessus d'un titre. Ils valent aussi pour les `imagePrompt`.
- **Image** : champ `image` (chemin réel, avec `imagePrompt`) ou `imageEmplacement: true`
  (encadré « Emplacement image IA » signalé, jamais un vide silencieux).
- **Numéro de page** en « N/Total » ; flèche « Balayez » sur la diapo 1 seulement. Une image
  « couverture » unique (`generer-images.js couverture`) n'a ni flèche ni numéro.
- **Tailles et contraste** (mesurés sur rendu Playwright par les tests) : titre ≥ 64 px, texte de
  soutien ≥ 40 px, contraste ≥ 4,5:1 pour tout texte visible, dans les trois couleurs.
- **Exemple complet** (les 6 modèles) : `fixtures/diapos-exemple-ai-skills-agency.json`.

## Règles de contenu

- **Nombre de pages** : 6 à 10. Viser 9 ou 10 quand chaque page apporte une idée neuve : de 9 à 12
  pages, les likes médians sont près du double de ceux de 6 à 8 (MagicPost, 69 864 carrousels,
  06/2026, corrélation). Jamais de remplissage : mieux vaut 6 pages pleines.
- **Aucune citation ni témoignage inventé**, même attribué à « un dirigeant de PME ». Une diapo
  `citation` n'affiche `auteur` que si `citationSource` (URL où la phrase apparaît mot pour mot)
  est fourni ; sinon elle reste un propos éditorial sans attribution.
- **Fait réel** : le carrousel part d'une mission, d'un chiffre ou d'un cas client non nommé, sans
  exemple inventé, ni dans la légende ni dans les diapos.
- **Source visible pour tout chiffre affiché** (champ `source`, organisme et année en bas de page),
  lue directement à la source primaire, jamais de mémoire. Une source secondaire sans date
  vérifiable est écartée.
- **Un seul fil** : chaque page, exemple et chiffre sert le sujet de l'accroche. Le chiffre choc
  prouve l'accroche : il mesure exactement ce qu'elle annonce. Relire le carrousel d'une traite avant publication.
- **Hook** : la diapo 1 crée une tension (affirmation contre-intuitive, conséquence concrète,
  vrai manque), jamais une annonce de thème du type « Pourquoi X ». Relire la diapo 1 seule ; en
  cas de doute, la réécrire.
- **Page « Comment… » ou « méthode »** : toujours un exemple concret, marqué « exemple » ou « ex : ».
- **Images** : seulement si elles illustrent l'idée de la page, jamais un décor (clavier, écran
  vide, bureau vide).
- **Appel à l'action** (`cta`) : une action faisable depuis LinkedIn (« Écrivez-moi
  "recrutement" en message privé »), jamais « En savoir plus » ni une demande d'engagement.
- **Page clairsemée** : la fusionner avec sa voisine plutôt que la laisser à moitié vide.
- **Français** : accents corrects partout ; pas d'anglicismes (« processus », pas « process »).
- **Légende du post** : 5 lignes au plus (accroche, promesse, appel à l'action), sans reprendre
  le détail des diapos. Gras, emojis et accroche en question sont facultatifs (règle 3 du
  14/10/2026) ; le gras, s'il est utilisé, tombe sur ce qu'un lecteur retiendrait en diagonale.
- Règles de Julien du 14/10/2026 (2 posts par jour et par compte, sujet absent depuis 30 jours,
  lien en commentaire…) : `linkedin-mise-en-forme`, règle 0.

## Garde-fous automatiques

Refus explicite, jamais un avertissement.

### Diapos — `lib/valider-diapos.js`, appelé par `genererPdf()` avant tout rendu

- Nombre de diapos hors de [6, 10].
- Plus de 60 mots ou plus de 650 caractères sur une diapo, tous champs visibles du modèle compris
  (`lib/modeles.js`, `champsVisibles`). Aucune réduction de police : raccourcir.
- Diapo 1 sans `role: "hook"`, avec texte de soutien, ou sans `accent` présent dans le titre.
- `metier` inconnu sur la diapo 1.
- Diapo `null`, titre vide, caractère de contrôle.
- Chiffre-preuve (« % » ou « Nx ») sans champ `source`.
- Champ `image` sans `imagePrompt`, ou prompt sur un sujet générique interdit.
- Page « Comment… » / « méthode » sans marqueur d'exemple.
- Diapo `cta` avec une formulation d'engagement interdite (même banque que le post).
- Accents manquants et anglicismes (voir plus bas).
- Après le rendu (`validerEspacementReel`, dans `genererPdf()` et `generer-images.js`) : au moins
  32 px entre la ligne du haut et le contenu, 24 px entre le contenu et le pied de page, sur
  chaque diapo ; aucun mot plus large que son bloc.

### Texte du post — `lib/valider-post.js` via `generer-post.js`

- Hors de 60 à 700 caractères, ou plus de 5 lignes non vides (une ligne blanche ne compte pas).
- Gras converti en Unicode **Mathematical Sans-Serif Bold**, la police que produit et accepte
  `linkedin-mise-en-forme` (critère « gras dans la bonne police »). Refus si un passage en gras
  contient un accent, ou un mot qui en exige un mais écrit sans (dictionnaire français et liste
  fermée).
- Plus de 6 emojis, emoji au milieu d'une phrase ou deux consécutifs. Aucun n'est imposé.
- Plus de 2 mots-dièses, ou ailleurs qu'en toute fin (dièse pleine chasse « ＃ » compris).
- Formulations interdites, en clair comme en gras : demande d'engagement (« Commente MOT-CLÉ », y compris
  espacée, « C O M M E N T E Z »), tiret long, « ce n'est pas X, c'est Y » / « mais plutôt Y », « ravi de
  vous annoncer », « taguez quelqu'un », critique de LinkedIn, MAJUSCULES, « inventé »,
  « Ma position », « Je prends position », lien dans le corps, précaution du type « ne remplace
  pas un audit ».
- Chiffre-preuve (pourcentage, volume, classement, montant, donnée d'étude) sans
  `(source : …)` collé, ou source vague (« une étude récente »). Un chiffre-anecdote (âge, date,
  durée, « 12 personnes ») est dispensé si le post porte une ligne `Source : …` non vague.

### Accents — `../../lib/valider-orthographe.js`

Liste fermée de mots toujours accentués (été, déjà, même, déclaratif, réel…), mots ambigus
(« a », « ou ») exclus. Appelée sur les diapos et le texte du post (y compris chaque passage en
gras).

### Anglicismes — `../../lib/valider-anglicismes.js`

Liste fermée (process, deadline, feedback, workflow, business, brief, benchmark, reporting,
roadmap, kickoff, mindset, insight, targets, networking) avec l'équivalent français dans le
message. « email », « planning », « week-end » sont admis. Mêmes surfaces que les accents.

### Limites assumées

Aucun script ne juge le sens : tension du hook, « une idée par diapo », unité du fil, exemple
réellement concret, image conforme à son prompt. Seule la relecture visuelle le fait. Un chiffre
écrit en toutes lettres échappe au contrôle de source.

## Publication

**Voie réelle : workflow n8n 38** (remplace Buffer et Zernio) : une ligne `format: carrousel`
dans la table `publications_linkedin` (`compte` : `agency`), le PDF déposé à une URL https publique
(`media_url`), le titre du document dans `titre`. Avant d'écrire la ligne, lire
`../../references/publication-linkedin-n8n.md` (colonnes, pause, statuts, pièges).

- **Dépôt du PDF** (`media_url`) : bucket R2 public `linkedin-medias` du compte Cloudflare de Julien,
  dossier `carrousels/`, nom en minuscules sans espace ni accent :

  ```bash
  npx wrangler r2 object put "linkedin-medias/carrousels/<compte>-<AAAA-MM-JJ>-<slug>.pdf" --file "<PDF>" --content-type application/pdf --remote
  ```

  URL à mettre dans `media_url` : `https://pub-178cbd4740924a20ad8c186a6877409d.r2.dev/carrousels/<nom>.pdf`.
  La vérifier avant d'écrire la ligne : `curl -s -o /dev/null -w "%{http_code} %{content_type}" <url>` doit
  rendre `200 application/pdf`. wrangler demande une connexion Cloudflare (`npx wrangler login`) ; les
  jetons API du coffre n'ont pas le droit R2. Tout ce qui est déposé là est lisible par n'importe qui.

- **Titre du document** (`titre`) : reprendre le nom du PDF produit, sans `.pdf`. Il vient du titre
  du hook, point final retiré (`retirerPointFinal`), et ce titre est déjà passé par les contrôles
  d'accents et d'anglicismes des diapos. Un autre titre n'est contrôlé par aucun script : le relire.

Feu vert : publication sans accord poste par poste pour julien-agency seulement (décision de
Julien, rappelée dans le `CLAUDE.md` du dépôt). Les contrôles des étapes 5 à
7 du déroulé restent obligatoires avant la publication. Tout autre compte suit la règle générale du
feu vert explicite.

**Sorties** : `sortants/<compte>/<Titre lisible>.pdf`, sans date, casse et accents conservés
(LinkedIn affiche ce nom) ; suffixe « (2) », « (3) » plutôt qu'un écrasement.

**Checklist A4 (lead magnet)** : `node generer-checklist-pdf.js` produit
`a-publier/julien-agency-2026-09-26-checklist-recrutement.pdf` (contenu codé en dur, une page,
refus si le rendu déborde) et un `.verif.png` de contrôle, ignoré par git.

## Pièges

- Titre de hook terminé par un point : `retirerPointFinal` évite « pourquoi..pdf ».
- Un mot sans accent dans un `**gras**` devient invisible aux regex après conversion : le contrôle
  se fait avant conversion.
- Un chiffre en gras était invisible au contrôle de source : les chiffres gras Unicode sont reconnus.
- Une image de 480 px faisait déborder les pages checklist/comparaison : `.image-slot` est à
  380 px, et `validerEspacementReel` attrape le reste.
- Nombre coupé en fin de ligne (« 1 / 000 $ », « 3 / mois », « crédits / API ») : mettre une espace
  insécable (U+00A0) dans le JSON entre le nombre et son unité, puis rerendre.
- LinkedIn ne permet ni d'ajouter un PDF à un post déjà publié, ni de le remplacer : seul le texte se
  modifie. « Ajoute un carrousel à ce post » = nouveau post. Une faute vue après coup oblige à
  supprimer et republier, donc à demander à Julien.
- LinkedIn gèle parfois le lecteur multi-pages dans le navigateur piloté : inspecter les PNG
  locaux plutôt que le rendu LinkedIn.

## Annexes, à lire seulement pour modifier la skill ou retrouver une décision

- [references/historique.md](references/historique.md) : ancien corps complet (refonte des
  modèles, corrections du 24 et 25/09, audits adversariaux, publications réelles, décisions).
- [references/evals.md](references/evals.md) : cas de test à rejouer après une modification.
- [references/plan-accent-hook-18-09-2026.md](references/plan-accent-hook-18-09-2026.md) : plan
  de l'accent coloré du hook.
- [../../references/linkedin-carrousel-historique.md](../../references/linkedin-carrousel-historique.md) :
  tests de publication, échecs techniques (suppression des anciens carrousels non résolue).
- `a-publier/README.md` : journal des tentatives de publication par Composio (septembre 2026).
