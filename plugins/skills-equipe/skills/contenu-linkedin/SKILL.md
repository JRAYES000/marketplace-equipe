---
name: contenu-linkedin
description: "Écrit, réécrit ou audite le fond d'un post LinkedIn de Julien. À utiliser pour « écris un post LinkedIn », « relis ce post », « trouve un hook ». Objectif du post, hook choisi parmi 20 formules, règles de portée 2026, angle du post d'offre, passe humanizer, script de contrôle. Compte actif : AI Skills Agency. La forme (gras, accroche, emojis, lecture) suit linkedin-mise-en-forme. Ne publie pas. Pas pour une annonce de mission (annonce-mission-linkedin), un commentaire, un carrousel ni une veille (skills linkedin-* dédiées)."
---

# Contenu LinkedIn

**Compte actif : AI Skills Agency (`julien-rayes`), ex-Claude Agency.** L'ancien compte
Claude Partners est fermé depuis le 04/12/2026 : ne rien écrire ni programmer pour lui.
Ses mesures restent valables.
Les règles de portée sont des corrélations, pas des garanties.

Sommaire : Déroulé · 1. Fond · 2. Règles dures · 3. Forme · 4. Post d'offre ·
Contrôle par script · Ce que la skill ne fait pas · Références.

## Déroulé

1. **Fait réel et objectif d'abord.** Le post part d'un fait que Julien a donné ou
   qui a une source. Déduire ce qu'il doit rapporter (commentaires, republications,
   likes ou enregistrements), prendre 2-3 formules dans `references/formules-hooks.md`
   (table « choix par objectif »), puis trancher selon le sujet.
2. **Rédiger le fond** selon les sections 1 et 2. `references/algorithme-2026.md` se
   lit seulement si la question porte sur la portée : format, longueur, lien,
   créneau, fréquence, ou post qui a peu marché.
3. **Appliquer la forme** : section 3.
4. **Passe humanizer** : charger la skill `humanizer` (jeu de règles français
   F1 à F10). Le gras et les emojis de linkedin-mise-en-forme priment sur ses
   §15 et §18.
5. **Passer les deux scripts** et montrer leur sortie brute avec le brouillon.

Charger `linkedin-mise-en-forme`, `humanizer` et `formules-hooks.md` dans un même
message. Pour relire un post déjà écrit, sauter l'étape 1 et
`formules-hooks.md`, sauf si l'accroche est à refaire.

## 1. Fond — ce que dit l'algorithme 2026

- **Un détail concret et une expérience vécue, les deux.** Sans eux, la portée baisse
  nettement depuis fin juillet 2026. LinkedIn dit chercher un point de vue propre,
  pas un texte générique.
- **Jamais de vécu inventé.** Un « je » raconte un fait que Julien a vraiment vécu.
  S'il manque, livrer quand même un post complet et collable, sans « je », puis le lui
  demander en une ligne : laisser l'échec du script sur ce point, le dire, et ne pas
  programmer (question 4 de la grille du dépôt des livrables).
- **Cas client : écrire le gain en clair** (« il récupère plus de 5 heures par
  semaine »), pas seulement l'avant et l'après. Finir sur ce gain ou sur un geste que le
  lecteur peut faire seul, jamais sur un calcul théorique, une réserve sur l'offre ou une
  note de méthode. La ligne « Source » tient en dix mots.
- Hook dans les **140 premiers caractères** (seuil mobile du « ... voir plus »).
  Ouvrir sur un chiffre, une affirmation ou une scène plutôt que sur une question.
- Longueur : 3 000 caractères au plus, sans fourchette imposée
  (linkedin-mise-en-forme) ; retours à la ligne toutes les 1-2 phrases.
- 0-2 hashtags, en fin de post.
- **Aucun lien dans le corps, post d'offre compris** : il va en premier
  commentaire (linkedin-mise-en-forme, §0 règle 5). On peut écrire « le lien est en
  commentaire ».
- Au moins 1 chiffre précis, 1 entité nommée et 1 détail concret à la première
  personne par tranche de 100 mots.
- Varier fortement la longueur des phrases.
- Un moment de vulnérabilité réelle ou d'enjeu concret.

## 2. Règles dures

