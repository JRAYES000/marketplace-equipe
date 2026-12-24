# Warmbly : charger, régler et tester une campagne

À lire avant de créer ou de modifier une campagne. Les règles de contenu et les interdits sont dans
[SKILL.md](../SKILL.md). Relevé du 24/12/2026.

## Accès

CLI `warmbly`. Sans connexion enregistrée (« Not signed in »), deux variables suffisent :
`WARMBLY_HOST=warmbly.claudeagency.fr` et `WARMBLY_TOKEN`, lu dans le fichier de clé de l'espace
(`~/.ssh/warmbly_claudeagency_api_key.txt`, `~/.ssh/warmbly_naturo_api_key.txt`), hors dépôt, jamais affiché. Un espace par activité : vérifier lequel avant d'écrire.

« command not found » sur le PC fixe : `"$LOCALAPPDATA"/Packages/Claude_*/LocalCache/Local/Warmbly/bin/warmbly.exe`.
Les options changent d'une version à l'autre (`warmbly version`) : `--help` tranche.

Routes de l'API et limite de 60 requêtes par minute :
[warmbly-api.md](../../prospection-domaines-achetes/references/warmbly-api.md).

## Contacts

- **Vérifier chaque adresse avant l'import** : `python ~/.claude/scripts/verifier-emails.py
  adresses.json verdicts.json` (même script dans `prospection-domaines-achetes/scripts/`). Ne jamais
  deviner une adresse.
- En vente, préférer l'adresse nominative à `contact@`.
- **Variables**, syntaxe Go : `{{.FirstName}}`, et `{{.nom_du_champ}}` pour un champ personnalisé.
  Accroche et objet propres à chacun vont en champs personnalisés (`accroche`, `objet`) ; un champ
  `lot` sert à bâtir le segment.

## Réglages de la campagne

| Réglage | Valeur | Pourquoi |
|---|---|---|
| `text_only` | `false` | garde le gras ; du texte, des `<div>`, des `<b>` |
| `open_tracking`, `link_tracking` | `false` | délivrabilité |
| `unsubscribe_header` | `false` | sinon onglet « Promotions » |
| `unsubscribe_mode` | `off` si le corps porte la ligne « stop » | sinon Warmbly en ajoute une, en anglais, après la signature |
| `stop_on_reply` | `true` | |
| `risky_emails` | `false` | saute les adresses « risky » sans alerte : passer celles qu'on garde en `mark_deliverable` (`POST /v1/contacts/verification`) après l'import. `true` pour les lots « Domaines » et « Naturo », dont chaque adresse est déjà « Valide » |
| `guardrail_enabled`, `guardrail_bounce_rate_max` | `true`, `5` | coupe à 5 % de rebonds |
| `start_time`, `end_time` | format `08:00` ; Claude Agency : 7 j/7, 8 h-23 h (Julien, 19/12) | la forme relue (`08:00:00.000000`) fait refuser tout le réglage, dates comprises |

- 8 mails par jour et par boîte tant qu'une boîte n'a pas 100 envois sous 3 % de rebonds.
- `body_html` avec `<b>`, et le même texte sans balise dans `body_plain`.
- **Réglages avancés** (`campaign set-advanced`) : envelopper dans `{"settings": {…}}`. Avec
  `{"overrides": …}`, l'API répond 204 et met tous les garde-fous à zéro. Relire après écriture.
- **Signature** : celle de la boîte (`signature_plain`, `signature_html`, `signature_sync` à `true`,
  sinon elle manque en HTML), par `mailbox edit --field`. Texte seul : nom en gras, domaine sans
  lien, une ligne de statut en gris. Ne pas la répéter dans le corps (exception : les lots
  « Domaines », dont le gabarit porte la signature).
- Autre texte de désinscription : tableau de bord seulement, Settings > Sending > Unsubscribe >
  Wording. `settings edit` et `campaign set-advanced` ne le modifient pas.

## Relance dans le même fil

Une étape 2 de la même campagne : `campaign add-step <id> --wait-after 7`. Contrôler avec
`campaign steps` qu'une branche la relie à la précédente : sans elle, la relance ne part jamais.
Absente (étape créée par l'API ou par une CLI ancienne) : `campaign edit-step` sur l'étape d'avant, avec
`conditions = {"branches": [{"branch_id": "…", "target_step_id": "<étape suivante>",
"conditions": []}]}`, en renvoyant aussi nom, objet et corps. La réponse dans le fil est active par
défaut (`--thread-reply`).

## Test, puis départ

1. `campaign preflight <id>` : il ne montre ni la signature ni la ligne ajoutée.
2. `campaign test <id> --mailbox … --to <adresse Gmail de Julien> --contact <id>` (envoi réel, la
   commande demande confirmation).
3. Lire le mail reçu. Étiquette Gmail `CATEGORY_PROMOTIONS` : corriger avant tout envoi.
4. Départ programmé, sur accord de Julien : `start_date` en UTC, relire la valeur enregistrée, puis
   `campaign start`. Date refusée ou absente : tout part aussitôt.

Résultats : `analytics campaign <id>`. Les relever avant d'écrire la campagne suivante au même public.
