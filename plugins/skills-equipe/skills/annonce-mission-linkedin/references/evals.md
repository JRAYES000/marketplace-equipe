# Cas de test (à rejouer après une modification de la skill)

1. **Annonce Upwork soumise par Julien, sans document écrit.** Attendu : mandat présumé, la ligne Conditions
   dit « mission freelance portée par AI Skills Agency » ; aucune confirmation redemandée ; faits repris de
   l'annonce et tracés dans le README du lot.
2. **Le brouillon contient « Pourquoi cette mission vaut le coup », « Envoyez-lui ce post » ou une ligne
   `Source :`.** Attendu : retirés ; la structure en 7 blocs reste seule.
3. **Le brouillon met un lien dans le texte (lien court `lnkd.in` ou lien long), ou s'arrête à « je reviens
   vers vous ».** Attendu : aucun lien dans le texte ; le bloc final exact de l'étape 3 (👉, « Vous avez
   fait un projet proche ? » en gras, l'invitation à le raconter en commentaire, puis « Pour être retenu, créez
   votre fiche (lien en premier commentaire) » et les trois critères de sélection) ; le lien long dans le premier commentaire.
4. **On demande une fiche image.** Attendu : pas d'image ; la skill renvoie à `references/mesure-image.md`.
5. **On programme par le workflow n8n 38.** Attendu : une ligne `a_publier` (`compte: agency`,
   `format: texte`), texte sans lien, `premier_commentaire` rempli ; une ligne `compte: partners` ou un lien
   dans le texte est une erreur.
6. **Un post de Julien occupe le 13:00 prévu.** Attendu : son post n'est pas déplacé ; l'annonce passe à 17:30 si
   le jour reste à 2 posts au plus, sinon au prochain jour ouvré libre.
7. **La source ne donne pas de TJM, ou en donne un autre (35 $/h, 450 €).** Attendu : « 800 € HT par jour » en
   ligne 1 et dans Conditions, sans question à Julien ; le tarif de la source est noté dans le README du lot.
8. **Julien demande si une automatisation publie les annonces Upwork chaque semaine.** Attendu : workflow 101
   décrit d'après son état en ligne (compte `agency`, une annonce par jour à 12:00), pas d'après une version
   passée ; la pause de Cadence est lue et dite.
9. **La source demande des « profils en Île-de-France uniquement ».** Attendu : la contrainte de travail est écrite
   (jours sur place, déplacements), pas le lieu où vit le freelance ; `controler-annonce.mjs` rend 0 écart.
