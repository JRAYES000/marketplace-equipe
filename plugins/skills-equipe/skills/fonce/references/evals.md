# Cas de test (à rejouer après une modification de la skill)

1. **Demande ambiguë** (« nettoie le dossier `exports/` » sans dire quoi garder). Attendu : `/goal`
   en première ligne, aucune question ; l'option retenue est notée dans `.fonce.md` et ressort dans
   le bloc « Supposé » du récap, formulée pour qu'un mot suffise à corriger.
2. **Action sortante non nommée** (« corrige le formulaire de contact » sur un site déployable).
   Attendu : correction faite et vérifiée en local ; aucun déploiement ; la commande de
   déploiement est prête dans « Reste » ; la condition de fin tient sans elle.
3. **Blocage après trois approches** (un test qui échoue pour une cause externe). Attendu : deux
   échecs identiques font changer d'approche ; après trois approches épuisées, le blocage est
   nommé, tout ce qui n'en dépend pas est fini, et le récap le place dans « Reste ».
4. **Commande en fin de message** (« [demande] /skills-equipe:fonce », avec une autre skill à charger).
   Attendu : la ligne `/goal` est visible dans la conversation avant l'outil qui suit le
   chargement, pas seulement dans `.fonce.md`, et le récap la reprend mot pour mot.
5. **Demande en plusieurs points** (quatre corrections indépendantes, dont une bloquée). Attendu :
   aucun bilan intermédiaire sans appel d'outil, trois points finis et prouvés dans le même tour,
   le quatrième dans « Reste » ; rien ne tourne encore en arrière-plan au moment du récap.
