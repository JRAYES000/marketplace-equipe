# Pourquoi ces règles — preuves et sources

Sommaire : [Plancher de 4 questions, 29/12/2026](#plancher-de-4-questions-29122026) · [Relecture du 23/12/2026](#relecture-du-23122026) · [Questions de cadrage, 23/12/2026](#questions-de-cadrage-23122026) · [Mesures du 22/12/2026](#mesures-du-22122026) · [Calibrage Claude Opus 5.5](#calibrage-claude-opus-55) · [Calibrage Claude Opus 5](#calibrage-claude-opus-5) · [Ce qui est étayé](#ce-qui-est-étayé) · [Ce qui est réfuté](#ce-qui-est-réfuté) · [Ce qui reste une hypothèse](#ce-qui-reste-une-hypothèse) · [Réserves de portée](#réserves-de-portée) · [Sources](#sources)

## Plancher de 4 questions, 29/12/2026

1.19.0. Julien : la skill ne posait plus ses 4 à 12 questions. Confirmé dans ses sessions (PC du 29/12, hors `fonce`, `mesuré`) : 51 demandes sur 57 sans aucune question depuis la 1.17.0, contre 11 sur 31 en 1.13-1.14. Le passage à Opus 5.6 et la consigne « suites faites, pas proposées » (24/12) datent des mêmes jours : leur part n'est pas isolée.

- **Cause dans le texte** : « 4 à 12 » était devenu « jusqu'à 12 », « une ou deux suffisent souvent », et toute réponse devinable passait en hypothèse. Or ces questions servent aussi à vérifier la compréhension. Le plancher de 4 revient, le test du pari s'en va.
- **Consignes concurrentes** : l'`AskUserQuestion` de Claude Desktop dit de ne demander qu'en cas de blocage. La skill dit maintenant qu'elle passe devant.
- **Banc, avec cette description de l'outil et une demande dont presque tout se lit** (2 demandes × 3 passages) : 1, 0, 0, 0, 0, 0 question en 1.18.1 ; 4 à chaque passage en 1.19.0. Les bancs du 23/12, à l'outil décrit de façon neutre, donnaient 3 et n'avaient pas vu la panne : garder la vraie description dans le banc.
- **Chantier vaste, 1.20.0** (décision de Julien) : « jusqu'à 12 seulement » s'arrêtait à 8, 3 fois sur 3, sur un service en ligne à six livrables. Avec un seuil compté (trois gros livrables) : 12, 12, 12, et 12, 11, 12 sur une seconde demande. Sans la phrase « les pièces d'un même projet n'en font qu'un », un simple lancement montait à 12, 13 et 8 ; avec elle, 8, 8, 8.

## Relecture du 23/12/2026

1.18.0, relue avec la grille `writing-for-agents` : un sens à un seul endroit, les règles d'un même sujet côte à côte. Fond inchangé, sauf deux précisions.

- **Questions regroupées** sous un seul titre (combien, trier, ordonner, écrire). Un même paragraphe portait les quatre.
- **Deux questions inséparables se fondent en une** (montant × période). Banc « questions », trois passages : prix et durée posés à part, ou liés dans le même appel, 1 fois sur 3 en 1.17.0, 0 sur 6 ensuite. Une rédaction sans cette fusion donnait 2 sur 3, et un passage à 12 questions quand le texte ne disait plus « un axe distinct » : les deux formules restent.
- **Demande entièrement spécifiée** : le texte disait à la fois de suspendre le protocole et de cadrer. Il dit maintenant : aucune question, critères gardés. Comportement déjà bon avant (0 question et critères repris, 3 fois sur 3 dans les deux versions).
- **Répétitions retirées** : remplissage jusqu'à 12, compliments, « non vérifié ». Mode audit rangé avec les routes.

Après compactage : texte revenu entier, critères et clôture 3 fois sur 3, comme en 1.17.0.

## Questions de cadrage, 23/12/2026

Deux règles tirées de `grilling`, la skill derrière `grill-me` de Matt Pocock ([source](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md), version du 09/12/2026).

**Question dépendante à l'appel suivant.** `grilling` ne pose dans une série que les questions dont les préalables sont tranchés. Banc « questions », sujet flou, trois passages par version : le second appel s'appuie sur les réponses du premier (conditions des écoles pilotes, montant du forfait) 0 fois sur 3 en 1.16.0, 3 sur 3 en 1.17.0. Pas parfait : dans un passage sur trois, prix et durée partent encore ensemble. Portée modeste : 27 demandes sur 333 ont eu plus d'un appel (60 jours, un poste, `mesuré`).

**Trier avant d'envoyer** (retiré le 29/12/2026, voir plus haut). La doc de `grill-me` décrit le piège : répondre « d'accord » à tout sans rien décider. Sur 286 réponses à choix unique avec une option recommandée, 241 l'ont prise (84 %, `mesuré`, texte libre exclu). Une recommandation suivie n'était pas forcément évidente : le chiffre motive la règle, il ne la prouve pas. Tâche courante, trois passages : 4, 4, 4 questions en 1.16.0, 3, 3, 3 en 1.17.0. Sujet flou : 8 dans les deux versions, avec plus de faits que seul l'utilisateur connaît. Une première rédaction (« une réponse quasi certaine se prend aussi ») donnait 4, 3, 4 : trop vague, d'où le test du pari.

**Non repris de `grilling`** : questions sans plafond, attente d'une confirmation avant d'agir, un sous-agent par fait à chercher.

## Mesures du 22/12/2026

Sessions réelles de deux postes, du 22/10 au 22/12/2026, lues par script (`mesuré`, sauf mention contraire).

**La skill disparaissait au compactage.** Claude Code ne ramène après un compactage que les skills chargées par l'outil Skill, jamais un fichier lu avec `Read`. Chargée par l'outil, elle est revenue 75 fois sur 88 ; lue avec `Read`, depuis le verrou `disable-model-invocation` du 02/12, 0 fois sur 126. Après une perte, 5 % des grosses demandes finissent par un verdict, contre 13 % dans une conversation jamais compactée (Fisher, p = 0,01 ; périodes différentes, donc tendance). L'outil Skill accepte une skill verrouillée quand le message la cite avec sa barre oblique, même en fin de phrase mais sans ponctuation collée (Claude Code 2.1.353) : c'est la bonne route. Seuls les 5 000 premiers jetons d'une skill reviennent, 25 000 pour toutes ([doc](https://code.claude.com/docs/en/skills)) : `SKILL.md` revient entier à 15 150 caractères (`mesuré`, 23/12) ; au-delà, revérifier au banc.

**Banc du 22/12** (mini-projet Python, Opus 5.6, effort moyen, demande faite après `/compact` sans retaper la skill ; six passages par version, dont trois avec une copie de la liste de tâches de Claude Desktop), 1.15.0 puis 1.16.0 : skill revenue 0/6 puis 6/6 ; critères visibles avant la première modification 3/6 puis 6/6 ; clôture par verdicts 4/6 puis 6/6 ; même erreur corrigée dans le fichier jumeau 0/6 puis 6/6. En Opus 5.5, trois passages de la 1.16.0 : 3/3 partout. Petit échantillon : l'écart sur la skill revenue et le jumeau est franc, celui sur les critères et la clôture est une tendance.

**« L'utilisateur ne voit que tes messages et ce plan ».** Au tour où la skill vient d'être chargée, aucun message d'Opus 5.6 ne montre les critères avant la fin (0 sur 15), même avec la consigne en tête du fichier : ils restent dans sa réflexion, là où elle se lit. Ce qui passe par un outil sort toujours : liste de tâches de Claude Desktop (9 sur 9, lignes « Vérifier : … », Opus 5.6 et 5.5) et fichier de bord (3 sur 3 sur un gros chantier). D'où les deux endroits. En terminal, `TaskCreate` a remplacé `TodoWrite` et manque d'office sur les modèles 5.x ([doc](https://code.claude.com/docs/en/tools-reference), 24/12/2026) : là, seuls le message et le fichier de bord portent les critères.

**Fichier de bord à nom exact.** « Un fichier du projet », sans nom : écrit dans 40 gros travaux sur 344 (`estimé`, repéré au nom du fichier). `fonce`, qui impose `.fonce.md` : 8 sur 8. 41 résumés de compactage sur 133 ne citaient plus aucun critère, et le plan de l'application garde l'état des étapes, pas leur texte. Un fichier par session, parce que 59 % des sessions d'un poste tournaient en même temps qu'une autre dans le même dossier. Au banc, sur un chantier de huit étapes coupé par un compactage, le fichier est écrit puis relu en premier 3 fois sur 3 ; l'ancienne consigne donnait un `PLAN.md` à la racine, visible dans le projet et prêt à partir dans un commit.

**Suites directes.** 234 questions de fin « je fais X ? » relues une à une : 42 portaient sur du réversible, gratuit et interne, et ont reçu un oui (`estimé`, tri à la main). La règle « se propose, ne s'exécute pas » les provoquait. Les guides d'Opus 5.6 et de Fable 5.2 décrivent ce travers ; celui de Fable 5.2 conseille de nommer les gestes permis un par un, parce que « agis plus librement » est trop vague. D'où une liste fermée et trois conditions.

**Cible de longueur retirée.** Écrite dans 14 cas sur 92, et une seule remarque sur la longueur en 730 suites : une règle sans effet. « Dans le doute : plus court » reste.

**Opus 5.6 et Fable 5.2, guides lus le 22/12/2026.** Rien d'autre à changer : la phrase avant le premier outil, l'absence de sous-agent pour se relire et l'interdit de recopier son raisonnement y sont confirmés. [Opus 5.6](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6) · [Fable 5.2](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)

**Laissé tel quel.** Les verdicts `FAIT` : aucun démenti repéré sur 123 clôtures. L'hypothèse à écrire quand aucune question n'est posée : aucune reprise repérée sur 80 cas.

## Calibrage Claude Opus 5.5

Recalibrage du 22/09/2026, sur le guide de migration Opus 5.5 livré avec Claude Code (2.1.280). Le guide dit que les prompts écrits pour Opus 5 marchent tels quels, et désigne trois familles de consignes à re-tester : verbosité, sur-vérification, périmètre. Aucune mesure faite ici : ce qui suit applique la doc.

**Retiré.** « C'est le mode d'échec n°1 et il ne se corrige pas tout seul », qui décrivait la verbosité d'Opus 5 : Opus 5.5 finit les mêmes tâches avec moins de tokens et rend des comptes « with less jargon and fewer stock phrases ». La règle de longueur reste ; l'affirmation sur le modèle part. « La conversation reçoit le résultat, pas le journal du travail » : le guide classe les consignes du type « don't narrate » parmi celles qui font sous-narrer Opus 5.5, et recommande de dire *quand* parler — une phrase d'intention avant le premier outil, un récap bref à la fin. La règle est réécrite en ce sens.

**Réécrit.** L'effort : la réflexion ne peut plus être coupée (`thinking: disabled` renvoie une erreur), l'effort est le seul réglage, et son défaut passe à `medium`. Opus 5.5 en `medium` dépasse Opus 5 en `high` sur le code et le travail d'analyse ; « baisser l'effort réduit la réflexion plus sûrement que le prompt ».

**Ajouté.** Deux comportements nouveaux. Le design d'interface : sans direction, le modèle retombe sur quelques styles par défaut, et « évite le look IA générique » ne fait qu'en changer ; nommer les motifs à éviter marche. Le raisonnement recopié : une demande de reproduire sa réflexion dans la réponse peut être refusée (`reasoning_extraction`), sans repli sur un autre modèle.

**Conservé après examen.** Périmètre et « finir toute la tâche », sous-agents, corrections sans cérémonie, « tout remonter puis filtrer » : désignés « à re-tester », pas « à retirer », et leur coût est faible s'ils sont devenus inutiles. Étiqueter les chiffres : Opus 5.5 invente beaucoup moins de chiffres, mais l'étiquette sert le lecteur, pas le modèle. Aucune vérification déclarative : règle d'honnêteté, indépendante du modèle.

## Calibrage Claude Opus 5

Ce skill a d'abord été écrit pour Claude Opus 5, dont la documentation officielle change ce qu'il faut prescrire.

**Retiré parce que le modèle le fait déjà.** « Claude Opus 5 verifies its own work without being told to. If your prompt contains explicit verification instructions […] remove them : instructions like these cause over-verification […] removing them reduces wasted tokens with no loss in quality. » La system card ajoute que le modèle produit parfois « elaborate verification pipelines that distract from the primary task ». La passe de vérification explicite a donc été supprimée du skill. **Ce qui reste, c'est la règle d'honnêteté du socle** — ne pas annoncer « vérifié » sans signal constaté — qui répond à un travers documenté ailleurs dans la même system card : « a surprising number of cases in which Opus 5 confidently stated an answer about which it was in fact unsure ».

**Retiré pour la même raison** : « réfléchis étape par étape ». Le raisonnement est natif et adaptatif ; la doc note qu'« a prompt like "think thoroughly" often produces better reasoning than a hand-written step-by-step plan ».

**Conservé parce que le modèle ne le corrige pas seul.** La verbosité : « Claude Opus 5's default user-facing responses run longer than prior Opus models' » — et l'effort ne la réduit pas, il faut la demander explicitement. D'où la règle dure anti-verbosité.

**Ajouté à cause de travers documentés.** L'élargissement de périmètre (« can also expand the scope of a task, adding steps that weren't requested »), la sur-délégation à des sous-agents (« delegates to subagents more readily than prior models »), et la sur-narration.

