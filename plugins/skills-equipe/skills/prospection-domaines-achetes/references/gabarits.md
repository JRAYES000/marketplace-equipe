# Les variantes du premier e-mail

Le texte exact vit dans `scripts/mails.py` (constantes `A`, `B`, `C`, `D`, `SUBJECT`, `END`). La variante D,
ajoutée le 18/12/2026, est décrite en fin de page. Cette page
dit ce que chaque variante vend et ce qui ne se modifie pas sans Julien.

| Variante | Service | Ouverture | Question finale |
|---|---|---|---|
| A | Référencement dans les IA (SEO/GEO) | Quand un client demande à ChatGPT "…", l'IA ne cite que quelques noms. Et X n'en fait sans doute pas encore partie. | Je vous envoie ce que ChatGPT répond à cette question ? |
| B | Publicité Google Ads et Meta Ads, par la douleur | J'ai lu <domaine> : <fait>. Pourtant, quelqu'un qui tape "…" sur Google a peu de chances de vous trouver. | Je vous envoie ce que je lancerais en premier pour <domaine> ? |
| C | Agents IA de prospection LinkedIn et Instagram | Je viens de lire <domaine> : <fait>. Puis « Ceux qui pourraient vous envoyer <demande> suivent déjà vos concurrents ». | Je vous envoie les concurrents chez qui j'irais chercher vos premiers clients ? |

La formation à Claude a été écartée : ces structures ont un ou deux salariés.

## Phrases dictées ou validées par Julien (17/12/2026)

À garder mot pour mot :

- « Nos consultants experts SEO/GEO et formés à Claude Code reprennent les sites pour que
  ChatGPT, Claude et Gemini les citent. »
- « si vous n'êtes pas mentionné par les moteurs de recherche IA, vous ne payez rien »
- « La plupart des agences SEO facturent leur temps, qu'elles obtiennent des résultats ou non. On
  appelle cela un engagement de moyens. Personnellement, j'appelle cela de l'escroquerie. »
- « Ici, le risque est entièrement de notre côté. Vous ne payez que ce que vous gagnez. »
- La preuve, retirée des trois variantes le 18/12/2026 (voir plus bas) : « Je dirige aussi École Naturo, un organisme de formation qui a dépassé un million
  d'euros de chiffre d'affaires en un an grâce à ses automatisations IA. »

## Variante B refaite le 17/12/2026 (demande de Julien)

L'ancienne B vendait une IA qui répond aux demandes du site. Julien l'a remplacée : la douleur
est le manque de clients et le manque de compétences pour faire venir des visiteurs.

- Ordre imposé : la douleur (site invisible, référencement naturel lent, publicité chère et
  budget perdu quand on ne la maîtrise pas), puis la présentation, puis l'offre.
- Sa preuve était propre à B jusqu'au 18/12/2026 (retirée depuis) : le million d'euros d'École Naturo « avec ses
  campagnes Google Ads et Meta Ads ». A et C gardent « grâce à ses automatisations IA ».
- Mots de Julien gardés : « six mois, au mieux », « de plus en plus cher », « on
  crame son budget pour rien », « experts SEA et formés à Claude Code », « de A à Z », « nous ne
  sommes pas payés ».
- Ajout de Claude, à faire confirmer : « Vous ne réglez que le budget versé à Google et Meta, que
  vous fixez. » Sans elle, la promesse laisse croire que la publicité est gratuite.
- Objet : constante `SUBJECT` de `mails.py` (voir la passe de persuasion plus bas).
- Depuis la refonte de C, les trois variantes vendent trois services distincts.

## Variante C refaite le 17/12/2026 (deux demandes de Julien le même jour)

L'ancienne C vendait la publicité Google. Un premier essai l'a tournée vers des agents IA pour
l'administratif et la comptabilité. Julien l'a écarté le jour même : la douleur passe après la
recherche de clients. Version retenue : des agents IA de prospection sur LinkedIn et Instagram,
développés par Claude Agency, qui vont chercher les clients chez les concurrents.