- Ne pas présenter LinkedIn comme inférieur dans un post LinkedIn.
- Une seule mention du produit au maximum, en conclusion naturelle, pas en pitch.
- Refuser : première ligne en majuscules, listes « règle de trois » sans preuves,
  clôture d'appât recyclée (« taguez quelqu'un »), ouverture d'annonce
  (« ravi d'annoncer »).
- **Ne jamais demander de commentaire** : ni « Commente MOT-CLÉ », ni « dis-moi en
  commentaire ». Ces posts ont perdu jusqu'à la moitié de leur portée depuis le
  27/07/2026. Une vraie question finale ne coûte rien, mais jamais par réflexe.
  Seule exception : le bloc final des annonces de mission (Julien, 16/12/2026).
- **Aucun chiffre inventé** : un chiffre contesté en commentaire coûte plus que
  le post ne rapporte.

## 3. Forme

Charger **linkedin-mise-en-forme** (même paquet) : elle fait foi pour
l'accroche, le gras, les blocs, les emojis, la longueur, le lien (Julien, 21/11/2026)
et le niveau de lecture.

## 4. Le post d'offre

Une annonce de mission suit `annonce-mission-linkedin`, structure imposée. Cette skill
ne se charge pas seule : si Julien demande une annonce sans la lancer, lire son
`SKILL.md`, dans le dossier voisin de linkedin-mise-en-forme. Cette section sert aux
autres offres.

Le seul post viral (Claude Partners, 52 701 impressions contre ~1 000 pour les
autres) était une offre de mission. Le gabarit donne le plancher, pas la
viralité. Ce qui a fait la différence :

1. Viser un métier nombreux, hors du numérique, peu servi par les offres IA.
2. Distanciel ou Paris ; une mission sur site en région tombe entre 0 et 6.
3. Objectif enregistrement et envoi en privé, pas like.
4. Le prix en gras dans la première ligne : mission, durée, lieu, TJM.
5. Des conditions complètes : durée, jours par semaine, lieu, démarrage, rémunération.
6. Une phrase qui désamorce la peur de l'IA.
7. Des livrables concrets en puces et un seul appel à l'action : le lien va en
   premier commentaire, le post dit « le lien est en commentaire ».
8. Ne pas solliciter les commentaires « Intéressé » : ils viennent seuls.

**Pour chaque nouveau post** : à qui est-il utile, au point qu'on l'enregistre
ou qu'on l'envoie à quelqu'un ? « À personne en particulier » : il ne partira
pas. Chiffres et comparaison des sept offres : `references/post-offre.md`.

## Contrôle par script

Dans le même appel que le `verif-post.mjs` de linkedin-mise-en-forme : même nom,
contrôles complémentaires ; les séparer par `;`, car un échec sort en code 1. Le gras
s'accepte en `**markdown**` ou en Unicode.

```bash
node "<base>/scripts/verif-post.mjs" verif "C:/chemin/vers/brouillon.txt"
```

`<base>` est le **Base directory** annoncé au chargement de la skill, passé à
node en forme `C:/Users/...` (node ne résout pas `/c/Users/...`).

Vingt critères mesurés, sortie en code 1 si l'un échoue :

- **Forme** : hook 140 · longueur 3 000 au plus · 6 emojis au plus · emojis en
  tête de ligne · présence de gras · 4 passages en gras au plus · hook pas
  entièrement en gras · aucun accent resté en maigre dans un gras · paragraphes
  de 3 lignes au plus.
- **Lisibilité** : aucune phrase > 20 mots · moyenne ≤ 14 mots (viser 12) · aucun mot de
  15 lettres ou plus.
- **Anti-IA** : typographie (apostrophe courbe, guillemets, points de suspension,
  tirets cadratins) · douze expressions de la liste noire.
- **Fond** : ≥ 1 chiffre par 100 mots · au moins une entité nommée · un détail à
  la première personne · 0-2 hashtags en fin de post · clôture non interdite
  (« Commente MOT-CLÉ » compris) · aucun lien dans le corps.

Corriger, relancer, deux passes au plus. **Montrer la sortie brute à Julien avec
le brouillon** : pas de « contrôles passés » sans elle.

Pièges de lecture du rapport :

- Les nombres en toutes lettres ne comptent pas : « 30 secondes » passe,
  « trente secondes » échoue. Sur LinkedIn, c'est le chiffre qui arrête le défilement.
- L'entité nommée est une heuristique (mot capitalisé hors début de phrase) :
  ajouter le nom de l'outil, de l'entreprise ou de la personne en cause.

À relire à la main, le script ne le mesure pas : chaque chiffre a une source que
Julien pourrait citer en commentaire ; le post a son moment de vulnérabilité ou d'enjeu
concret ; la clôture est une question précise ancrée dans l'expérience, ou un
atterrissage net.

## Ce que cette skill ne fait pas

Elle ne publie pas. Où déposer le brouillon et comment le programmer : dernière section
de linkedin-mise-en-forme. Publication à la main depuis Chrome piloté, si Julien la
demande : pièges de l'envoi d'image dans le `CLAUDE.md` de CLAUDEAGENCY.

## Références

- `references/formules-hooks.md` — les 20 squelettes F1-F20, objectif et repère d'engagement
- `references/algorithme-2026.md` — portée 2026, chiffres datés et sourcés : formats, longueur, lien, créneau, fréquence
- `references/post-offre.md` — étude du post d'offre et mesure des accroches du 18/10/2026
- `references/reponses-commentaires.md` — répondre sous un post de Julien
- Forme : la skill `linkedin-mise-en-forme` ; passe anti-IA : la skill `humanizer`