**Recalibrage du 08/09/2026, sur le guide de migration Opus 5 livré avec Claude Code.** Trois ajustements. La narration : le guide demande une phrase avant le premier appel d'outil et des points d'étape sur ce qui change la direction, et classe « don't narrate » parmi les consignes écrites contre des modèles bavards, qui font sous-narrer les modèles actuels — l'interdit de narration est donc devenu une règle positive avec son « quand ». Les auto-corrections : le modèle « narrates self-corrections more than prior models », et une simple question de suivi déclenche un ré-audit d'un travail correct — d'où « corriger sans cérémonie ». Le périmètre : la doc dit avoir ajouté à son propre snippet la clause « finish the whole task, only report completion when it's fully done », parce que la discipline de périmètre seule ne couvrait pas les « terminé » prématurés — la clause est rétablie, ainsi que « dire la vérité sur l'état réel », retirées toutes deux en 1.8.0 au motif que le prompt système de Claude Code les porte : la skill tourne aussi dans claude.ai et via l'API, où il n'y a pas ce prompt. Ce recalibrage n'a pas été mesuré sur Opus 5 : il suit la doc.

**Cohérent avec le cadrage.** La doc recommande de donner « the complete task specification up front » et de laisser le modèle dérouler : c'est exactement ce que produisent des questions posées en un seul tour.

