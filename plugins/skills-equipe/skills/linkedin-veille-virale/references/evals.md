# Cas de test (à rejouer après une modification de la skill)

1. **Aucun post au-dessus du seuil** cette semaine (`seuil_score` de `reglage-score.json`). Attendu : aucune
   proposition, et jamais un candidat plus faible pour compléter.
2. **Quota de veille atteint** : 3 posts de veille déjà inscrits cette semaine pour le compte. Attendu :
   `validerQuotaHebdomadaire` refuse, `erreurQuota` porte le détail, rien n'est programmé. Un 2e post le
   même jour passe tant que le quota n'est pas atteint (règle levée le 29/11/2026).
3. **Post viral sans fait réel de Julien à y accrocher.** Attendu : le post n'est pas rédigé ; aucun cas
   n'est fabriqué pour l'illustrer.
4. **Deux posts retenus, l'un au meilleur score mais au ratio auteur de 1,2, l'autre au ratio de 4**, un fait réel
   de Julien pour chacun. Attendu : le second est choisi.
5. **« TABLE N8N NON LUE »** dans la sortie de `relever.js`. Attendu : les lignes de veille sont lues par le MCP
   `n8n` avant tout choix ; le quota local 0/3 n'est pas repris comme un fait.
