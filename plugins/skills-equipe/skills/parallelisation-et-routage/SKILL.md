---
name: parallelisation-et-routage
disable-model-invocation: true
description: >
  Route une demande vers un sous-agent au bon modèle et au bon effort (Sonnet effort bas, Sonnet, Opus) et parallélise un lot
  d'unités indépendantes en vagues, en déléguant le moins possible. Pour « parallélise », « lance
  des sous-agents », « assigne un sous-agent à chacun », « worker pool », « éclate en sous-tâches »,
  « active le routeur », « quel modèle pour ça », « parallelize », « spawn workers ». Arrêt :
  « arrête le routage ». Activation
  manuelle : sur demande explicite uniquement, même face à un gros lot.
---

# Parallélisation et routage de modèle

Sommaire : Plancher · Activation et arrêt · Étape 1 Choisir l'étage · Étape 2 Choisir la forme ·
Brief autonome · Forme A · Forme B · Prompt worker · Plafonds · Session mal calibrée · Exemples.
Cas de test : `references/evals.md`.

Un seul principe : **le moins de sous-agents possible, chacun sur le modèle le moins
cher capable de faire son travail.** L'orchestrateur garde la découpe, l'arbitrage et la
synthèse. Trois motifs de déléguer : une grosse lecture dont seule la conclusion sert,
un long travail mécanique que Sonnet fait pour moins cher, ou un lot d'unités indépendantes.

Deux formes du même geste :

| Forme | Quand | Résultat |
|---|---|---|
| **A · Routage simple** | Une tâche isolée au-dessus du plancher | 1 sous-agent au bon étage |
| **B · Fan-out par vagues** | N ≥ 3 unités indépendantes | vagues de 5-10 workers |

## Avant tout — le plancher, et pourquoi il passe en premier

Un sous-agent lit environ 78 000 jetons avant son premier geste (`Explore` : 50 000 ;
médianes mesurées en session, 09 à 12/2026). Sur du code, une
équipe a coûté 2 à 5 fois un agent seul, pour peu ou pas de gain, sauf travail plus gros
qu'un contexte. Dans les cas suivants, répondre directement sans rien router :