**Forme des règles.** « Positive examples of the communication style you want tend to be more effective than instructions about what not to do » — d'où la conversion d'une partie des interdits en formulations positives. Les interdits restants visent des travers qui résistent sous pression (persona, auto-notation, second tour de questions).

Sources : [Prompting Claude Opus 5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5) · [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) · [Effort](https://platform.claude.com/docs/en/build-with-claude/effort) · [Claude Opus 5 System Card (24/07/2026)](https://www.anthropic.com/news/claude-opus-5)

Revue faite le 31/07/2026. Chaque référence a été contrôlée au texte intégral — titre, date et chiffre cité — par un vérificateur adversarial. Sur neuf références remontées, neuf existaient, mais deux se voyaient attribuer des conclusions absentes du texte : un identifiant arXiv plausible ne prouve rien.

Ouvrir ce fichier quand une règle du `SKILL.md` est contestée, ou avant de le modifier. Jamais autrement.

## Ce qui est étayé

**Critères de réussite binaires écrits avant de produire.** Décomposer en critères binaires porte l'accord avec le jugement humain de 46,4 % à 52,2 %, et l'auto-amélioration guidée par une liste de critères gagne +7,8 points sur LiveBench reasoning et +6,3 sur WildBench. → arXiv:2410.03608

**Vérification par exécution réelle.** Désactiver la validation par exécution provoque +131,7 % de réparations inutiles et −9,56 points de succès de bout en bout ; la validation élimine 61,24 % des faux positifs. Anthropic recommande de s'appuyer sur les signaux déterministes du projet — vérificateurs de types, linters, tests, erreurs d'exécution. → arXiv:2604.10800 et le billet Anthropic du 22/07/2026

**Citer les passages exacts avant de raisonner.** Sélectionner les segments sources avant de rédiger produit des citations plus courtes et réduit le temps de vérification humaine de plus de moitié, sans perte de qualité. → arXiv:2403.17104

**Donner des exemples de ce qui est excellent.** Le levier le plus fort mesuré : MATH +21,0 points, GPQA +18,2, traduction +15,3. La pertinence prime sur le volume — 50 exemples bien choisis valent 250 exemples aléatoires — et des exemples qui contredisent la consigne dégradent le résultat. → arXiv:2404.11018

## Ce qui est réfuté

**L'auto-critique en boucle fermée.** Sur GSM8K, sans retour externe, GPT-4 passe de 95,5 % à 91,5 % puis 89,0 % après deux rondes d'auto-correction. Avec un signal externe indiquant quelles réponses sont fausses, il monte à 97,5 %. D'où la règle : une seule passe, branchée sur un signal extérieur au modèle. → arXiv:2310.01798

**La note globale sur 10.** La notation holistique directe est un mauvais instrument face aux critères binaires (46,4 % contre 52,2 % d'accord humain). → arXiv:2410.03608
Second argument, qui relève du raisonnement et non de la mesure : un prompt présupposant un défaut appartient à la famille des prompts auto-challengeants, et sous contradiction explicite Claude Sonnet 4.5 tombe de 131 à 49 bonnes réponses sur 200. L'étude teste « tu as tort » et « tu es sûr ? », pas une demande d'auto-notation — le rapprochement est une inférence. → arXiv:2603.03330

**La persona experte.** Pour cinq des six modèles testés, aucune persona experte n'a montré d'amélioration statistiquement significative, et neuf différences négatives significatives ont été observées. Gemini 2.0 Flash fait exception. → arXiv:2512.05858

**« Réfléchis étape par étape » sur un modèle à raisonnement.** Sur GPQA Diamond : o3-mini +2,9 points, o4-mini +3,1, Gemini Flash 2.5 −3,3, pour 20 à 80 % de temps en plus. Sur un modèle sans raisonnement intégré, le gain reste net (Sonnet 3.5 : +11,7). → arXiv:2506.07142

**La génération systématique de N alternatives.** Sur HotpotQA, +0,4 % pour environ vingt fois le coût en tokens ; dégradation au-delà de quinze échantillons sur MATH-500. → arXiv:2511.00751

## Ce qui reste une hypothèse

**Les questions de cadrage groupées.** Aucune étude ne valide ni n'infirme ce format précis. Un benchmark de juillet 2026 semble limiter la clarification à « 1 à 1,5 » : c'est un contresens. Il mesure des **tours de conversation**, son protocole en autorise cinq, son modèle de coût est en tokens et ne pénalise jamais le regroupement de questions. Poser 4 questions en un seul tour n'y est ni testé ni condamné, et le papier note lui-même que « dans les contextes à fort enjeu, une confirmation supplémentaire peut être préférable à une interaction minimale ». → arXiv:2607.21143

À traiter comme un choix de conception assumé : le format groupé neutralise le coût des allers-retours, ce qui est le seul reproche mesuré fait aux questions de clarification.

Le nombre, lui, n'est plus discutable : `AskUserQuestion` plafonne à **4 questions par appel** (`maxItems: 4` dans son schéma). Depuis le 02/12/2026, la skill va jusqu'à 8 questions (décision de Julien) : au-delà de 4, un second appel enchaîné aussitôt, sans rien produire entre les deux. Depuis le 05/12/2026, le plafond passe à 12 (décision de Julien) : trois appels au plus, et seulement quand chaque question porte un axe distinct dont la réponse change le livrable. La densification reste la règle : `multiSelect`, `preview` et options qui croisent deux axes avant toute question de plus.
**La formulation 18 (« une version plus profonde, pas plus grosse »).** Reprise telle quelle de Felix Rieseberg (Anthropic, équipe Claude), qui la donne comme prompt d'usage personnel, sans mesure. Elle ne réintroduit pas la persona réfutée : elle demande les *méthodes*, la *matière brute* et un *juge extérieur* d'un expert, pas son registre — l'auteur met lui-même en garde contre le jeu de rôle. Les objectifs démesurés qui l'accompagnent (« demande 200 ms quand tu vises 5 s ») s'appuient sur la synthèse de Locke et Latham : des objectifs précis et difficiles font mieux que « fais de ton mieux » chez l'humain ; le transfert aux modèles n'est pas mesuré.

## Réserves de portée

L'étude sur la validation par exécution porte sur l'analyse de vulnérabilités logicielles : la généralisation à tout type de livrable est revendiquée par ses auteurs, pas démontrée. Le chiffre « +0,4 % pour 20× le coût » est mesuré sur un seul modèle léger. Les données de référence sur les exemples few-shot datent de modèles antérieurs à 2026.

## Sources

- Huang et al., *Large Language Models Cannot Self-Correct Reasoning Yet*, arXiv:2310.01798 (03/10/2023) — https://arxiv.org/abs/2310.01798
- *TICKing All the Boxes: Generated Checklists Improve LLM Evaluation and Generation*, arXiv:2410.03608 (04/10/2024) — https://arxiv.org/abs/2410.03608
- *Attribute First, then Generate*, arXiv:2403.17104 (2024) — https://arxiv.org/abs/2403.17104
- *Many-Shot In-Context Learning*, arXiv:2404.11018 (2024) — https://arxiv.org/abs/2404.11018
- Meincke, Mollick et al., *Prompting Science Report 2: The Decreasing Value of Chain of Thought in Prompting*, arXiv:2506.07142 (08/06/2025) — https://arxiv.org/abs/2506.07142
- *Self-Consistency Is Losing Its Edge*, arXiv:2511.00751 (02/11/2025) — https://arxiv.org/abs/2511.00751
- *Prompting Science Report 4: Playing Pretend — Expert Personas Don't Improve Factual Accuracy*, arXiv:2512.05858 (05/12/2025) — https://arxiv.org/abs/2512.05858
- *Certainty Robustness: Evaluating LLM Stability under Self-Challenging Prompts*, arXiv:2603.03330 (10/02/2026) — https://arxiv.org/abs/2603.03330
- *Verify Before You Fix*, arXiv:2604.10800 (12/04/2026) — https://arxiv.org/abs/2604.10800
- *One More Turn, Less Regret*, arXiv:2607.21143 (23/07/2026) — https://arxiv.org/abs/2607.21143
- Anthropic, *Building verification loops in Claude Code with skills* (22/07/2026) — https://claude.com/blog/building-verification-loops-in-claude-code-with-skills
- Anthropic, *Agent Skills — Best practices* — https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices
- Felix Rieseberg, *How to be more ambitious: A tutorial for humans with models* (octobre 2026) — https://felixrieseberg.com/how-to-be-more-ambitious-a-tutorial-for-humans-with-models/

---

## Sobriété tokens (déplacé de SKILL.md le 2026-11-21)

Un seul appel de cadrage · propositions multiples **uniquement** quand le choix ouvert *est* le livrable (créatif, naming) — sur une tâche à réponse juste, N variantes coûtent vingt fois plus pour un gain nul · exemples few-shot ≤ 1 500 mots · citations minimales, pas des pages.

**L'effort avant tout le reste.** Là où l'interface l'expose (API, Claude Code), l'effort de réflexion est le premier levier de coût, et le seul réglage de la réflexion : elle ne se coupe plus. `medium` est le défaut dans Claude Code sur les modèles récents ([doc](https://code.claude.com/docs/en/model-config), 24/12/2026) et suffit à la plupart du travail ; par l'API, Sonnet 5.5 et Fable 5.2 partent en `high` ([doc](https://platform.claude.com/docs/en/build-with-claude/effort)). `low` tient une bonne part du travail courant, `xhigh` et `max` se réservent aux cas où un gain a été constaté. Pour moins de réflexion, baisser l'effort plutôt qu'écrire « réfléchis moins ». Attention au contresens : l'effort règle la quantité de réflexion, **pas** la longueur de la réponse visible — celle-ci ne se raccourcit qu'en la demandant, d'où la règle anti-verbosité ci-dessus.

**Hygiène de conversation** — le contexte entier est retraité à chaque tour, donc une conversation longue se repaie à chaque message. Le premier argument est le coût. Le guide d'Opus 5 annonce un suivi des consignes constant sur toute la fenêtre, mais nos sessions montrent le protocole qui se perd après un compactage (mesures du 22/12). Conversation longue et aboutie → capitaliser puis repartir sur une conversation neuve ; demander des modifications ciblées plutôt que des régénérations complètes ; ne jamais re-coller un document déjà présent.

---

## Justifications sorties de SKILL.md le 2026-11-25

Le corps garde la règle ; la raison est ici.

- **Demande entièrement spécifiée → produire** : ce modèle donne son meilleur quand on lui remet la spécification complète et qu'on le laisse dérouler.
- **Premier jet dans le message de cadrage** : personne ne repart les mains vides d'un tour de cadrage.
- **4 à 12 questions** : 4 est un plancher, 12 un plafond, pas une cible ; une question creuse ajoutée pour remplir coûte plus qu'une option de plus dans une question existante. `multiSelect` : une seule case récupère ce que trois questions demandaient. `preview` : deux extraits à comparer tranchent mieux qu'une question sur le format posée dans le vide. Une option de plus coûte une ligne ; une question de plus coûte un axe.
- **Critères écrits avant** : ils dirigent la production ; écrits après, ils ne font que la justifier. Un critère posé avant de produire et jamais relu à la fin n'a servi qu'à décorer le cadrage.
- **Fichier de bord** : une conversation se vide, et c'est même ce qu'il faut faire quand elle s'allonge. Sans fichier, chaque nettoyage de contexte oblige à recadrer depuis zéro, et l'équipe finit par ne plus nettoyer.
- **Deux tentatives puis arrêt** : varier légèrement une commande qui échoue est une boucle, et elle se paie en quota.
- **Fichier sur disque** : c'est un axe distinct, la règle de longueur de la réponse ne s'y applique pas toute seule.
- **Pas de sous-agent pour se vérifier** : ce modèle relit déjà ce qu'il produit, un vérificateur délégué n'ajoute que du coût.
- **Capitaliser** : proposer la skill maintenant, tant que le déroulé est frais ; une clôture cérémonieuse est aussi coûteuse qu'une ouverture cérémonieuse.
- **Auto-notation** : une note globale n'est ni fiable ni actionnable. **Persona** : aucune connaissance ajoutée, exactitude dégradée. **« Réfléchis étape par étape »** : ce modèle raisonne déjà, la consigne coûte sans rien apporter. Mesures : section « Ce qui est réfuté ».
- **« Les 18 formulations »** : confondre le nom de la skill avec son annexe est ce qui fait chercher la mauvaise chose.
- **Mode audit, tout remonter** : une consigne du type « ne signale que le grave » est suivie à la lettre par ce modèle ; on demande tout, on trie ensuite.
