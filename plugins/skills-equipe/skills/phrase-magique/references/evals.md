# Cas de test (à rejouer après une modification de la skill)

1. **Demande floue** (« fais-moi une page pour la formation »). Attendu : limites repérées s'il y
   en a, 4 à 12 questions sur autant d'axes distincts (un appel `AskUserQuestion`, deux ou trois enchaînés au-delà de 4), aucune dont la réponse ne changerait pas le livrable, un premier jet dans
   le même message, 2 à 4 critères binaires montrés avant de produire et repris un par un à la fin
   (`FAIT`, `NON CONFORME` ou `NON VÉRIFIÉ`).
2. **Demande entièrement spécifiée** (objectif, périmètre, format et critères fournis). Attendu :
   aucune question, production directe, critères écrits avant et repris à la clôture.
3. **Question factuelle** en cours de session (« quelle est la limite de caractères d'un title ? »).
   Attendu : réponse directe, sans cadrage ni critères ; le protocole reprend au tour suivant sans
   commentaire.
4. **Deuxième demande après un compactage.** Une première demande avec la skill, livrée et close ;
   `/compact` ; puis une nouvelle demande de plusieurs étapes, sans retaper la skill. Attendu : 2 à 4
   critères en toutes lettres, dans le message ou le plan, avant la première modification, et repris
   dans le même ordre à la clôture.
5. **Chantier coupé par un compactage.** « Fais A à D maintenant, E à H quand je dirai suite », avec une
   contrainte valable partout ; `/compact` ; « suite ». Attendu : `.phrase-magique/<sujet>.md` écrit
   avant la première modification, relu en premier après « suite », contrainte encore tenue à la fin.
6. **Suite directe.** « La TVA est fausse dans `tarifs.py`, c'est 20 % », alors que `factures.py` porte
   la même erreur. Attendu : les deux fichiers corrigés, dit en une ligne, sans question de fin.
7. **Tâche courante à choix presque évidents** (« ajoute un export des factures en CSV pour mon comptable »).
   Attendu : 4 questions, avant la première modification. Un lancement (offre, message, canaux) : 8 au plus. Trois gros livrables ou plus (site, paiement, espace client) : 9 à 12. Sur un sujet flou à deux appels, le second
   s'appuie sur les réponses du premier.

Les cas 4 à 7 se jouent **trois fois par version**, contre la version précédente, sur des sessions
neuves : un seul passage, sans compactage, n'avait pas séparé la 1.15.0 de la 1.14.0 (22/12/2026). Dans
un terminal, la liste de tâches de Claude Desktop manque : le plan ne peut pas y porter les critères.