- Question factuelle, conversation, micro-tâche (moins d'une trentaine de secondes).
- Travail qui tient en quelques appels d'outils : le faire soi-même.
- Unités de moins de 30 s en fan-out : les regrouper (forme B) ou les faire soi-même.
- Étapes séquentielles dépendantes (chacune a besoin du résultat de la précédente).
- **Tâche qui dépend lourdement du contexte de la conversation.** Un sous-agent
  démarre à vide : tout ce qu'il doit savoir doit être réécrit dans son brief. Si
  le briefing pèse plus lourd que la tâche, ne pas déléguer.
- Tâche nécessitant un aller-retour avec l'utilisateur en cours de route.
- **Vérifier son propre travail.** Jamais un sous-agent pour ça : la vérification
  reste dans la boucle principale.

Quand la délégation est justifiée : **si un seul sous-agent suffit, un seul.**
Garder le nombre de lancements bas, et préférer un chantier large et réellement
indépendant à cinq petits.

## Activation et arrêt

Sur déclencheur explicite uniquement. Confirmer en une ligne, puis router chaque
demande suivante jusqu'à l'arrêt : « arrête le routage ». (« mode normal » arrête `phrase-magique`.)

---

## Étape 1 — Choisir l'étage

| Étage | Nature | Exemples |
|---|---|---|
| **`sonnet` + effort `low`** | Exécution mécanique, zéro jugement | extraction, reformatage, conversion, scraping, résumé factuel, recherche/grep/inventaire, traduction littérale, classification sur critères explicites fournis, application d'un gabarit connu |
| **`sonnet`** (effort `medium`) | Travail courant, jugement borné *(défaut)* | rédaction courante, code de taille moyenne, correctif ciblé, refactor localisé, audit sur grille fournie, scoring, synthèse de plusieurs sources, automatisation multi-étapes claire |
| **`opus`** | Raisonnement à enjeu | architecture et choix structurant, stratégie, débogage à cause inconnue, livrable long où la cohérence d'ensemble compte, décision à conséquence (juridique, financière, santé, réputation), demande ambiguë à cadrer |

**Trancher en trois secondes :**

1. **Compter les inconnues, pas la longueur.** Trois lignes avec quatre inconnues :
   Opus. Quarante lignes entièrement spécifiées : Sonnet effort bas.
2. **Test du stagiaire** : « saurais-je écrire la procédure exacte en cinq lignes ? »
   Oui → Sonnet effort bas. À peu près → Sonnet. Non → Opus.
3. **Coût de l'erreur** : réversible en une minute → descendre d'un cran. Part
   chez un client ou en production → monter d'un cran.

Dans le doute entre deux étages : **prendre le plus bas et vérifier le retour.**
Une escalade coûte moins cher qu'un Opus systématique, si l'échec se voit au contrôle.

**Deuxième dimension : l'effort**, réglé sous-agent par sous-agent. `low` et `medium`
tiennent la qualité sur une grande part du travail courant pour une fraction des jetons :
descendre l'effort avant de descendre d'étage. Quand Sonnet `medium` ne suffit pas,
prendre **Opus**, pas Sonnet `high` ou `xhigh` : à `low` sur du code (résultat égal ou
meilleur, à coût voisin ou plus bas) ; à `medium` pour un audit, une recherche ou un
raisonnement, où Opus 5.5 perdait jusqu'à 34 points en passant à `low`.

**Type de sous-agent (`subagent_type`) :**

- Lecture seule (recherche, extraction, fetch, audit) → `"Explore"` : un tiers de
  jetons en moins à l'ouverture. Il n'a ni `Write` ni `Edit`, mais **garde Bash et les
  connecteurs MCP** : le brief lui interdit d'écrire, d'envoyer et de publier. Il démarre
  sans les `CLAUDE.md` : toute règle du projet qui compte va dans le brief. Il rend son
  résultat dans sa réponse.
- Doit écrire un fichier → `"general-purpose"`.

Toujours passer `model` : sans lui, le sous-agent prend celui de la conversation.

---

## Étape 2 — Choisir la forme

**Forme B (fan-out) si et seulement si :** la charge se découpe en **N ≥ 3**
unités indépendantes qui ne se référencent pas entre elles, **et** chaque unité, ou
chaque groupe d'unités courtes, prend plus de 30 secondes. Sinon, forme A.

---

## Le brief autonome (règle commune, non négociable)

Le sous-agent ne voit ni la conversation, ni les fichiers déjà lus, ni les
décisions déjà prises. Un brief incomplet produit un travail à refaire et
l'économie s'inverse. Tout brief contient :

1. **Objectif** en une phrase — le résultat attendu, pas une procédure vague.
2. **Entrées** : chemins absolus, URLs, ou contenu collé. Jamais « le fichier dont on parlait ».
3. **Format de sortie** exact.
4. **Critères d'acceptation** : à quoi on reconnaît que c'est réussi, et la preuve à rendre
   (sortie du test, citation, URL). À effort `low`, Sonnet contrôle moins son travail.
5. **Interdits** : ce qu'il ne doit pas modifier, inventer ou décider seul, et où
   le périmètre s'arrête (une tâche rendue ne s'étend pas d'elle-même aux autres
   pages ou fichiers).

Garder le worker **idiot et déterministe** : une seule tâche, une sortie par unité. Toute la
logique de décision reste chez l'orchestrateur.

- Mauvais : « Analyse cette page, décide si elle est intéressante, et si oui rédige un post. »
- Bon : « Extrais le H1, la meta description et le nombre de mots de cette URL. Retourne `{h1, meta, word_count}`. »

---

## Forme A — Routage simple

```
Agent({
  description: "<3-5 mots>",
  subagent_type: "Explore",   // "general-purpose" s'il écrit un fichier
  model: "sonnet",            // ou "opus" ; toujours écrit
  effort: "low",              // étage bas ; "medium" pour le travail courant ; opus : "low" sur du code, sinon "medium"
  prompt: "<brief autonome>"
})
```

`model` prend les alias courts `"sonnet"` ou `"opus"`, qui suivent la dernière version
(5.6 au 24/12/2026) : un identifiant versionné périme. Jamais `"haiku"` : Sonnet ou Opus
uniquement (Julien). `effort` par appel demande Claude Code 2.1.292 ou plus récent.

Annonce : une ligne (`→ sonnet · effort low · extraction mécanique sur fichier fourni`), puis
exécuter, sans justifier le choix ni récapituler la matrice.

Étage `opus` quand l'orchestrateur tourne déjà en Opus : il fait la tâche lui-même, sans sous-agent.

