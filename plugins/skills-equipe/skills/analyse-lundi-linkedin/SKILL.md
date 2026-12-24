---
name: analyse-lundi-linkedin
disable-model-invocation: true
description: >
  Analyse hebdomadaire des comptes LinkedIn Claude Agency et Claude Partners : relevé des
  chiffres, médianes par format (texte, image, carrousel) calculées par script, rapport à forme
  fixe, contrôle des créneaux du calendrier contre la file de publication. Pour « analyse du lundi »,
  « lance l'analyse LinkedIn », « où en est le test des formats », « vérifie les créneaux du
  calendrier ». Pas pour un compte client. Activation manuelle : sur
  demande explicite uniquement.
---

# Analyse du lundi LinkedIn

> **Un seul compte actif : `julien-agency`.** `julien-partners` est retiré depuis le 04/12/2026 (profil fermé définitivement par LinkedIn, refusé par le workflow 38) : ses sections du rapport ne montrent plus que l'historique.

Sommaire : Où sont les choses · Procédure du lundi · Point d'objectif ponctuel ·
Calculs faits en code · Forme du rapport · Pièges. Cas de test : [references/evals.md](references/evals.md).

Une procédure qui revient chaque lundi. Les calculs sont faits par les scripts, jamais « à la main »
et jamais de tête. Lecture seule : rien n'est écrit dans l'outil de publication.

**Publication et relevé par n8n** (Buffer est résilié) : toute publication passe par le n8n du VPS
(n8n.claudeagency.fr). Publication : workflow 38 (table `publications_linkedin`). **Relevé : workflow 39**,
chaque lundi 07:30 : réactions, commentaires et abonnés des posts publiés par le 38 depuis 28 jours, dans la
table n8n `stats_linkedin` (GetAnyAPI). Détail : `../../references/publication-linkedin-n8n.md`.
**Limites** : ni impressions ni taux d'engagement (aucune source automatique : notre accès à l'API
LinkedIn n'a que le droit d'écrire) ; les posts faits hors du workflow 38 ne sont pas relevés. Par défaut, les impressions
restent vides et le rapport le dit. Si Julien les demande, elles se lisent à la main avec Claude in Chrome : profil > « Analytics & tools » > onglet « Posts », tableau « Most recent
posts performance » (« Show all posts » : posts créés dans la période choisie, totaux à vie ; en déploiement au 24/12/2026), sinon sous
chaque post (`get_page_text` : « N impressions »). Les reporter dans la colonne `impressions` du CSV du jour, avant l'étape 3,
sur toutes ses lignes : le relevé le plus récent remplace la ligne entière, une case vide efface donc le chiffre du lundi d'avant.
Ne jamais inventer un chiffre.
La table se convertit au format `releve-buffer-AAAA-MM-JJ.csv`
([references/releve-buffer.md](references/releve-buffer.md)) par `scripts/releve-depuis-n8n.mjs` (étape 2).

**Voie courte** : pour une simple question sur la semaine passée, lire le rapport de l'agent de Cadence (lundi
05:40, compte agency, une dizaine de posts) : table n8n `cadence_reglages` (`wxshEwBYa9Qu9Y59`, projet
`2MVl33qcS1OYz0eZ`), clé `agents_analyse_lundi`, si son champ `lundi` est le dernier lundi. Ses commentaires
comptent encore le nôtre. « Analyse du lundi », test des formats, créneaux : la procédure ci-dessous.

Indicateurs retenus, et eux seuls : impressions, réactions, commentaires, taux d'engagement.

## Où sont les choses

- Scripts de cette skill : `scripts/` (dossier du clone `marketplace-equipe`). Tests : `npm test`.
- Données du test (dépôt privé des livrables) : `linkedin/test-formats-2026-10/` dans
  `livrables-Claude-Agency` (variable `LIVRABLES_DIR` pour un autre emplacement) :
  `methode-comparaison.md` (méthode en vigueur), `PROTOCOLE.md` (ancien protocole), `plan-config.json`, `calendrier.json`, `calendrier.md`, `file-attente-buffer.txt`,
  `releve-buffer-AAAA-MM-JJ.csv`, `analyses/`.

## Procédure du lundi (dans l'ordre)