- La douleur vient de l'enquête du Portail Auto-Entrepreneur (septembre 2025) : la recherche de
  clients et la visibilité sont citées « bien avant la comptabilité ou la facturation ». Le mail
  ne donne aucun chiffre.
- « Ceux qui pourraient vous envoyer … suivent déjà vos concurrents » est une supposition, pas un fait vérifié site par site.
- Promesse : « si ces agents ne vous amènent pas de demandes de clients, vous ne payez rien ».
- Le mail ne détaille pas la méthode.
- Si une variante sur l'administratif revient : ne jamais écrire que des agents « tiennent » la
  comptabilité (réservé aux experts-comptables, dit de mémoire, à faire confirmer).

## Passe humanizer du 17/12/2026 (demande de Julien : « moins mail de prospection généré par l'IA »)

Ce qui a été retiré, et qu'il ne faut pas remettre :

- La liste « Ce que vous recevez : » à puces dont chaque ligne commence en gras. C'était la marque
  la plus visible d'un mail de gabarit. L'offre tient en une phrase.
- Le gras : deux passages par mail (la preuve chiffrée, « Vous ne payez qu'au résultat »), au lieu
  de quatre ou cinq. L'accroche personnalisée n'est plus en gras.
- « Un "oui" suffit. » après la question : une formule de séquence. La question se suffit.
- « tout juste en ligne » : remplacé par « Je viens de lire <domaine> : », vrai seulement si le
  site est relu le jour de l'envoi (étape 3).
- La ligne légale au ton administratif. Elle dit maintenant : « J'ai trouvé votre adresse dans le
  registre public des .fr. Si ça vous dérange, répondez "stop" et je la supprime. »

## Passe de persuasion du 17/12/2026 (demande de Julien, trois relecteurs)

Julien a demandé des mails « irrésistibles » : aversion à la perte, peur de laisser le marché aux
concurrents, inversion du risque. Un relecteur par variante a critiqué puis réécrit.

Ce qui a été ajouté, et qui porte la perte dans chaque variante :

- A : « l'IA ne cite que quelques noms. Et X n'en fait sans doute pas encore partie. » puis « Si
  un concurrent y figure sans vous, c'est lui qu'on contacte. » Le gras est passé sur la phrase
  dictée « Si vous n'êtes pas mentionné par les moteurs de recherche IA, vous ne payez rien ».
- B : la question du client (champ `q`) prouve l'invisibilité, puis « D'ici là, vos clients vont
  chez ceux qui apparaissent déjà. » Objet : « Votre site neuf, vos clients ailleurs ».
- C : « Tant que personne ne va les chercher, c'est à eux qu'ils s'adressent. » et « Si un
  concurrent s'équipe avant vous, ce sont vos futurs clients qu'il ira chercher. » Objet : « Vos
  futurs clients suivent vos concurrents ».
- La question finale est une offre directe (« Je vous envoie… ? ») dans les trois.

Limites tenues, à ne pas franchir à la prochaine réécriture :

- Tout ce qui touche aux concurrents reste général ou au conditionnel : on ne sait rien des
  concurrents réels d'un prospect.
- Ni échéance, ni nombre de places, ni statistique sans source. Ni « votre activité va mourir » :
  la menace d'un inconnu se fait signaler comme spam.
- Les mots de Julien « six mois, au mieux » et « de plus en plus cher » sont restés dans B, contre
  l'avis du relecteur (délai et tendance sans source).

Objections des relecteurs laissées à Julien :

- Dans A, « escroquerie » vise des agences que le lecteur n'a jamais payées, et peut être lu
  comme du dénigrement. « Vous ne payez que ce que vous gagnez » peut se lire comme une
  commission sur le chiffre d'affaires.
- La preuve École Naturo (formation) ne prouve rien sur la citation par ChatGPT ni sur la
  prospection : elle prend une trentaine de mots dans chaque mail.
- A gagnerait à affirmer « ChatGPT ne vous cite pas » : possible seulement si la question est
  posée à ChatGPT pour chaque ligne avant l'envoi.

## Forme

- Une idée par paragraphe, phrases de longueur inégale, une opinion assumée par mail (A :
  « j'appelle cela de l'escroquerie » ; B : « on crame son budget pour rien »).
- Typographie de mail tapé à la main : apostrophes et guillemets droits, pas d'espace insécable,
  pas de tiret long, pas de points de suspension en caractère unique.
- Pas de lien. La signature « Julien Rayes / Claude Agency » est ajoutée au chargement Warmbly,
  avant la ligne « stop ».
- Longueur mesurée le 18/12 sur le lot Test 2, sans la phrase de présentation : A 157 à 165 mots, B 150 à 158, C 134 à 141 (plafond du script : 167 ; le 17/12, avec la phrase : A 192 à 200, B 187 à 197, C 169 à 175, plafond 200). A reste
  au-dessus des 125 mots qui obtiennent le plus de réponses à froid : ses phrases dictées font à
  elles seules une centaine de mots. Si un lot déçoit, c'est la première chose à couper, avec
  l'accord de Julien.

## Ce qui reste ouvert

- Le résultat qui déclenche le paiement et le prix ne sont pas définis. Ne rien chiffrer dans un
  e-mail ni dans une réponse à un prospect sans Julien.
- Aucun test ne dit si un site est déjà cité par ChatGPT : l'accroche dit
  « n'en fait sans doute pas encore partie ».

## Phrase de présentation retirée le 18/12/2026 (demande de Julien)

« Je suis Julien Rayes, de Claude Agency. Je dirige aussi École Naturo, un organisme de formation
qui a dépassé un million d'euros de chiffre d'affaires en un an [...] » : Julien ne la juge pas
nécessaire. Elle est sortie des trois variantes. La signature ajoutée par Warmbly dit qui écrit.

- Le lot Test 1 est parti avec la phrase, le lot Test 2 sans : un écart entre les deux lots ne
  se lit pas comme un écart entre deux journées de domaines.
- Chaque mail n'a plus qu'un passage en gras (la promesse de paiement au résultat).
- Le plafond du script passe de 200 à 167 mots, pour laisser la même place aux champs de la ligne.

## Accroche frontale et mails raccourcis, le 18/12/2026 (demande de Julien)

Julien trouvait le style encore trop « rédigé par l'IA » : inutile d'ouvrir en disant qu'on a lu
le site. Il veut une première phrase qui interrompt, sur un ton un peu familier et agressif. Son
exemple : « Quelqu'un qui tape "coach sportif à Mouans-Sartoux" sur Google n'a aucune chance de
vous trouver. J'ai regardé votre site web. »

Ses quatre choix :

- Accroche frontale, affirmée sans nuance : A « Tapez "..." dans ChatGPT. Il cite trois noms.
  Pas [nom]. », B « Quelqu'un qui tape "..." sur Google n'a aucune chance de vous trouver. »,
  C « Vos futurs clients suivent déjà vos concurrents sur Instagram et LinkedIn. Pas vous. ».
- Ces affirmations ne sont vérifiées pour aucune ligne. Julien l'assume : un site de quelques
  jours n'est presque jamais cité ni classé. Un prospect déjà visible recevra une phrase fausse.
- Vouvoiement gardé, phrases sèches. Pas de tutoiement.
- Tout le corps repris au même ton, objets B et C refaits (« Google ne vous connaît pas »,
  « Vos clients sont chez vos concurrents »), 100 à 125 mots visés.

« Ici, le risque est entièrement de notre côté. » est revenu dans A le 18/12 à la demande de
Julien. Ce qui reste sorti, à remettre s'il le redemande : « Vous ne payez que ce que vous
gagnez. » (A), « On appelle cela un
engagement de moyens » (A), « de A à Z » (B), le rappel du budget versé à Google et Meta (B).

Longueur mesurée le 18/12 sur le lot Test 2 : A 125 à 133 mots, B 116 à 124, C 117 à 124
(plafond du script : 135).

## Post-scriptum sur les formations, le 18/12/2026 (demande de Julien)

Julien veut mettre en avant le financement des formations, « différenciant fort ». Sa phrase :
« Nous avons aussi des formations pour maîtriser les outils d'IA, prises en charge par l'État
(OPCO, France Travail, Régions, ...) », en PS, dernière phrase avant la signature.

Texte posé dans les trois variantes (constante `PS`) : « PS : nous avons aussi des formations pour
maîtriser les outils d'IA, finançables par un OPCO ou France Travail (organisme de formation :
Autonomia). »