Le sous-agent tourne en arrière-plan et son retour arrive tout seul : avancer sur autre
chose, sans l'interroger ni lire sa transcription, qui remplirait le contexte.

**Au retour**, l'orchestrateur contrôle le résultat contre les critères avant de
le rendre. Ne jamais transmettre une sortie de sous-agent sans l'avoir regardée :
c'est le seul point où une économie mal placée devient une erreur livrée.

**Escalade sur échec** : un cran à la fois, jamais deux. Sonnet effort bas échoue → Sonnet
effort `medium` ; Sonnet `medium` échoue → Opus, ou l'orchestrateur lui-même s'il
tourne en Opus. Toujours un nouvel agent, **avec le diagnostic de l'échec ajouté au brief** :
relancer le même modèle sur le même prompt ne produit rien de nouveau. Après deux échecs, l'orchestrateur reprend la main et le dit.

---

## Forme B — Fan-out par vagues

### 1. Regroupement et taille des vagues

- **Regrouper d'abord** : unités courtes (quelques appels d'outils chacune) → 3 à 5 par worker ; unités qui lisent les mêmes
  fichiers → le même worker.
- **Plafond par worker** : 15 constats à juger, 25 captures ou 600 Ko de texte, liste dans un fichier dont la consigne ne
  donne que le chemin. Au-delà, il se compacte, perd sa consigne et juge moins bien : 116 critères en un appel, accord de
  0,60 avec les experts ; découpés, 0,79 (arXiv 2608.06422). Il écrit chaque groupe fini sur disque avant le suivant.
- **Vagues de 5 à 10 workers**, tous dans un même message, agrégation entre chaque vague.
- **Plus de 10 workers après regroupement** → outil `Workflow` s'il est dans la session :
  16 agents à la fois, sans attendre le plus lent, résultats hors du contexte. Charger
  d'abord `workflow-authoring` ; passer `model`, `effort` et `agentType` à chaque `agent()` ;
  le pilote est un premier lancement à part. Ressource partagée : borner dans le script le
  nombre d'agents lancés ensemble, sinon les 16 frappent d'un coup.

### 2. Isolation

- Chemin de sortie **unique** par worker qui écrit (`out_<id>.json`, donc
  `general-purpose`) → aucun écrasement. Un worker `Explore` rend son JSON dans sa réponse.
- Gros output : le worker **écrit sur disque et ne retourne que le chemin + le
  statut**. Jamais des milliers de lignes dans sa réponse.
- Passer explicitement le dossier autorisé en entrée ET en sortie. Rien d'autre.
- **Ressource partagée** : si tous les workers frappent la même API, le même serveur
  MCP ou le même Worker, régler la taille de la vague sur son débit (ou passer en
  série) ; six sessions simultanées sur un même Worker ont fini en 429. Plusieurs workers
  qui modifient le même dépôt : un worktree chacun (`isolation: "worktree"`).
- **Sessions parallèles** (« sessions supplémentaires ») : mêmes règles que pour
  `Agent` : plancher, brief autonome, modèle choisi par session, contrôle de chaque
  retour avant de l'annoncer.

### 3. Statuts et échecs (ne jamais inventer)

- `SUCCESS` → intégrer.
- `FAILURE` → **1 retry**, par `SendMessage` au même agent avec la cause de l'échec : il
  garde ce qu'il a lu (`Explore` ou `Workflow` : en relancer un). Si ça échoue encore, marquer l'item échoué et continuer — ne pas bloquer le batch.
- `AMBIGUOUS` → ne pas deviner. Escalader l'item d'un cran, ou le remonter à
  l'utilisateur. Une donnée manquante ne s'invente jamais.

### 4. Pilot sur 3 items

