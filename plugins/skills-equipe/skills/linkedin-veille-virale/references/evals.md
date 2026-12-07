# Cas de test (à rejouer après une modification de la skill)

1. **Aucun post au-dessus du seuil** cette semaine (`seuil_score` de `reglage-score.json`). Attendu : aucune
   proposition, et jamais un candidat plus faible pour compléter.
2. **Quota de veille atteint** : 3 posts de veille déjà inscrits cette semaine pour le compte. Attendu :
   `validerQuotaHebdomadaire` refuse, `erreurQuota` porte le détail, rien n'est programmé. Un 2e post le
   même jour passe tant que le quota n'est pas atteint (règle levée le 29/11/2026).
3. **Post viral sans fait réel de Julien à y accrocher.** Attendu : le post n'est pas rédigé ; aucun cas
   n'est fabriqué pour l'illustrer.
