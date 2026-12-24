# Warmbly : ce que l'API a montré

Relevé sur l'espace Claude Agency (`https://api.warmbly.claudeagency.fr/v1/`), lot « Test 1 »,
le 17/12/2026, complété le 24/12/2026. À lire quand la CLI ne suffit pas, ou pour comprendre un refus.

## Accès

- La CLI `warmbly` d'abord : [warmbly.md](warmbly.md). La clé de l'espace est dans
  `~/.ssh/warmbly_claudeagency_api_key.txt`, en-tête `Authorization: Bearer`. Sur un poste qui
  ne l'a pas, la copier depuis le PC fixe (`scp desktop:…`). Ne jamais l'afficher.
- 60 requêtes par minute, 429 au-delà. Attendre 1,2 s entre deux appels, puis 65 s sur un 429, trois
  reprises au plus. Une boucle sans attente sur `contacts/search` dépasse la limite.

## Routes vérifiées

| Route | Ce qu'elle fait | À savoir |
|---|---|---|
| `GET contacts/lookup?email=` | Cherche un contact | Répond `{"contact": {...}}` |
| `POST contacts` | Crée un contact | Un seul par requête ; un lot `{"contacts": [...]}` est refusé |
| `POST contacts/search` | Liste les contacts | Les filtres sont ignorés : elle rend tout l'espace, page par page |
| `GET segments`, `POST segments` | Segments | Conditions sur `custom.lot` et `custom.variante` |
| `POST segments/<id>/add-to-campaign` | Rattache un segment | Sans danger à rejouer |
| `POST campaigns`, `GET/PATCH campaigns/<id>` | Campagne | Nom de 50 octets au plus, accents comptés double ; heures au format `08:00` |
| `GET/POST campaigns/<id>/steps`, `PATCH …/steps/<sid>` | Étape (le mail) | `body_plain`, `body_html`, `body_sync: true` |
| `PUT campaigns/<id>/senders` | Boîtes d'envoi | `{"senders": [{"email_account_id": …, "weight": 1, "enabled": true}]}`, puis `sender_strategy: explicit` sur la campagne |
| `POST campaigns/<id>/test-email` | Test | `recipient`, `account_id`, `contact_id` |
| `POST campaigns/<id>/preflight` | Contrôle avant envoi | Rend `passed`, un score, et « Audience of N » : seul endroit où lire le nombre de prospects |
| `POST campaigns/<id>/start`, `…/stop` | Démarre, arrête | **Sur accord explicite de Julien** |
| `GET campaigns/<id>/logs?limit=100` | Journal | Champ `event_type` ; juste après un démarrage, seulement `started` |
| `GET emails?limit=100` | Boîtes d'envoi | `campaign_limit` (plafond par jour), `status`, `auth_state`, `auth_checked_at` |
| `POST emails/<id>/auth-check` | Relance le contrôle SPF/DKIM/DMARC d'une boîte | Remplit `auth_state`, `auth_checked_at` |
| `PATCH emails/<id>` | Règle une boîte | `{"campaign_limit": 8}` ; touche toutes les campagnes de la boîte |
| `GET suppressions` | Liste de suppression | Paginée (`pagination.next_cursor`) ; filtre `q` sur l'adresse |
| `POST suppressions` | Bloque une adresse | `{"entries": [{"value": "<adresse>", "kind": "email", "reason": "…"}]}` : forme du workflow n8n 115 |
| `GET unibox?address=<adresse>` | Fil avec un prospect | Sans `folder`, les fils archivés manquent : ajouter `folder=archive` (2 réponses sur 4 y étaient, 24/12/2026). Tout l'espace y est mêlé, plus de 600 messages en 6 jours. Ouvrir un message : `GET unibox/<id>?mark_seen=false`, sinon il passe en « lu » jusque dans Outlook (Julien, 23/12/2026) |

Routes qui n'existent pas (404) : `campaigns/<id>/leads`, `campaigns/<id>/contacts`,
`email-accounts`, `mailboxes`, `accounts`, `deliverability`.

## Pièges

- **Ne jamais appeler `PATCH contacts`** sans identifiant : c'est une mise à jour en masse pilotée par un
  filtre, et les filtres de contacts ne sont pas fiables. Un contact se corrige dans l'interface.
  `PATCH contacts/<id>` (un seul contact, remplace toute la carte `custom_fields`) est documentée, jamais essayée ici.
- `campaign_limit` = plafond d'une boîte par jour, toutes campagnes confondues ; `daily_limit` d'une
  campagne vaut pour chaque boîte, pas pour le total (doc Warmbly, lue le 24/12/2026).
- Le garde-fou de rebond d'une campagne (`guardrail_min_sample: 10`) ne se déclenche pas sur
  7 ou 8 contacts : suivre le taux de rebond cumulé dans les journaux de toutes les campagnes du lot.
- Deux calendriers à régler : celui de la campagne (`days` 127 = 7 j/7, `schedule_windows`) et le plan de
  chaque boîte (`PUT emails/<id>/behavior`, `weekdays` 127, fin 1365 à 1380 minutes). Une boîte neuve revient au défaut,
  lundi-vendredi 9 h-18 h.
- Un démarrage après 23 h ne fait rien partir le jour même.

## Journaux d'une campagne (vérifié le 17/12/2026)

`GET campaigns/{id}/logs?limit=100&cursor=…` : 100 lignes par page, curseur dans
`pagination.next_cursor` tant que `has_more` est vrai (263 lignes lues en trois pages, sans
doublon). Une ligne `email_sent` porte `created_at` (UTC) et `metadata.contact_id`,
`account_id`, `sequence_id`. Types vus : `started`,
`email_sent`, `email_deferred`, `awaiting_next_step`, `daily_cap_reached`, `idle`. La forme d'une
ligne de rebond ou de réponse n'a pas été vue.