Après l'étape 1 et sans impressions à reporter, les commandes des étapes 2 à 4 se lancent en un seul appel :
`node scripts/releve-depuis-n8n.mjs --entree api --tous && node scripts/analyse-lundi.mjs && node scripts/file-depuis-n8n.mjs --entree api && node scripts/verifier-creneaux.mjs; echo "code $?"`

1. `git pull` dans `livrables-Claude-Agency` et dans le clone `marketplace-equipe`. Lire `NOTES.md`.
2. **Relevé des chiffres** : `node scripts/releve-depuis-n8n.mjs --entree api --tous` lit les deux tables n8n en direct
   (lecture seule, clé `~/.ssh/n8n_api_key.txt` ou `N8N_API_KEY`) et écrit un `releve-buffer-<date>.csv` par
   relevé absent du dossier du test, lundis sautés compris, sans jamais écraser un relevé existant (`--date AAAA-MM-JJ` :
   un seul ; `--a-blanc` : voir le CSV). Il retire des commentaires le premier, posé par le workflow 38, et
   liste les posts publiés absents du relevé. Sans la clé : [references/releve-buffer.md](references/releve-buffer.md), « Sans la clé n8n ».
   « Dernier relevé de la table » antérieur au dernier lundi : le workflow 39 n'a pas tourné, le dire en tête du compte rendu
   avec la cause. D'abord la pause : clé `pauses` de `cadence_reglages`, routine `statistiques` (arrêtée depuis le 24/12/2026).
   Ne pas la lever sans l'accord de Julien.
   Impressions et taux vides : le signaler dans le rapport. Table vide : s'arrêter et le signaler. Dépôt des livrables : trouvé seul
   (`~/OneDrive/Documents/GitHub`, `~/Documents/GitHub`…, `../../lib/livrables.mjs`), sinon `LIVRABLES_DIR=<chemin>`.
3. **Lancer l'analyse** : `node scripts/analyse-lundi.mjs`
   - lit tous les relevés `releve-buffer-*.csv` du dossier du test (le plus récent l'emporte pour un même post,
     reconnu par son `id_buffer` : deux posts publiés à la même minute restent deux lignes), ou un seul avec
     `--buffer fichier.csv` ;
   - l'heure de référence est l'en-tête `Date` d'un serveur web (`n8n.claudeagency.fr`, abandon après 20 s), jamais l'horloge de la
     machine (Madagascar, UTC+3) ; à défaut, `--maintenant AAAA-MM-JJTHH:MM:SSZ` lu sur une source fiable ;
   - écrit `analyses/AAAA-MM-JJ-analyse.md` et `.json`.
   Options : `--date AAAA-MM-JJ` (le lundi analysé), `--a-blanc` (affiche posts et chiffres par compte, n'écrit
   rien), `--sortie dossier`, `--plan calendrier.json`.
