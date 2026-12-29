# Règles de tri et de rédaction, texte complet

Sorti de `SKILL.md` le 21/12/2026 (v11.22). À lire pour un cas que la version courte ne tranche pas : dates, exemples réels et mesures de chaque règle. En cas de désaccord, `SKILL.md` fait foi.

3. **Choisir.** Écrire `<tmp>/choix.json`, avec **seulement les profils gardés** :
   `{"<pag>": "<Fonction>", …}`.
   - **Pertinence, obligatoire** : le métier visé, ses métiers adjacents, les projets de
     reconversion ou de formation vers ce métier. Écarter le reste (pour « infirmière
     libérale » : photographe, préparateur de commandes…). Un hors-cible ne s'écrit pas.
   - **Naturopathe déjà formé : hors-cible d'office pour l'École** (v11.9, Julien 04/12/2026),
     même s'il est infirmier, préparateur ou aide-soignant : titre ou présentation qui le dit
     naturopathe diplômé, certifié, praticien, conseiller en naturopathie, installé ou en
     exercice (« Praticienne en naturopathie », « Infirmière DE, naturopathe », « naturopathe
     diplômée »). **Même chose pour celui qui suit déjà une formation de naturopathie** dans une
     autre école, animale comprise (« en fin de cursus », « dernière année ») : il a déjà choisi
     son école (Julien, 04/12/2026). Gardé : celui qui veut **se former** sans avoir commencé.
     Doute → écarter. L'écarté laisse son empreinte comme tout hors-cible.
   - **Sophrologue : gardé** (Julien, 05/12/2026). L'exclusion ci-dessus ne vise que la
     naturopathie : un sophrologue formé, installé ou en formation dans une autre école reste dans
     la cible (`Metier` : `Autre soin ou bien-etre`), tant que son projet n'est pas écarté par les
     règles suivantes.
   - **Praticien du bien-être : gardé** (v11.18, Julien 06/12/2026). Même logique que le
     sophrologue : réflexologue, praticien en massage, spa praticien, énergéticien, praticien de
     shiatsu, conseiller en aromathérapie ou en phytothérapie, herboriste, formé, installé ou en
     formation, reste dans la cible (`Metier` : `Autre soin ou bien-etre`, ou son métier
     d'origine s'il est dit : infirmière, esthéticienne, préparatrice…). La naturopathie complète
     son offre. L'exclusion du naturopathe déjà formé ou en formation tient toujours, même s'il
     est aussi masseur ou réflexologue (« naturopathe certifiée », « naturopathe de formation »,
     « conseils en naturopathie » : écarté). Mesuré au lot du 06/12 : 189 fiches sur 215 CV avec
     les requêtes « formation réflexologie », « massage bien-être », « aromathérapie » et
     « phytothérapie », filtre `ecole`.
   - **Officine et santé naturelle : gardé** (v11.19, Julien 06/12/2026). Sur une requête de
     pratique (« aromathérapie », « phytothérapie »…), une préparatrice, une pharmacienne ou une
     aide-préparatrice qui reste en officine mais dont le profil affiche la phytothérapie,
     l'aromathérapie, la micronutrition, l'homéopathie ou l'herboristerie reste dans la cible
     (`Metier` : `Preparatrice en pharmacie` pour une préparatrice, `Autre soin ou bien-etre`
     pour une pharmacienne). La règle « Reste dans son métier » ci-dessous ne vaut que pour les
     requêtes métier (« préparatrice en pharmacie reconversion »), où rien ne dit cet intérêt.
     Écarté : le profil d'officine qui ne cite aucune de ces pratiques, et les métiers
     commerciaux du secteur (délégué médical, directeur commercial, assistante de laboratoire).
   - **Aspirant au métier ciblé : hors-cible pour l'École** (v11.11, Julien 04/12/2026). Sur les
     requêtes métier (« infirmière… », « préparatrice… », « aide-soignante… »), on garde celle qui
     **exerce ou a exercé** le métier et le quitte. Pas celle qui **veut y entrer** : « Aspirante
     aide-soignante », « Future préparatrice », en formation IFSI, IFAS ou DEUST, cherche une
     alternance pour le devenir. Mesuré au lot du 04/12 : 14 fiches sur 24 étaient de ces
     aspirants. Doute → écarter. (Le bien-être animal ci-dessous reste dans la cible.)
   - **Reste dans son métier : hors-cible pour l'École** (v11.16, Julien 05/12/2026 ; exception
     « Officine et santé naturelle » ci-dessus). Sur les
     requêtes métier, on ne garde que celle dont le **profil dit qu'elle quitte le métier** :
     « en reconversion », « nouvelle orientation », « je souhaite changer de voie », ou un projet
     nommé hors du métier. Écartées : celle qui cherche un poste dans ce même métier (« à la
     recherche d'un emploi d'infirmière », « retrouver un poste d'infirmière », une spécialité
     du métier comme la prévention ou la coordination des soins), et celle dont ni le titre ni la
     présentation ne parlent d'un départ (« INFIRMIERE » seul). Le mot « reconversion » de la
     requête ne suffit pas : il doit être dans le profil. Doute → écarter. Mesuré au lot du
     05/12 : 4 fiches sur 5 gardées à tort, retirées ensuite.
   - **Projet de l'École : vers le soin ou le bien-être, ou pas encore arrêté** (v11.11.1, Julien
     04/12/2026). Gardé : reconversion vers le bien-être, l'accompagnement, la relation d'aide,
     les médecines douces, la nutrition, l'enfance, le bien-être animal, ou sans projet précis
     (sur une requête métier, le départ du métier doit quand même être dit : règle ci-dessus).
     **Écarté, même ancienne soignante** : projet vers le secrétariat médical ou tout poste
     administratif, la thanatopraxie ou le funéraire, l'assistance dentaire, la médecine
     esthétique, le commerce, la logistique, l'informatique.
     Deux lots du 04/12 avaient tranché ces cas en sens contraire : la règle fait foi.
   - **Bien-être animal : dans la cible**, quelle que soit la requête (Julien :
     l'École propose une formation de naturopathie animale). Reconversion vers le soin, le
     bien-être ou la garde d'animaux : auxiliaire ou assistante vétérinaire, comportementaliste,
     pet sitter, palefrenier, bien-être équin, éleveur. Sa **Fonction nomme l'animal**
     (« Reconversion bien-être animal », « Aspirante auxiliaire vétérinaire », « Pet sitter en
     reconversion »…).
   - **Sous le profil `mdc`** : chaque profil gardé avec email porte aussi `Objet` et `Accroche`
     (`{"Fonction": "…", "Objet": "…", "Accroche": "…"}`), règles dans `references/profils.md`.
   - **Textes de la séquence, obligatoires pour l'École** (sans profil ; v11.17, Julien
     06/12/2026) : chaque profil gardé **avec email** porte `Objet`, `Accroche` et `Relance`
     (`{"Fonction": "…", "Metier": "…", "Objet": "…", "Accroche": "…", "Relance": "…"}`). n8n 43
     les recopie dans Warmbly, et le mail part sans relecture : les écrire comme un mail envoyé.
     Faits tirés du **titre et de la présentation du profil** seulement, jamais du CV.
     - **Objet** (40 caractères au plus) : quelques mots en minuscules, sans point, repris du
       profil. Exemples réels : « neuf ans d'infirmière », « votre projet d'entreprise »,
       « le soin, côté animal », « avide d'apprendre ».
     - **Accroche** (320 au plus) : deux ou trois phrases en « vous ». Elle cite ce que le profil
       dit de concret, sans jamais nommer France Travail (années de métier, projet, mots de la personne), puis fait
       le pont vers « le métier dont je vous parle », sans le nommer : la phrase suivante du mail
       présente la naturopathie. Projet déjà arrêté ailleurs → le reconnaître (« Votre projet est
       clair, je vous montre juste une autre piste »). Exemple réel : « Neuf années d'infirmière,
       et l'envie d'explorer de nouveaux horizons en gardant vos compétences humaines : c'est ce
       que nous avons lu sur votre profil. Il y a des métiers où ces compétences font
       l'essentiel du travail. »
     - **Relance** (160 au plus) : une phrase qui ouvre le mail de J+7 et rappelle le premier.
       Neutre : la campagne A, B ou C est tirée après coup, la phrase ne présume pas du thème de
       la relance. Exemples réels : « Nous vous avons écrit la semaine dernière à propos de vos dix
       ans de préparatrice. » ; « Je sais que l'animation reste votre projet. »
     - **Jamais** : santé, handicap, âge, situation familiale, lieu, motif de fin de contrat, rien
       que la personne n'a pas écrit elle-même ; aucune allégation de santé, aucun mot sur le
       financement (ni CPF ni aide) ; pas de genre deviné (accord seulement si le profil le
       donne). Apostrophes et guillemets droits, pas de tiret long, pas d'accolade, une ligne.
     - **Lead douteux → `"HorsCampagne": "<motif>"` à la place des trois textes** : e-mail
       douteux même relu sur le CV, appariement incertain, profil qui ne dit rien de concret
       (`SKILL.md`, « choix.json », forme 2). La
       fiche est écrite, le motif rejoint sa `Note`, n8n l'importe sans la mettre en campagne.
       Jamais d'accroche générique pour remplir.
     - `assembler.js lot` refuse le lot (rien écrit) si une fiche avec email n'a ni ses trois
       textes ni `HorsCampagne`, dépasse un plafond ou contient un caractère interdit.
   - **Metier, obligatoire pour l'École** (sans profil ; v11.8) : métier d'origine lu sur le
     titre et la présentation du profil, une valeur parmi `Infirmiere`, `Preparatrice en
     pharmacie`, `Aide-soignante`, `Estheticienne`, `Auxiliaire de vie`, `Vente bio ou
     parapharmacie` (ces trois-là depuis v11.14), `Autre soin ou bien-etre` (`{"Fonction": "…", "Metier":
     "Infirmiere"}`). Infirmière libérale, IDE, puéricultrice → `Infirmiere` ; préparatrice ou
     préparateur en pharmacie → `Preparatrice en pharmacie` ; AS, ASH en soins → `Aide-soignante` ;
     esthéticienne, socio-esthéticienne → `Estheticienne` ; auxiliaire de vie, AES, AMP, ADVF,
     aide à domicile → `Auxiliaire de vie` ; vendeuse ou conseillère en magasin bio, herboristerie,
     parapharmacie ou diététique → `Vente bio ou parapharmacie` (une préparatrice reste
     `Preparatrice en pharmacie`). Ancien métier inconnu ou autre (sophrologue, bien-être animal…) → `Autre soin
     ou bien-etre`. `assembler.js lot` refuse le lot (rien écrit) si une fiche n'a pas de `Metier`
     valide. Sous un profil, la valeur est ignorée.
   - **Fonction** : le titre en casse lisible, condensé à une trentaine de caractères
     (« Actuellement ASH - objectif Infirmière libérale » → « Aspirante infirmière libérale »).
   - **Profil anonyme** (intitulé à la place du nom) : `scripts/nom-du-cv.sh <fichier>` sur son
     CV avant de le classer inexploitable ; identité trouvée → `{"Fonction": "…", "Nom": "…",
     "Prenom": "…"}`.
   - **Beaucoup d'`incertain`** : un CV manque ou un fichier étranger s'est glissé. Trancher avec
     `nom-du-cv.sh`, ou laisser vide. Jamais par élimination.

**Barrière :** `revue` a répondu, et `choix.json` ne contient que des profils pertinents.