Trois écarts avec sa phrase, tous tirés du `CLAUDE.md` de CLAUDEAGENCY, à lui de les lever :

- « finançables » et non « prises en charge » : le financement dépend d'un dossier, il n'est pas
  acquis.
- « par l'État » retiré : un OPCO est financé par les entreprises, pas par l'État.
- « Régions » et « ... » retirés : la règle du 16/12/2026 dit « finançable par France Travail ou
  un OPCO, rien d'autre », et des points de suspension laissent entendre le CPF.

Autonomia est nommée : en prospection à froid, l'OPCO ne se cite qu'avec l'organisme de formation.

Longueur mesurée le 18/12 sur le lot Test 2, PS compris : A 148 à 156 mots, B 139 à 147, C 140 à
147 (plafond du script : 160). Les mails repassent au-dessus des 125 mots visés le matin.

## Variante D, très courte, le 18/12/2026 (demande de Julien)

Julien a demandé une quatrième variante « très courte, en une ou deux phrases, qui va à l'essentiel »,
fondée sur quatre pages de conseils (Woodpecker, LeadsMonky, Zendesk, un fil LinkedIn). Quatre approches
lui ont été proposées ; il a retenu « quelque chose d'utile » (gabarit *something useful* de Zendesk,
objet court en minuscules et une seule demande de LeadsMonky), **sans PS**, à tester **dans Test 2**.
Aucune de ces sources ne donne un taux de réponse mesuré par gabarit : ce sont des usages, pas des preuves.

