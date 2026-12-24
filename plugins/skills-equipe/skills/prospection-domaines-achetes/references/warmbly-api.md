# Warmbly : ce que l'API a montré

Relevé sur l'espace Claude Agency (`https://api.warmbly.claudeagency.fr/v1/`), lot « Test 1 »,
le 17/12/2026. `scripts/warmbly.py` en tient compte : cette page sert quand il faut sortir du
script ou comprendre un refus.

## Accès

- Les scripts appellent l'API. La CLI `warmbly` existe aussi : accès dans `references/warmbly.md` de la
  skill `email-prospection`. La clé de l'espace est dans
  `~/.ssh/warmbly_claudeagency_api_key.txt`, en-tête `Authorization: Bearer`. Sur un poste qui
  ne l'a pas, la copier depuis le PC fixe (`scp desktop:…`). Ne jamais l'afficher.
- 60 requêtes par minute, 429 au-delà. Le script attend 1,2 s entre deux appels, puis 65 s et
  trois reprises sur un 429. Une boucle écrite à la main sur `contacts/search` dépasse la limite.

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
| `POST campaigns/<id>/start`, `…/stop` | Démarre, arrête | **Sur accord explicite de Julien, hors script** |
| `GET campaigns/<id>/logs?limit=100` | Journal | Champ `event_type` ; juste après un démarrage, seulement `started` |
| `GET emails?limit=100` | Boîtes d'envoi | `campaign_limit` (plafond par jour), `status`, `auth_state`, `auth_checked_at` |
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
  7 ou 8 contacts : le taux se suit avec `warmbly.py journaux`, cumulé sur les trois campagnes.
- Un démarrage après 23 h ne fait rien partir le jour même.

## Ce que le script pose sur chaque campagne

- Le corps est un gabarit par variante, tiré de `mails.py`, avec les champs du contact
  (`{{.da_question}}`, `{{.da_nom}}`, `{{.da_fait}}`, `{{.da_demande}}`, `{{.domaine}}`,
  `{{.objet}}`, `{{.FirstName}}`). Gras, apostrophes et sauts de ligne arrivent intacts.
- La signature « Julien Rayes / Claude Agency » est dans le corps, avant la ligne « stop » :
  celle des boîtes est en anglais et n'est pas ajoutée.
- `unsubscribe_mode: off` retire la ligne de retrait que Warmbly ajoute sinon sous la nôtre ;
  l'en-tête de désinscription se coupe à part, `unsubscribe_header: false`. Avec lui, le mail d'essai
  tombait dans l'onglet Promotions de Gmail ; sans lui, en Principale (21/12/2026).
- Un seul mail, sans lien, suivi des ouvertures et des clics coupé, arrêt sur réponse, 8 par
  jour, 7 j/7 8 h-23 h (Europe/Paris, décision de Julien du 19/12/2026), garde-fou de rebond à 5 %.
- Boîtes : les 8 de `SENDERS` (`scripts/warmbly.py`), 8 mails par jour chacune, 15 pour `.eu` depuis le
  20/12/2026. Elles servent aussi à d'autres campagnes actives.

## Journaux d'une campagne (vérifié le 17/12/2026)

`GET campaigns/{id}/logs?limit=100&cursor=…` : 100 lignes par page, curseur dans
`pagination.next_cursor` tant que `has_more` est vrai (263 lignes lues en trois pages, sans
doublon). Une ligne `email_sent` porte `created_at` (UTC) et `metadata.contact_id`,
`account_id`, `sequence_id` : c'est ce que lit `warmbly.py envois`. Types vus : `started`,
`email_sent`, `email_deferred`, `awaiting_next_step`, `daily_cap_reached`, `idle`. La forme d'une
ligne de rebond ou de réponse n'a pas été vue.
