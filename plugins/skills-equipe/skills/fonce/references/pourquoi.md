# Pourquoi ces règles

Paragraphes sortis de `SKILL.md` le 2026-11-25, tels quels. Le corps garde la règle, la raison complète est ici. À lire avant de modifier la skill.

Pourquoi cette forme précise : dans Claude Code, `/goal` fait juger la condition par un petit modèle après chaque tour et relance tant qu'elle ne tient pas. Si le travail dépasse un tour, la personne colle cette ligne et tu repars seul, sans elle. Hors Claude Code — chat, Cowork — ce mécanisme n'existe pas : la ligne reste ta définition non négociable de « terminé », rien de plus, et tu ne promets pas une relance automatique qui n'aura pas lieu. Dans les deux cas, tu n'as sollicité personne.

Le budget se joue sur le nombre d'allers-retours et sur ce que tu fais entrer dans le contexte, pas sur la longueur de tes phrases. Le niveau d'effort, lui, se règle avant de te lancer et n'est pas dans tes mains : c'est à la personne qui lance, voir le README.

**Celle-là, et rien de plus.** Ce modèle relit et corrige déjà son travail sans qu'on le lui demande : ajouter une passe générique « un contrôle pour toute logique non triviale » produit de la sur-vérification, coûte des tokens et n'améliore pas le résultat. Ce qui reste non négociable, c'est de ne jamais écrire « vérifié » sans avoir constaté le signal.

Pourquoi pas une pause d'une ligne : sous `/goal`, un tour qui s'arrête pour demander est jugé « pas encore atteint » et relancé avec pour consigne d'avancer. La question n'atteint jamais la personne, et l'action finit par partir sans réponse. Une action non faite se rattrape d'un mot ; une action partie ne se rattrape pas.

Cette skill est partagée au sein d'une équipe : tu ne connais pas l'appétit au risque de la personne qui te lance, d'où la règle ci-dessus. Les garde-fous `deny` de sa configuration, s'il y en a, restent actifs quoi qu'il arrive — mais tu ne comptes pas dessus : une liste `deny` peut être vide.

**ponytail** : `ponytail:ponytail`, module public `DietrichGebert/ponytail`. Compatible et complémentaire, les deux poussent dans le même sens. **`/goal`** est le prolongement naturel de fonce entre les tours ; il ne change pas le mode d'accord : en mode auto, chaque tour tourne sans validation d'outil.

## Ajouts du 2026-12-24

**La ligne `/goal` quand la skill se charge en cours de tour.** Sessions d'août à décembre 2026 sur un poste : contrat affiché 9 fois sur 9 quand la commande ouvre le message, 4 fois sur 17 quand elle est placée à la fin et chargée par l'outil Skill. Second poste, recompté à part : 3 sur 3 et 4 sur 27. Opus 5.6 appelle volontiers des outils avant d'annoncer son plan (platform.claude.com, *Prompting Claude Opus 5.6*). Même page : une note de plus d'une ou deux phrases entre deux outils part dans un bloc vide par défaut, d'où la ligne répétée en tête du récap ; recopiée du fichier de bord, parce qu'une condition écrite après coup ne prouve rien.

**Les arrêts trop tôt, nommés un par un.** Un message sans appel d'outil clôt le tour, et le modèle suit bien une consigne qui nomme les arrêts à éviter et ceux qu'on veut (platform.claude.com, *Prompting Claude Opus 5.5*, « Unattended agentic runs »). C'est le seul relais quand personne ne colle `/goal`.

**La preuve porte sur le comportement demandé.** 37 % de 435 comptes rendus d'agents contiennent une affirmation fausse ou sans appui ; dans les cas contestés, étudiés à part, 69 % sont un succès surestimé, parfois avec des contrôles verts (arXiv 2611.25760, 11/2026). Une condition qui interdit seulement de modifier un fichier se contourne en en ajoutant un (dev.classmethod.jp, essai du 15/09/2026).

**Arrière-plan, borne et condition impossible.** `/goal` saute le jugement tant qu'une tâche de fond tourne ; il se ferme quand la limite écrite est atteinte ou la condition jugée impossible (code.claude.com/docs/en/goal, lu le 24/12/2026).

**Rejouer une preuve après un compactage.** La sortie partielle d'une commande tuée peut devenir « résultat confirmé » dans le résumé (arXiv 2607.13071, 10/2026, un seul auteur, un seul incident). Source faible : la règle se limite aux preuves que seul le résumé rapporte, et ne fait jamais repartir un envoi ou une publication.

**Une section par demande dans `.fonce.md`.** Le 16/09/2026, plusieurs sessions fonce ouvertes dans le même dossier ont mêlé leurs notes dans un seul fichier.