4. **Contrôler le calendrier restant** : `node scripts/file-depuis-n8n.mjs --entree api` réécrit `file-attente-buffer.txt` (nom conservé) dans le
   dossier du test (`--a-blanc` pour voir sans écrire). Puis `node scripts/verifier-creneaux.mjs` — contre cette seule file (code de sortie 1 s'il reste un écart). Un créneau absent de la file est « manquant », un post de la file absent du
   calendrier est « hors plan » ; même compte et même début de texte = « ALERTE déplacé », avec l'ancien et le nouveau
   créneau. Rien n'est jamais reprogrammé.
5. Recopier dans la conversation : l'encadré « À retenir » du rapport, tel quel, les posts publiés absents du
   relevé (listés à l'étape 2 ; ceux de `partners` ne seront plus relevés, compte fermé), puis les points qui demandent une décision de Julien. Ne rien ajouter que le rapport ne contienne.
6. Mettre à jour `NOTES.md` (date, verdict, alertes), commiter en nommant les fichiers un par un.

Terminé quand : `releve-buffer-<date>.csv` et `analyses/<date>-analyse.md` et `.json` existent pour le lundi
analysé, le code de sortie de `verifier-creneaux.mjs` est noté, « À retenir » est recopié et `NOTES.md` est commité. Seule fin anticipée : la table vide de l'étape 2.
Pas de relevé ce lundi (pause ou panne) : finir quand même sur le dernier relevé, sa date dite en tête, sans CSV du jour.

## Point d'objectif ponctuel

`node scripts/objectif-julien.mjs` calcule la médiane des impressions d'un compte sur une période contre un
seuil et une référence (options `--compte --du --au --seuil --reference`, `--a-blanc`) et écrit
`analyses/<date>-objectif-julien-<compte>.md` et `.json`. Le verdict ne porte que sur les posts mûrs (48 h).
Le point du 28/10/2026 et ses chiffres : [references/objectif-2026-10-28.md](references/objectif-2026-10-28.md).

## Calculs faits en code

La méthode suit le calendrier (`methodeDuPlan`, `scripts/lib/lundi.mjs`) :

- **Méthode d'octobre** (`methode-comparaison.md`, 05/10/2026), dès que `calendrier.json` a des créneaux image de
  comparaison (ou `meta.methode: "formats"`) : texte, image et carrousel, sur les seuls créneaux
  `comparaison: true` mûrs. Par format : taux d'engagement calculé (réactions + commentaires) / impressions
  (médiane, min, max), impressions, réactions et commentaires médians, posts à zéro. Un format ne bat le texte que
  si taux médian, impressions médianes ET part de posts à zéro sont meilleurs (`deciderFormats`) ; avant la fin
  du test, verdict « provisoire » et simple indication.
- **Ancien protocole** (`PROTOCOLE.md`), sinon : géré par `methodeDuPlan` (`decider`, constante `REGLES`).

Dans les deux cas : un post entre dans les médianes 48 h après sa publication ; conversion de l'heure relevée
en UTC et en heure de Paris. Changer une règle = changer la méthode écrite en même temps, et le dire à Julien.

## Forme du rapport (toujours la même)

1. À retenir (verdict, avancement, semaine écoulée, alertes) · 2. Semaine écoulée, tous formats ·
3. Test des formats par compte (si commencé) · 4. Week-end, à part · 5. Historique par format ·
6. Détail des posts du test · 7. Hors plan · 8. Écarts au plan · 9. Limites.

## Pièges

- Ne jamais lire l'heure sur l'horloge de la machine pour dire qu'un post est « en retard » (voir `CLAUDE.md` du dépôt).
- Anciens relevés Buffer : heure en **Europe/Minsk** (UTC+3), recopiée telle quelle, le script convertit.
- Les statistiques LinkedIn se mettent à jour avec retard : un post envoyé peut manquer pendant plus d'un jour. Jamais de chiffre
  inventé pour le combler ; le signaler et le relever au lundi suivant.
- Le lundi matin, les chiffres du week-end et de la veille sont incomplets : le rapport les marque « non mûrs ».
- Notre premier commentaire compte dans LinkedIn (43 posts sur 44 au 21/12/2026) : sans le retrait de l'étape 2, aucun post n'est
  jamais « à zéro ».
- Passé 48 h, un post monte encore : réactions 27 → 50 au total en une semaine sur 16 posts de 2 à 7 jours, dont 7 ont bougé (14 au 21/12/2026),
  impressions à 48 h : 50 à 73 % du total final (Metricool, ContentIn, 2026). Ne pas classer un post de 2 jours contre un post d'une semaine.
- Le format « texte » mêle deux types de posts : au relevé du 21/12/2026, 28,5 réactions médianes pour 14 annonces de mission,
  0 pour les 18 autres textes (et 0 pour les 12 images, dont 3 annonces). Hors test, ne pas en tirer de conclusion sur le format.
- Une médiane sur 8 posts bouge avec un seul post viral, sur 4 carrousels encore plus : ne jamais annoncer un
  gagnant avant la fin du test ni sans les trois mesures de la méthode (taux, impressions, posts à zéro).
- Le week-end ne fait jamais partie du test ; ses posts sont listés à part, sans règle tirée.
- `calendrier.json` s'arrête au 01/11/2026 : `verifier-creneaux.mjs` affiche « Calendrier terminé », classe chaque post à
  venir « hors plan » et sort en code 1 (code 0 si la file est vide). Donner ce résultat à Julien avec la ligne « Calendrier terminé ».
- Buffer (résilié) et Zernio (abandonné) ne servent plus de source, même en secours.
