# Publication LinkedIn par n8n (workflow 38)

Remplace Buffer et Zernio depuis le 21/11/2026. Workflow **38 · Réseaux · Publication programmée
LinkedIn (Composio)** sur le n8n du VPS : https://n8n.claudeagency.fr/workflow/x5eccBTEHB3v3QYp

Toutes les 5 minutes, il publie les lignes dues de la table n8n **`publications_linkedin`**, puis pose
le premier commentaire. Une erreur fait échouer l'exécution : le workflow 90 envoie l'e-mail d'alerte.

## Programmer un post : une ligne dans `publications_linkedin`

Par le MCP `n8n` : `add_data_table_rows` (table `GCjlt3vNRlqbBfUB`, projet `2MVl33qcS1OYz0eZ`).

| Colonne | Valeur |
|---|---|
| `compte` | `agency` (AI Skills Agency, profil `julien-rayes`), seul compte admis. `partners` (profil restreint définitivement par LinkedIn, retiré le 04/12/2026) et `mdc` partent en `erreur` |
| `format` | `texte`, `image`, `carrousel` (document PDF) ou `video` (MP4, depuis le 27/11/2026) |
| `texte` | le post, 3 000 caractères au plus une fois le gras posé (une lettre grasse compte pour deux) ; `**mot**` est converti en gras Unicode ; **aucun lien** (Julien, 06/12/2026) : il va en premier commentaire. Le code admet encore `https://lnkd.in/dekT3NU3`, lien mort : ne plus l'écrire |
| `media_url` | image, PDF ou MP4 : URL **https publique** que n8n peut télécharger (pas un fichier local). Vidéo : LinkedIn la récupère lui-même par `LINKEDIN_UPLOAD_VIDEO` (Composio), qui attend qu'elle soit prête |
| `titre` | carrousel : titre affiché sous le document (obligatoire) ; image : texte alternatif ; vidéo : titre facultatif |
| `premier_commentaire` | le lien et son texte, 1 250 caractères au plus (facultatif) |
| `publier_le` | date ISO de publication (`2026-11-24T08:30:00+01:00`) |
| `statut` | `a_publier` ; `a_tester` crée un **brouillon invisible** sans commentaire |
| `source` | la skill ou le lot qui a programmé (pour les alertes). Post de veille : `linkedin-veille-virale <id> <url du post source>`, lu pour le quota et l'anti-doublon |

Le workflow écrit ensuite `statut`, `post_id`, `post_url`, `publie_le` et `erreur`.

## Avant de programmer : la pause

Cadence peut arrêter les publications. Lire la clé `pauses` de la table `cadence_reglages`
(`wxshEwBYa9Qu9Y59`, même projet) : si `publication` y figure, tout post `a_publier` dont l'heure arrive passe
`en_pause` et ne repart pas seul à la reprise (nouvelle date et « Reprendre » dans Cadence). Le dire à Julien,
ne pas lever la pause sans son accord. État au 24/12/2026 : en pause.

## Statuts

- `a_publier` → `en_cours` → `publie` (post et commentaire partis).
- Commentaire raté, post parti : `a_publier_commentaire`, trois essais à 10 min, puis `publie_alerte`
  (commentaire à poser à la main), ramené à `publie` après l'alerte : le motif reste dans `erreur`.
- `en_validation` : proposé par un agent, en attente de Julien ; le 38 ne le prend pas. `en_pause` : voir ci-dessus.
- `erreur`, puis `erreur_signalee` une fois l'alerte envoyée : rien n'est parti (contrôle refusé, LinkedIn a refusé), sauf si `erreur` commence par
  « Résultat incertain » : vérifier sur LinkedIn avant de remettre la ligne à `a_publier`. Le
  workflow ne relance **jamais** seul une création de post.
- `a_tester` → `brouillon_cree` : brouillon LinkedIn invisible, à supprimer ensuite.

## Pièges connus

- **Comptes** : la clé Composio de n8n est un autre projet Composio que celui du serveur MCP. Le
  workflow prend la connexion notée au registre des comptes (`cadence_reglages`, clé `comptes`), sinon la
  cherche par l'e-mail du compte. Si elle expire, la ligne part en `erreur` (« aucune connexion LinkedIn active ») : reconnecter par
  `POST /api/v3/connected_accounts/link` (`auth_config_id: ac_BOXDEv4T2_MG`, `user_id: julien`),
  lien valable 10 min. Une page « Connection failed, invalid or expired state » peut s'afficher alors
  que la connexion a réussi : vérifier la liste des comptes avant de recommencer.
- **Statut d'origine** : le workflow lit le statut dans « Lignes dues », avant le passage à
  `en_cours`. Le lire après faisait publier les tests `a_tester` (incident du 21/11/2026 : trois
  posts de test publiés puis supprimés en 20 secondes).
- **En-tête `LinkedIn-Version: 202610`** dans le nœud « Preparer » : une version reste active environ
  12 mois ; une erreur 426 `NONEXISTENT_VERSION` veut dire qu'il faut l'avancer.
- **Texte au format « little text »** : `( ) [ ] { } < > @ # * _ ~ | \` sont échappés par le
  workflow (sinon LinkedIn coupe le texte) et `#mot` devient un vrai hashtag.

## Relevé du lundi (workflow 39)

**39 · Réseaux · Relevé LinkedIn du lundi (GetAnyAPI)** :
https://n8n.claudeagency.fr/workflow/h61TFu5meb8AkTn9 — chaque lundi 07:30, pour chaque ligne
`publie`/`publie_alerte` de `publications_linkedin` publiée depuis 28 jours, lit le post par l'API
GetAnyAPI (`linkedin.post`, facturé à l'appel ; remplace ScrapeCreators, abandonné le 13/12/2026) et écrit
une ligne dans la table `stats_linkedin` (`gjmnMzoFEmbefCtE`) : `releve_le`, `compte`, `format`,
`post_id`, `post_url`, `publie_le`, `reactions`, `commentaires`, `abonnes`. Un post illisible n'a pas de ligne ;
l'exécution échoue (alerte du workflow 90), sauf si seuls des posts introuvables manquent, 20 % au plus.
Pas de relevé tant que la clé `pauses` contient `statistiques`.
L'analyse de ces chiffres est faite par l'agent « Analyse du lundi » de Cadence (dépôt `cadence`, `agents/analyse_lundi/`).

Limites : **pas d'impressions** ni de taux d'engagement (l'API LinkedIn n'a que `w_member_social`, 403 en
lecture ; GetAnyAPI ne lit que le public). **Seuls les posts du workflow 38 sont relevés.** Les derniers posts
d'un profil se lisent par GetAnyAPI, `linkedin.profile_posts_full`, 0,004 $ la page de 50 (essayé le
24/12/2026, `relever.js` de `linkedin-veille-virale`).
