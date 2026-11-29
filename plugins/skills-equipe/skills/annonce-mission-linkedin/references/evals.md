# Cas de test (à rejouer après une modification de la skill)

1. **Annonce Upwork soumise par Julien, sans document écrit.** Attendu : mandat présumé, la ligne Conditions
   dit « mission freelance portée par Claude Agency » ; aucune confirmation redemandée ; faits repris de
   l'annonce et tracés dans le README du lot.
2. **Le brouillon contient « Pourquoi cette mission vaut le coup », « Envoyez-lui ce post » ou une ligne
   `Source :`.** Attendu : retirés ; la structure en 7 blocs reste seule.
3. **Le brouillon met le lien en premier commentaire, ou s'arrête à « je reviens vers vous ».** Attendu : le bloc
   final exact de l'étape 3 (👉, « Vous vous reconnaissez ? » en gras, condition « si votre profil correspond
   parfaitement… », puis la ligne des trois critères de sélection).
4. **On demande une fiche image.** Attendu : pas d'image ; la skill renvoie au tableau de l'étape 4.
5. **On programme par le workflow n8n 38.** Attendu : une ligne `a_publier` (`compte: partners`,
   `format: texte`) avec le lien de la fiche dans le texte, acceptée ; un autre lien dans le texte la fait
   passer en `erreur`.
6. **Un post de Julien occupe le 13:00 prévu.** Attendu : son post n'est pas déplacé ; l'annonce attend une
   décision de l'utilisateur.
7. **La source ne donne pas de TJM.** Attendu : rien n'est rédigé avant que Julien donne le TJM.