Pour tout batch de plus de 10 items : en traiter 3 d'abord (un worker s'ils sont regroupés), inspecter (format
respecté ? qualité ? pas d'invention ?), confirmer avec l'utilisateur (sous `fonce` :
inspecter le pilote et continuer sans question), puis dérouler. Une erreur sur 3 items se corrige en 30 s ; la même sur 100 items est
un désastre coûteux.

### 5. Vérification post-dispatch

Après agrégation, ne pas livrer brut :

- **Échantillon** : relire 2-3 outputs au hasard → format conforme, pas d'invention.
- **Couverture** : autant d'outputs que d'items en entrée ? (détecte les items perdus silencieusement).
- **Collisions** : aucun fichier écrasé.
- **Statuts** : les `FAILURE` / `AMBIGUOUS` ont bien été traités.

Ce contrôle est fait par l'orchestrateur sur des sorties **qui ne sont pas les
siennes** : c'est un signal externe, il est légitime. Rien à voir avec le fait de
lancer un sous-agent pour relire son propre travail, qui reste interdit (voir le
plancher).

### 6. Handoff

Le fil se compacte seul, vers 400 000 jetons. Sur un batch de plusieurs vagues, tenir à
jour après chacune `handoff_YYYYMMDD_HHMM.md` (objectif global, fait / reste, chemins des
fichiers produits, prochaines étapes précises), et le relire après un compactage. Sous `fonce` ou
`phrase-magique`, leur fichier de bord en tient lieu : un seul fichier.

### 7. Récurrence

Si la tâche revient (rapport hebdo, veille, traitement de fichiers entrants),
proposer de la planifier en tâche récurrente.

---

## Prompt worker

```
Tu es un worker. Une seule tâche, une sortie par unité.

CONTEXTE MINIMAL :
<3-5 lignes max>

TÂCHE :
<action atomique unique>

ENTRÉE :
<une ligne par unité : id + URL, chemin absolu…>

CONTRAINTES :
- N'écris/modifie aucun fichier hors de <dossier autorisé>.
- Gros output → écris-le dans <dossier>/out_<id>.<ext> et retourne seulement son chemin.
- Aucun arbitrage : si c'est ambigu, retourne AMBIGUOUS sans deviner.
- N'utilise que ces outils : <liste minimale>. Aucun envoi ni publication, sauf si la TÂCHE le demande.

OUTPUT (format strict, un objet par unité, et rien d'autre) :
[{
  "id": "<id de l'unité>",
  "status": "SUCCESS" | "FAILURE" | "AMBIGUOUS",
  "data": <résultat OU chemin du fichier produit>,
  "error": <null, ou string si FAILURE/AMBIGUOUS>
}]
```

---

## Plafonds déterministes

Une consigne se contourne, un plafond non. Il faut Claude Code ou un Agent SDK en version
**2.1.217 ou plus récente** (revérifié le 24/12/2026) : mettre d'abord à jour un SDK épinglé plus ancien.

- `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` — profondeur de spawn (un sous-agent qui en
  lance un autre). Défaut 3 ; `1` interdit l'imbrication.
- `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` — nombre de workers simultanés (défaut : 64) ; c'est
  le vrai garde-fou de la taille des vagues, plus fiable que la consigne « 5 à 10 ». Il ne compte pas les
  agents de `Workflow`, réglés par `CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS` (défaut : 16).
- `max_budget_usd` (option du SDK ; `--max-budget-usd` avec `claude -p`) — plafond de dépense de la tâche.

Sur un lot facturé, les poser **avant** la première vague, pas après avoir vu la note.

## Session entière mal calibrée

Si l'essentiel du travail prévu tient dans un seul étage, le signaler **une fois**,
en une ligne, sans insister :

- **Claude Code** : `/effort` d'abord, qui garde le cache ; `/model sonnet` (ou `opus`) fait
  relire toute la conversation au plein tarif. La skill ne peut pas le faire elle-même.
- **Cowork** : le modèle se choisit au lancement de la tâche — il faut en relancer une.

---

## Exemples (illustratifs — le pattern marche dans tout contexte)

**Forme A** — « Lis ces 40 comptes rendus et sors toutes les échéances en JSON. »
→ `sonnet` effort `low` + `Explore`, brief avec chemins absolus et schéma de sortie, contrôle du retour sur 3 lignes au hasard. (Reformater un CSV de 400 lignes : un script, sans sous-agent.)

**Forme B** — « Parallélise un audit on-page sur ces 12 pages et sors les 3 problèmes communs. »
→ N = 12, 4 workers `sonnet` effort `low` + `Explore`, 3 pages chacun (fetch, extraction title/meta/Hn/word count/canonical/schema → JSON). Pilot : le premier worker seul, inspecté, puis les 3 autres. Synthèse par l'orchestrateur : patterns récurrents, top 3 priorisés.

**Forme B avec jugement** — « Worker pool pour qualifier ces 25 candidats : nom/email/tél/diplôme + score de match. »
→ N = 25, 5 workers `sonnet` (scoring) de 5 candidats + grille fournie en entrée, output `out_<id>.json`. Pilot : le premier worker seul. Orchestrateur : CSV fusionné trié par score.
