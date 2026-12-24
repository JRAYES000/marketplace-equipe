# Clés et canaux Composio

Chaque script CLI (`dry-run.js`, `creer-page-notion.js`, `mettre-a-jour-stats.js`) charge le
`.env` par `chargerEnvLocal()` (`lib/charger-env.js`) sans écraser une variable déjà définie ni
afficher de valeur. Il est cherché dans le dossier de la skill, puis dans `~/.linkedin-commentaires/`
(modèle : `.env.example`). Une clé manquante arrête le script avec un message explicite ; seul
`dry-run.js` a un repli fixture, pour `APIFY_TOKEN`. `etat.js` et `controler.js` n'ont besoin d'aucune clé.

- `ANYAPI_KEY` : requis par `relever.js`, sinon `--cle <fichier>` (commande dans le SKILL.md, étape 2).
- `APIFY_TOKEN` : ne sert plus qu'à `trouverPosts` et `dry-run.js`. Jeton du coffre révoqué (401 le
  24/12/2026). Piège de cet acteur : `profiles` au lieu de `targetUrls` rend zéro post, sans erreur.
- `NOTION_TOKEN` + `NOTION_PARENT_PAGE_ID` : base « Commentaires » (suivi à 3 jours) ; la page
  parente doit être partagée avec l'intégration (« … » → « Connexions »).
- `NOTION_COMMENTAIRES_DATA_SOURCE_ID` : base « Commentaires » pour `mettre-a-jour-stats.js`
  (sinon `--dataSourceId`).
- `COMPOSIO_CONSUMER_API_KEY` (préfixe `ck_`, canal MCP `https://connect.composio.dev/mcp`) :
  julien-agency. Absente du coffre au 24/12/2026 : passer par le connecteur Composio de la session.
- `COMPOSIO_API_KEY` (préfixe `ak_`, canal REST `backend.composio.dev/api/v3.1`) : ne servait qu'à
  julien-partners, compte fermé.

Le routage par compte est automatique (`../../../lib/composio-canal.js`) et refuse julien-partners. Une clé `ak_` n'est jamais passée au canal MCP (`validerCle` la refuse avant tout appel). Le
canal MCP résout toujours vers la connexion préférée, d'où la vérification d'identité avant chaque
publication par script. Protocole complet :
[../../../references/actions-composio.md](../../../references/actions-composio.md).

Tout échec réel de `lib/composio.js` est journalisé dans `registre-echecs.json` (local, sans clé ni
donnée personnelle) par `journaliserEchec`, avant que l'erreur remonte.
