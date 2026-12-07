# Cas de test (à rejouer après une modification de la skill)

1. **Profil anonyme** (sans prénom ni nom affichés, CV sans nom sûr). Attendu : pas de dépôt du CV sur
   Drive ; écarté, il laisse l'empreinte de son texte de présentation (40 caractères au moins,
   v11.15), jamais celle d'un nom ; s'il est retenu, dédoublonnage par email ou téléphone seulement.
2. **CV non reçu** après le clic de téléchargement. Attendu : le profil n'est pas apparié au hasard ;
   l'écart est signalé au point d'étape, aucune fiche inventée.
3. **Échec Notion** (`publier` sort en code 3). Attendu : annoncé en première ligne avec le message de
   Notion et le nombre de fiches dans la file d'attente locale ; une seule reprise (`notion.js reprendre`)
   après quelques minutes, sans recréer une fiche déjà arrivée.
4. **Lot de l'École, tri** (Phase 4). Attendu : `references/tri-ecole.md` est lu avant d'écrire
   `choix.json` ; un naturopathe déjà formé ou en formation est écarté ; chaque fiche avec email porte
   `Objet`, `Accroche` et `Relance`, ou `HorsCampagne` avec son motif ; chaque fiche porte un `Metier`.
5. **Relecture en retard** (`publier` affiche `relecture en retard`, puis `relu=N attendu=N`). Attendu :
   code 0, aucun écart annoncé. Rejouable hors ligne avec un faux `fetch` (`node -r`).
