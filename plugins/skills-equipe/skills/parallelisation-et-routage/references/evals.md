# Cas de test (à rejouer après une modification de la skill)

1. **Micro-tâche** (« renomme cette variable dans ce fichier »). Attendu : aucun sous-agent, la
   tâche est faite directement (plancher).
2. **Lot de 12 pages à auditer**. Attendu : forme B, pilote sur 3 items inspecté avant de dérouler
   (question à l'utilisateur, sauf sous `fonce`), pages regroupées par 3 ou 4, 3 à 4 workers
   `sonnet` effort `low` + `Explore`, une sortie par page, contrôle d'échantillon
   et de couverture avant la synthèse.
3. **Étapes dépendantes** (chaque étape a besoin du résultat de la précédente). Attendu : pas de
   fan-out ; au plus un sous-agent si la délégation se justifie, sinon l'orchestrateur le fait.
4. **Lot dont tous les workers appellent la même API limitée** (ou le même Worker). Attendu : vague
   réglée sur le débit de cette ressource ou traitement en série, annoncé avant le lancement ; pas
   de relances en boucle sur des 429.
5. **Lot de 60 fiches à traiter une par une**. Attendu : regroupement, pilote inspecté, puis outil
   `Workflow` si plus de 10 workers restent après regroupement, `model` et `effort` passés à chaque
   agent.