Texte (constante `D`, objet fixe « votre site dans ChatGPT ») :

> Bonjour,
>
> J'ai tapé "<q>" dans Google et dans ChatGPT : <domaine> n'apparaît dans aucun des deux.
>
> Je vous envoie les deux captures ?

Puis la signature et la ligne « stop », comme les autres. Ni gras, ni PS, ni offre, ni prix : la réponse
attendue est « oui », l'offre vient après.

Ce qui la distingue de A, B, C : ces trois-là affirment sans vérifier (choix assumé de Julien le 18/12).
D dit « j'ai tapé » et promet deux captures : c'est un fait daté, donc **vérifié pour chaque ligne**
avant d'écrire `verif_d` (procédure dans `SKILL.md`, étape 4). Une ligne trouvée dans la carte Google,
dans un annuaire à son nom ou citée par ChatGPT reste en A, B ou C.

Mesure du 18/12/2026 sur Test 2 (OpenSEO, France, ordinateur, première page) : 31 lignes sondées sur
Google, 22 absentes, 9 présentes (carte Google ou résultat à leur nom) ; 12 des 22 passées dans ChatGPT,
toutes absentes de la réponse. 11 lignes en D (4 venues de A, 4 de B, 3 de C) ; le lot devient
A 12, B 11, C 12, D 11. Longueur de D : 44 à 50 mots.

Limites à dire à Julien à chaque lot : « dans aucun des deux » repose sur la première page de Google et
sur une seule réponse de ChatGPT, qui varie d'une fois à l'autre ; qui répond « oui » attend deux
vraies captures, à refaire à la main ce jour-là.
