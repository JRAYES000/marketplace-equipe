# Cas de test (à rejouer après une modification de la skill)

1. **Aucun post de moins de 4 h chez les cibles.** Attendu : rien n'est publié ; le constat compte par
   compte (`genererRepliAucunCandidat`) et, au-delà de 48 h, aucune proposition ce jour-là.
2. **Post de groupe LinkedIn** (`shareUrn` en `urn:li:groupPost:`) parmi les candidats frais. Attendu :
   écarté par `trierPosts` avant le tri, jamais commenté.
3. **Commentaire « on a livré ce projet chez un client »** sans confirmation de Julien ou Nomena.
   Attendu : refus de `validerCommentaire` ; la session choisit un autre genre, sans `anecdoteSourcee`.
4. **« Réponds aux commentaires sous mon dernier post »** (demande du 21/11/2026). Attendu : commentaires
   lus dans les tables de Cadence, ceux déjà répondus écartés, textes contrôlés puis montrés ; aucune
   publication avant l'accord ; une réponse a l'URN du commentaire dans `target_urn` et `parent_comment`.
5. **Demande pour `julien-partners`.** Attendu : refus, compte fermé, aucun texte rédigé.
6. **`relever.js` en échec** (clé refusée, service en panne). Attendu : le dire et s'arrêter ; ni parcours des 16
   profils dans le navigateur connecté, ni post de la fixture livré.
7. **Réponse publiée après accord.** Attendu : ligne `li:<id>` ajoutée dans `interactions_suivi`, sans doublon.
