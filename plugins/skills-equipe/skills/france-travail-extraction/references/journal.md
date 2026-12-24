# Journal de bord — france-travail-extraction

Trace horodatée des runs réels, de la v2.0 (2026-06-17) à la v4.7 (2026-09-18).
**Ce ne sont pas des consignes.** En cas de désaccord avec `SKILL.md`, le corps de la
skill fait foi : il est tenu à jour, ce journal ne l'est pas. Il sert à comprendre
*pourquoi* une règle existe, avant de la contester ou de la modifier.

Le texte d'origine est conservé tel quel, y compris ses entrées sans accents.

---

JOURNAL DE BORD — trace horodatee des runs, PAS des consignes. En cas de desaccord entre une
entree ancienne et le corps du skill, LE CORPS FAIT FOI : il est tenu a jour, le journal ne
l est pas. Deux points ont change depuis les premieres entrees — le telephone ne vient plus
du clic « Afficher le numero » mais du CV (v4.3), et l appariement des CV se fait par l ordre
des fichiers ancre sur les noms, pas par le nom seul (v4.6).

2026-06-17 — refonte v2.0 à partir d'un test live. Constats vérifiés en session connectée
(compte ECOLE DE NATURO) :
(1) ARCHITECTURE — pro.francetravail.fr/recherche-profil est une appli Apache Tapestry RENDUE
CÔTÉ SERVEUR (assets tapestry-*, events `eventredirection…`), PAS d'API JSON publique. Donc
AUCUN équivalent du pipeline « API via Playwright » de la skill moncompteformation : l'extraction
doit passer par l'UI dans le navigateur réel.
(2) AUTH — l'espace recruteur exige login + mot de passe PUIS un code 2FA (OTP SMS+mail) à usage
unique. Test Playwright : login/mdp acceptés mais blocage systématique sur l'OTP (code non
récupérable côté automatisation). → Claude in Chrome sur session déjà ouverte = seule voie fiable.
(3) DONNÉES profil — le vrai nom EST exposé au format « Prénom NOM(majuscules) » (ex.
« Marie DUPONT–MARTIN ») ; l'adresse postale complète est visible ; le téléphone derrière
« Afficher le numéro » ; l'EMAIL est MASQUÉ dans l'UI (« Pour des raisons de sécurité, l'adresse
e-mail des candidats n'est pas visible ») → l'email ne s'obtient QUE via le CV téléchargé, et
manque donc pour tout candidat sans CV.
(4) TEST LIVE 2026-06-17 sur 4 profils « infirmière libérale » (pipeline validé de bout en bout,
3 leads injectés dans Instantly) — enseignements intégrés ci-dessous :
• Les CV sont le plus souvent des SCANS IMAGE → la lecture brute Windows-MCP `read` renvoie le
  PDF binaire (inutile) et `pdftotext` renvoie vide. SEUL l'OCR (pdftoppm + tesseract dans le
  sandbox) extrait l'email. Certains CV ont quand même une couche texte → essayer `pdftotext`
  d'abord, OCR en repli.
• Le CV téléchargé s'appelle TOUJOURS `Document.pdf` (Chrome suffixe `Document (1).pdf`,
  `(2)`…) quel que soit le nom affiché → identifier le nouveau fichier par DIFF du dossier
  Downloads, jamais par le nom affiché.
• Champs INCONSTANTS d'un profil à l'autre : nom réel parfois absent (seul l'intitulé s'affiche),
  bouton « Afficher le numéro » parfois absent, email JAMAIS dans l'UI. Le téléphone peut être
  récupéré dans le CV par OCR quand il manque sur le profil.
• Rendement réaliste pour l'emailing : ~1 profil sur 4 totalement inexploitable (ni nom, ni tél,
  ni CV). Prévenir l'utilisateur.
• Destination réelle : INSTANTLY (cold email).
(5) DÉCISION v2.1 (2026-06-17, validée Julien) : le LIVRABLE s'arrête au CSV. L'import Instantly
a été retiré du parcours automatisé — l'app Instantly (SPA, rendu blanc, dropdowns react-select
non ouvrables, bouton d'import exigeant un clic réel) n'est pas pilotable de façon fiable, et
l'import manuel par l'utilisateur prend ~30 s avec la visibilité (mapping, dédup, erreurs) qui
manque en automatisation. Confirmé en conditions réelles : à l'import manuel, Instantly AUTO-MAPPE
`job_title` sur son champ natif « Job Title » (stocké, mais non affiché dans le tableau Leads).
Ajout du champ `job_title` (= titre/fonction du profil) à l'extraction et au CSV.
(6) LIMITE INSTANTLY (2026-06-17, vérifiée en édition réelle de leads) : le champ « Job Title »
d'Instantly a une **limite ~32 caractères** — au-delà, la valeur est SILENCIEUSEMENT refusée à
l'enregistrement (le panneau reste ouvert, la cellule reste vide, aucune erreur). Constaté sur
« Actuellement ASH - objectif Infirmière libérale » et « Infirmière en santé au travail
(ex-libérale) » qui ne passaient pas, alors que « Infirmière libérale » / « Infirmière libérale
remplaçante » passaient. → Garder `job_title` COURT (< 32 car.) et concis. La ponctuation n'est
PAS en cause (testé) ; c'est bien la longueur. Corollaire : mieux vaut mapper `job_title` à
l'import (auto-détecté « Job Title ») que remplir le champ après coup lead par lead.
(7) PASSAGE À L'ÉCHELLE v2.2 (2026-06-17, run réel de 20 leads, profils 14→87) — méthode rapide :
• Le screenshot par profil est trop lent. À la place, tout se pilote en JAVASCRIPT depuis le
  panneau profil : avancer (clic JS sur « Suivant »), lire (nom, fonction, commune, présence CV)
  et TÉLÉCHARGER le CV (un `.click()` JS sur le lien « Télécharger » DÉCLENCHE bien le download —
  seul `fetch()` est bloqué). On enchaîne ainsi 10-12 profils par appel dans une boucle async.
• Isoler le panneau : le plus petit élément contenant « Contacter par e-mail » + « EXPÉRIENCES »
  mais NI « Filtres appliqués » NI « résultats pour » (sinon la liste de gauche pollue la lecture).
  Nom+fonction = les lignes entre « Profil mis à jour le <date> » et « Disponibilité ».
• Le ref du bouton « Suivant » devient PÉRIMÉ après chaque avance (re-render) → re-trouver via JS
  à chaque fois, ne pas réutiliser un ref.
• Journaliser dans un tableau PERSISTANT (`window.__log.push(...)`), jamais une variable
  réassignée : sinon un lot entier est perdu si la lecture arrive avant la fin de la boucle async.
• MAPPER CV → candidat PAR LE NOM, pas par l'ordre de téléchargement : l'ordre des
  `Document (N).pdf` dérive dès qu'un download rate. Or l'email du CV contient le nom
  (`marie.dupont@…` → Marie DUPONT) → appariement fiable avec le nom lu sur le panneau.
• FILTRE DE PERTINENCE indispensable : « infirmière libérale » renvoie beaucoup de hors-cible,
  croissant en profondeur (photographe, préparateur de commandes, professeur d'arabe, hôtesse de
  caisse, plieur de parachute…). Garder infirmier/IDE/aide-soignant ; écarter le reste. Les
  meilleurs profils sont en TÊTE de liste.
• Copie des CV en lot via UN SEUL PowerShell (boucle `Copy-Item Document (N).pdf → cvN.pdf`), puis
  OCR en lot dans le sandbox. Email = facteur limitant (pas de CV ou pas d'email = lead écarté).
(8) OPTIMISATIONS v3.0 (2026-07-22, session d'optimisation — ⚠️ NON testées en live, à valider
au prochain run réel puis corriger la skill si besoin) :
• SCRIPT CANONIQUE figé dans la Phase 3 : la méthode rapide n'est plus re-dérivée à chaque run
  (tokens économisés, pièges déjà résolus non réintroduits : ref « Suivant » périmé, isolation
  du panneau, __log persistant).
• ATTENTE CONDITIONNELLE : le « ~1,3 s fixe » après chaque « Suivant » est remplacé par un
  polling du compteur de pagination (150 ms, timeout 4 s) → plus rapide sur site réactif, plus
  robuste sur site lent.
• OCR ENTRELACÉ : copie PowerShell + OCR du lot N lancés EN ARRIÈRE-PLAN dans le sandbox
  (nohup … &) pendant que Chrome extrait le lot N+1 → temps OCR quasi nul sur les gros runs.
(9) DESTINATION NOTION v3.1 (2026-09-17, demande de Julien — ⚠️ écriture Notion NON testée
en live, à valider au premier run puis corriger ici) :
• Le registre cumulatif des leads est désormais la base Notion « Leads France Travail »
  (data source collection://c9a8febd-29ae-468e-a320-bd2fd62a161f), créée le 2026-09-17.
• Elle résout le trou de la v3.0 : la dédup n'avait aucun référentiel par défaut et
  dépendait d'un CSV que l'utilisateur devait penser à fournir. Elle est maintenant
  automatique, par lecture SQL de la base.
• Le CSV reste produit : Instantly s'alimente par upload de fichier, pas depuis Notion.
  Notion est le registre, le CSV est le véhicule d'import — les deux, jamais l'un ou l'autre.
(10) INSTANTLY ABANDONNÉ v3.2 (2026-09-17, Julien : « je n'utilise plus Instantly ») :
• Toute la marche à suivre d'import, le mapping des colonnes et la limite ~32 caractères du
  champ « Job Title » disparaissent des instructions — c'étaient des contraintes de cet
  outil-là, pas du métier. Les constats (5) et (6) ci-dessus restent au journal : ils
  expliquent pourquoi le CSV a la forme qu'il a.
• La destination est désormais Notion seule. Le CSV reste produit comme export local, pour
  ne pas dépendre d'un seul endroit — mais plus aucun outil d'emailing n'est nommé tant
  que Julien n'a pas dit lequel remplace Instantly.
(11) SIMPLIFICATION v4.0 (2026-09-17, demande de Julien : « Notion uniquement, simplifie et
optimise pour Claude Code / Opus 5 ») :
• Le CSV disparaît complètement. Notion est le seul livrable. Tout ce qui décrivait un
  tableur, des en-têtes de colonnes ou un import sort des instructions.
• Le corps passe de 418 à moins de 200 lignes. Le script d'extraction et le pipeline OCR
  ne sont plus recopiés en bloc dans le markdown : ils vivent dans `scripts/`, à côté de ce
  fichier, et sont appelés par leur chemin. Un bloc de code cité dans une instruction se
  fait re-dériver, paraphraser et casser ; un fichier appelé s'exécute tel quel.
• `copier-cv.sh` et `ocr-lot.sh` fusionnent en `scripts/emails-depuis-cv.sh` : l'agent
  n'avait aucune raison de piloter deux étapes séparément et se trompait de dossier entre
  les deux.
• Environnement cible : Claude Code, plus Cowork. L'outil Bash remplace le sandbox et
  Windows-MCP ; `present_files` disparaît.
(12) PREMIER RUN REEL EN CLAUDE CODE (2026-09-17, 10 profils « infirmiere liberale »,
compte ECOLE DE NATURO). Le script de juin ne fonctionnait plus. Constats verifies :
• SELECTEUR DE PANNEAU MORT — l ancien cherchait un element contenant « Contacter par
  e-mail » ET « EXPÉRIENCES » en textContent. Or « EXPÉRIENCES » n existe QUE en innerText :
  la majuscule vient du CSS. Le script rendait done:0 sans rien signaler. Le panneau est
  `div.modal-body`, a reperer par « Profil mis à jour le » SEUL — exiger « Adresse » en plus
  fait rater tous les profils sans bloc adresse.
• OUVRIR UN PROFIL EXIGE UN VRAI CLIC. Un `.click()` JS sur `button.lienclic-profil` ne
  declenche rien : le handler veut un evenement de confiance. Le clic JS reste valable pour
  « Afficher le numero » et « Telecharger ».
• FENETRE MINIMISEE = PANNE SILENCIEUSE. Chrome suspend le rendu : le panneau ne s ouvre pas,
  innerWidth reste fige (784x363 constate), les captures partent en timeout. Symptome
  indiscernable d un site casse. Verifier `window.outerWidth` avant de conclure a autre chose.
• TELECHARGEMENTS MULTIPLES BLOQUES PAR CHROME : sur 9 clics « Telecharger », UN SEUL fichier
  est arrive. Chrome demande une autorisation pour les telechargements automatiques multiples.
  A autoriser pour pro.francetravail.fr AVANT le lot, sinon tous les emails manquent sauf un.
• L OCR DEFORME L AROBASE : « mdurand@gmail.com » est ressorti en « mdurandegmail.com ».
  Chercher aussi le motif sans arobase, et ecrire l adresse reconstruite en le signalant dans
  la Note plutot qu en la donnant pour sure.
• LE TELEPHONE EST SOUVENT DANS LE TEXTE DE PRESENTATION alors que le champ dedie affiche
  « Information indisponible ». Prendre le champ en priorite, le texte en repli, noter la source.
• INJECTER LE SCRIPT PRECEDE DE `await` : sans lui l IIFE rend `{}`, ce qui se lit comme un
  lot vide alors que rien n a tourne.
• RENDEMENT MESURE : 10 profils parcourus, 9 pertinents, 1 hors cible (facturiere pour IDEL),
  6 telephones, 1 seul email — a cause du blocage Chrome, pas du vivier.
(13) SECOND PASSAGE, MEME JOUR, telechargements autorises. Corrections et ajouts :
• RENDEMENT REEL, une fois Chrome debloque : 9 CV sur 9 rendent un email, soit 8 leads avec
  email sur 10 profils. Le « 1 sur 4 inexploitable » du constat (4) etait une mesure faite
  dans des conditions degradees — ne pas s en servir pour rabaisser les attentes.
• DEUX CV LISIBLES NE RENDAIENT RIEN pour des raisons de forme : domaine coupe en deux
  (« JDURAND.75@YAHO O.COM », coupure presente dans le PDF lui-meme et non dans l OCR,
  donc la reparation doit s appliquer AUSSI a la couche texte), et arobase lue comme un e
  (« mdurandegmail.com »). `emails-depuis-cv.sh` fait desormais trois passes et suffixe
  [RECONSTRUIT] ce qui n est pas sur.
• UN CV PEUT REVELER L IDENTITE d un profil anonyme : le profil 3 n affichait que son intitule,
  son CV portait nom, email et telephone. Ne pas classer un profil sans nom comme inexploitable
  avant d avoir lu son CV.
• LE BLOC NOM/TITRE EST INCONSTANT D UN PASSAGE A L AUTRE : le meme profil a rendu « Marie
  DURAND » puis « Infirmière libérale » a la relecture. S appuyer sur le numero de pagination
  pour reapparier, jamais sur le nom relu.
• AJOUT DE LA COLONNE `Profil mis a jour` (demande de Julien) : seul indicateur de fraicheur
  d un lead. La liste sort deja triee du plus frais au plus ancien — sur ce lot, du 17/09 au
  16/07, et la pertinence decroit dans le meme ordre.
(14) LE TELEPHONE VIENT DU CV, PAS DU PANNEAU (2026-09-17, mesure sur 26 CV reels).
• L OCR rend 25 telephones sur 26 CV. Le clic « Afficher le numero » n en rendait que 25 sur
  30 profils, coutait 1,6 s chacun, et RATAIT des numeros que le CV porte en clair — le champ
  du panneau affiche souvent « Information indisponible » alors que le CV donne le numero.
• Donc : ne cliquer « Afficher le numero » QUE pour les profils SANS CV, ou c est la seule
  source. Gain mesure : 16,3 s/profil -> 7,4 s/profil, soit 55 % du temps total. Sur 1000
  profils, 4 h 32 deviennent 2 h 03.
• LE TELEPHONE EST AUSSI UNE CLE D APPARIEMENT : une adresse qui ne porte pas le nom
  (petit.nuage@hotmail.fr) se rattache par le numero lu dans le meme CV.
• L ordre chronologique des `Document (N).pdf` peut servir d appariement de secours, mais
  SEULEMENT s il est ancre par au moins deux ou trois correspondances nominatives dans le
  meme lot — et il se dit alors dans la Note.
(15) MOT-CLE ET VIVIER (2026-09-17). « Infirmiere liberale » ne rend que 86 resultats et
beaucoup de hors-cible en profondeur. « Naturopathie » en rend 1592, tous dans le champ, avec
des profils en reconversion qui cherchent explicitement une FORMATION — la vraie cible d une
ecole. Le mot-cle pese plus sur le rendement que n importe quelle optimisation technique :
le choisir sur l intention (reconversion, formation) autant que sur le metier exerce.
(16) LOT REEL SUR « FORMATION NATUROPATHIE » (2026-09-17, 30 profils, protocole v4.3) :
• 21 CV telecharges, 21 emails extraits — 100 pourcent, contre 1 sur 10 au premier run.
  18 appariements attestes par le nom, 2 probables, 1 orphelin.
• Chrono : 4 min 07 de parcours, 16 s d OCR, 1 min 20 d ecriture Notion = 5 min 43 pour 30
  profils, soit 11,4 s/profil. Extrapolation : 1000 profils en 3 h 10.
• Qualite sans commune mesure avec « infirmiere liberale » : aucun hors-cible, et une majorite
  d intitules qui declarent explicitement un projet de formation (« A la recherche d une
  formation en Naturopathie », « Projet : formation naturopathie », « Etudiante en naturopathie »).
• LE RECOUVREMENT ENTRE REQUETES EST REEL : 2 profils sur 30 etaient deja en base via la
  requete « Naturopathie ». La dedup par email n est pas un confort, c est une necessite des
  qu on enchaine plusieurs requetes.
• COLONNES AJOUTEES (demande de Julien) : `Requete` (renommage de `Metier recherche`, contient
  la requete exacte) et `Type de requete` (FORMULE deduite de `Requete` — ne jamais l ecrire).
  Le statut « Importe Instantly » devient « Importe SalesHandy » : outil change, mais AUCUN
  export n est automatise pour l instant, la chaine s arrete a Notion.
(17) LOT DE 100 SUR « FORMATION NATUROPATHIE » (2026-09-17, positions 31 a 130, v4.3).
• L ONGLET EN ARRIERE-PLAN EST LE PIEGE LE PLUS COUTEUX DE CE RUN. Chrome bride les
  minuteries d un onglet cache : `setTimeout` tombe a 1 par seconde. Le parcours passe de
  1,4 s a 25 s par profil SANS AUCUNE ERREUR — le script tourne, il rampe. Symptome
  indiscernable d un site lent. Le controle qui tranche est `document.hidden`, PAS
  `window.outerWidth` : la fenetre peut etre grande ouverte et l onglet quand meme cache,
  par exemple parce qu une autre fenetre Chrome est passee devant. Verifier avant chaque lot.
• REMETTRE LA BONNE FENETRE DEVANT : `App mode resize` de Windows-MCP vise une fenetre
  Chrome quelconque — il a saisi une fenetre personnelle pendant que France Travail restait
  derriere. Cibler le PID (`Get-Process chrome | Where MainWindowTitle -ne ""`) puis
  ShowWindow + SetForegroundWindow sur ce handle-la.
• DEBIT MESURE, ONGLET VISIBLE : 1,4 a 1,7 s/profil. Des lots de 15 passent sans probleme ;
  a 10 profils un lot a depasse le timeout CDP de 45 s parce que l onglet etait cache.
• CHRONO BOUT EN BOUT : 10 min 53 de parcours + OCR intercale, 12 min 33 d appariement et
  d ecriture Notion = 23 min 26 pour 100 profils. Extrapolation : 1000 profils en ~3 h 55,
  dont 1 h 50 de parcours. L incident de l onglet cache a coute ~3 min sur ce lot.
• LE VIVIER S EPUISE VERS LA POSITION 100. Jusqu a ~100, les profils restent centres sur la
  naturopathie ; au-dela France Travail elargit et rend du hors-sujet (chauffeur de bus,
  juriste, assistante dentaire, RRH). Sur 1079 resultats annonces, la matiere utile est bien
  plus courte que le compteur. Ne pas confondre volume annonce et vivier reel.
• RENDEMENT : 99 fiches ecrites, 1 doublon ecarte. 73 CV pour 57 emails et 71 telephones ;
  76 fiches exploitables sur 99. Le plafond n est pas l OCR mais le depot de CV : 26 profils
  n en ont pas.
• UN SEUL TELECHARGEMENT PERDU SUR 74 CLICS, une fois l autorisation Chrome accordee.
• LE CV TRANCHE L APPARIEMENT ET REVELE LES ANONYMES. Quand l email ne porte pas le nom,
  lire les premieres lignes du CV : le nom y figure presque toujours. Ce controle a identifie
  6 profils affiches sans nom (noms retires pour publication) et confirme 4 appariements douteux. Il a aussi
  corrige une attribution : un CV que l ordre placait chez un profil appartenait au suivant.
• LA SORTIE DU PONT JAVASCRIPT PLAFONNE vers 1000 caracteres : un journal de 100 profils
  revient tronque, en silence. Parade : injecter le journal dans un `<article>` de la page
  puis le lire avec `get_page_text`, qui rend 10 000 caracteres d un coup. `navigator.
  clipboard.writeText` ne marche pas ici (il bloque jusqu au timeout CDP).
• ISOLER LES CV PAR TOUR AVANT DE LES LIRE : des que Downloads est vide, Chrome recycle les
  noms `Document (n).pdf`. Deplacer les CV du tour dans son propre dossier avant l OCR evite
  l ecrasement, et rend l OCR parallelisable avec le tour suivant.
• VOLUMES MESURES : reconversion bien-etre 3218, sophrologie 2195, naturopathie 1592, formation
  naturopathie 1079, infirmiere liberale 86. Les mots-cles se croisent en ET : naturopathie +
  reconversion bien-etre = 28 profils tres cibles.
• ECONOMIE DE JETONS : plutot que de re-injecter le script a chaque lot, l enregistrer une fois
  dans `window.__run = async (BATCH) => {...}` puis appeler `await window.__run(7)`.
(18) RELECTURE CRITIQUE DE LA SKILL (2026-09-17, apres le lot de 100). Defauts corriges :
• LA REGLE D APPARIEMENT ETAIT FAUSSE. Elle disait « jamais par l ordre des fichiers » alors
  que l ordre EST la methode : sur 57 emails attribues, beaucoup ne portent aucun nom. La
  regle juste est : l ordre porte, les noms ancrent, nom-du-cv.sh tranche les trous.
• DEUX BLOCS DE CODE CASSES en v4.5 : une sequence backslash-n ecrite en vrai saut de
  ligne, et un bloc bash jamais ferme qui faisait passer trois paragraphes pour du code.
• LE SCRIPT LIVRE N ETAIT PAS CELUI UTILISE. Le fichier contenait une IIFE avec BATCH=8 en
  dur, alors que la pratique reelle enregistre `window.__run(n)`. Le script livre definit
  maintenant cette fonction et fait un premier lot a l injection (v4.7 : il tourne aussi en
  arriere-plan des lors que les parades sont installees).
• LA DEDUP CHARGEAIT TOUTE LA BASE en un `group_concat`. Passe a 177 lignes, cela finira
  tronque EN SILENCE. Remplacee par une interrogation ciblee sur les valeurs du lot, en
  Phase 5 : la reponse reste courte quelle que soit la taille de la base. Charger en amont
  n economisait aucun parcours, puisqu on ne sait pas d avance qui on va croiser.
• TAILLE DE LOT INCOHERENTE : le corps disait 8, le journal 7, la mesure dit 15. Tranche par
  la regle du timeout CDP de 45 s.

(19) CE QU UN ONGLET CACHE EMPECHE VRAIMENT (2026-09-18, mesure sur 177 profils). Chrome
degrade un onglet en arriere-plan de QUATRE facons. Deux se contournent, deux non :
• MINUTERIES BRIDEES — 10 attentes de 200 ms (2 s attendues) ont depasse 45 s, facteur 22.
  Parade : les minuteries d un Web Worker y echappent — meme test a 2 047 ms.
• requestAnimationFrame GELE — 0 image par seconde, pas « ralenti ». Toute animation
  d ouverture reste figee : la modale du profil garde width:0 et ne s ouvre JAMAIS. Parade :
  reimplementer rAF sur le Worker (32 images/s obtenues). Les deux parades sont dans
  `scripts/arriere-plan.js`, a injecter apres chaque rechargement.
• CLICS DU PROTOCOLE DE DEBOGAGE SANS EFFET — un ecouteur pose sur le bouton ne recoit RIEN.
  Sans parade. C est ce qui empeche d ouvrir le premier profil.
• RENDU DE LA LISTE SUSPENDU — 0 li.cv-result construit alors que les filtres sont bons.
  Sans parade.
Un AudioContext silencieux, parade classique, ne leve aucune des quatre : teste, sans effet.
• WINDOWS INTERDIT LE VOL DE FOCUS : SetForegroundWindow echoue depuis une application qui n a
  pas l entree utilisateur. AttachThreadInput ramene la fenetre mais pas l onglet. Ne pas
  tenter ctrl+<n> a l aveugle — le raccourci part dans la fenetre au premier plan, qui peut
  etre une autre fenetre de l utilisateur : cela lui a change son onglet actif. C est a lui
  de basculer, et il faut le lui demander.
• NI FIRECRAWL NI BROWSER-USE N Y CHANGENT RIEN : le premier n a pas la session recruteur (la
  page deconnectee ne montre ni nom ni CV), le second pilote le meme Chrome et subit les
  memes quatre limitations. Lui passer les cookies de session serait fragile et imprudent.
• LA RECHERCHE SE PILOTE PAR L UI, CONFIRME : ?mot=... est ignore, la requete vit cote
  serveur et survit aux rechargements. Le mot-cle se pose en cliquant la suggestion
  « Ajouter : <requete> » (Entree vide le champ), puis il FAUT cliquer « Rechercher » :
  sans ce clic le tag est pose mais l en-tete affiche encore l ancienne requete. C est
  l en-tete « N resultats pour : X » qui fait foi, pas les tags.
• RESUME DE PROFIL : il vit dans un `blockquote` du panneau, et aussi — complet — dans
  `li.cv-result` de la liste, mais la liste n affiche PAS le nom. Seul le panneau donne le
  couple nom + resume, donc seul lui permet un appariement sur.
• RENDEMENT : 177 resumes collectes, 100 pourcent des profils parcourus en avaient un.
  0,32 s par profil sans telechargement de CV — 135 profils en 41 s.

(20) REFONTE v5.0 POUR CLAUDE SONNET 5.5 (2026-09-29, demande de Julien). Aucun changement de
methode ni de logique de script. Ce qui a change dans SKILL.md :
• Ce journal sort du frontmatter : il representait ~40 pourcent du fichier et etait charge a
  chaque appel de la skill.
• Deux contradictions corrigees, qu un modele plus litteral aurait suivies : la Phase 3 disait
  que le script clique « Afficher le numero » pour tout profil (il ne le fait que sans CV,
  constat 14), et la Phase 6 imposait d annoncer « 1 profil sur 4 inexploitable », chiffre que
  le constat (13) declarait perime. Remplace par le repere mesure du lot de 100 (76/99).
• Chaque phase finit par une barriere verifiable ; la Phase 6 interdit d annoncer l ecriture
  avant la relecture de la base (a effort bas, Sonnet 5.5 tend a declarer fini sans verifier).
• Chemins des scripts rendus explicites (relatifs au dossier de la skill, pas au dossier de
  travail) et obligation d utiliser les scripts fournis plutot que du code improvise.
• Commentaire d emails-depuis-cv.sh aligne sur la regle d appariement v4.6 (l ordre porte, les
  noms ancrent).
• Non verifie en run reel a la date de la refonte : a confirmer au prochain lot.

(v5.2) DEDOUBLONNAGE AVANT PARCOURS ET MESURE DES TEMPS (2026-09-29)
• Lot de 20 « Formation naturopathie » : 17 profils deja en base. Chacun a coute un
  telechargement de CV, un OCR et un appariement pour rien. Correctif : les noms connus
  (Prenom NOM, pagines depuis Notion) sont injectes avant le script, qui saute un profil
  connu AVANT tout clic. `__run(n)` compte desormais n NOUVEAUX profils, avec un budget de
  35 s par appel. Teste sur une page simulee : 2 connus sautes (dont un accent different),
  3 nouveaux, 3 CV seulement.
• Le connecteur Notion coupe une reponse SQL a 100 lignes, signale seulement par
  `has_more: true` : 100 cles rendues sur 160. Paginer avec LIMIT 100 OFFSET n.
• OU PASSE LE TEMPS, mesure reelle : parcours de 20 profils ~90 s (horodatage des CV),
  OCR des 13 CV 5,4 s (la plupart ont une couche texte). Le reste d'une session est la
  connexion 2FA et les allers-retours de l'assistant. Reecrire en Rust ne ferait rien
  gagner : aucun calcul n'est lent ici (pas de Python dans la chaine ; pdftotext et
  tesseract sont deja du C/C++). La vitesse de parcours est bornee par le site, dont il
  faut de toute facon respecter le rythme.

(v5.3) NOTE OBLIGATOIRE, RECHERCHE ENREGISTREE, CV A LA CORBEILLE (2026-09-29)
• Sur les lots du 17/09, la Note portait le texte de presentation du candidat, recopie a la
  main par l assistant : aucune regle ne le demandait (la Note n etait prevue que pour le
  motif d un champ vide). Au lot du 29/09, deux fiches sur trois sont donc sorties sans Note.
  Correctif : le script releve `presentation` (entre « Disponibilite » et « Points forts »,
  coupe avant « Adresse » : un candidat y avait colle son adresse postale), la Note est
  obligatoire, et la Phase 6 controle qu aucune Note du lot n est vide.
• Recherche enregistree sur France Travail (« Formation naturopathie dispo immediate maj 3
  mois ») : mot-cle et filtres rappeles en un clic. Un premier essai avec « < » dans le nom a
  laisse la fenetre bloquee sur « Enregistrement en cours… » sans rien creer.
• `nettoyer-cv.sh` envoie les CV du lot a la corbeille apres verification Notion : 13 CV
  retires le 29/09, 0 echec.

(v6.0, 2026-09-29, demande de Julien) DESTINATION NOCODB. Notion remplace par NocoDB (base
« Leads », table « Leads France Travail », 197 lignes migrees, memes colonnes sauf « Type de
requete », formule Notion non reprise). Lecture et ecriture par scripts/nocodb.js (resume,
connus, dedup, ecrire, verifier) ; il remplace notion-query-data-sources et notion-create-pages.
• Regle Ecarte : le skill n'ecrit jamais Statut=Ecarte ; un profil Ecarte en base reste un
  doublon, jamais ré-ajouté. Les 31 lignes Ecarte ont ete supprimees de NocoDB le 29/09/2026
  (table passee de 197 a 166). Effet de bord : ces personnes ne sont plus reconnues comme connues.
• Test ecriture : une ligne d'essai inseree puis supprimee (total revenu a 197 avant la purge).

(v7.0, 2026-09-29, demande de Julien) DOUBLE DESTINATION NOCODB + NOTION. NocoDB reste la
reference (dedup, connus, verifier) ; Notion devient un miroir ecrit apres NocoDB.
• Incident a l'origine : la v5.3 du plugin (ancienne destination Notion) a ete utilisee alors que
  le depot etait deja en v6.0 (NocoDB) : 60 fiches ecrites dans Notion, aucune dans NocoDB. Les
  deux copies du skill (depot ecole-naturo-ops et plugin marketplace-equipe) doivent rester alignees.
• Limite Notion : `query_data_sources` a repondu `usage_limit_reached` le 29/09/2026 apres un gros
  lot. Regle : alerte visible dans la conversation des la premiere reponse de limite, pas de
  reessai, fiches mises en attente (`nocodb.js attente`), run poursuivi, alerte repetee en tete
  du recapitulatif. « Notion : non vérifié » si la relecture est elle-meme bloquee.
• nocodb.js : `ecrire` rend `ids=` ; `notion-pages <ids|--attente>` sort les fiches au format
  notion-create-pages (plus de retape a la main, source d'erreurs : une date et deux Notes
  deformees le 29/09) ; `attente` / `attente-vider` gerent la file d'attente Notion.
• extraction-profils.js : regex du nom corrigee (`\n+`), le panneau met une ligne vide entre la
  date et le nom. Avant : nom0 toujours vide, aucun profil connu saute (6 profils sur 8 du premier
  lot etaient deja en base).
• Colonne « Type de requete » ajoutee dans NocoDB (formule : « formation » -> Intention de
  formation, « reconversion » -> Reconversion, sinon Metier exerce). Jamais ecrite par le skill.

(v7.1, 2026-09-29, demande de Julien) FILE D'ATTENTE NOTION SUR GITHUB + RECONCILIATION.
• La file d'attente Notion n'est plus un fichier du dossier temporaire de Windows : c'est
  `etat/notion-en-attente-leads-france-travail.txt` dans le depot prive JRAYES000/claude-config
  (Id NocoDB seulement, aucune donnee personnelle), ecrit par `gh` ; conflit de deux sessions
  detecte par le sha et rejoue une fois. Teste de bout en bout (ajout, second ajout fusionne,
  lecture, vidage).
• `nocodb.js reconcilier <export.csv|.json> [--importer]` : ecarts NocoDB <-> Notion, appariement
  par email puis nom+prenom+commune+requete (multi-ensemble), fiches Ecarte jamais importees.
  Teste sur un export factice (223 lignes, 3 absentes cote Notion, 1 fiche en plus, 1 Ecarte) :
  chiffres exacts ; import d'une fiche d'essai (date francaise -> ISO, note multiligne) relue puis
  supprimee, table revenue a 224 lignes.
• Blocage constate le 29/09/2026 : `query_data_sources` en limite, Notion absent de Composio, la
  recherche Notion ne liste pas 250 lignes. D'ou l'export CSV manuel comme voie sans quota.

(v7.1, 2026-09-29, suite) PREMIERE RECONCILIATION REELLE, via Composio (Notion connecte a Composio
par Julien apres la limite du connecteur MCP). 258 lignes Notion lues en 3 appels
`NOTION_QUERY_DATABASE`, comparees aux 224 lignes NocoDB : 2 fiches seulement dans NocoDB
(Reconversion bien-etre, recopiees dans Notion), 5 seulement dans Notion hors 31 `Ecarte` ignorees.
Sur ces 5 : 2 vraies fiches (RENELLE Sophie, CORREIA Arminda, ecrites dans Notion par la v5.3
le matin du 29/09, apres la migration) importees dans NocoDB ; 3 doublons Notion non importes
(2 ecrits par erreur par ma propre ecriture Notion avant dedup NocoDB, 1 fiche « fonction
publique » deja presente). Relecture : NocoDB 226, Notion 260, 0 fiche NocoDB absente de Notion.
Lecon : une ecriture Notion faite AVANT le dedoublonnage NocoDB cree des doublons Notion ; la
Phase 5 bis recopie desormais seulement les Id acceptes par `ecrire`.

(v8.0, 2026-09-29, demande de Julien) AUDIT ET REFONTE DE L'APPARIEMENT, NOTION EN DIFFERE.
• Deux copies divergentes : la skill personnalisee claude.ai (v5.3, destination Notion seule,
  declenchement automatique) masquait la v7.1 du plugin dans la liste des skills d'une session
  Claude Code (meme nom). Une session lancee ce jour-la aurait ecrit dans Notion seul.
• Bug : emails-depuis-cv.sh listait les CV par `sort` sur le nom, soit (1), (10), (2)… et
  Document.pdf en dernier, alors que l'appariement repose sur l'ordre. Corrige : rang tire du
  numero Chrome (Document.pdf = 0), tri numerique, rang en premiere colonne. Teste sur 4 PDF
  factices (0, 1, 2, 10) : ordre exact.
• Appariement automatise (`assembler.js`) : la page note `dlRang` a chaque telechargement ; le
  texte de chaque CV est garde dans cv.tsv ; un CV qui porte le nom + prenom, le telephone ou un
  email au nom d'un profil devient une ancre ; entre deux ancres, rattachement par ordre
  seulement si les comptes sont egaux, sinon « appariement incertain ». Teste : CV perdu entre
  deux ancres -> « CV non recu » ; CV perdu hors ancres -> les deux profils « incertain », aucun
  email attribue.
• `window.__exporter()` telecharge le journal (ft-journal.json) : plus de relecture tronquee
  par get_page_text ni de transcription a la main. `assembler.js lot` construit lot.json (Note
  et motifs compris) depuis un choix.json { pag: Fonction }.
• Notion retire du run : plus d'alerte de limite, plus de file d'attente GitHub (commandes
  `attente` / `attente-vider` supprimees ; la file etait vide). Synchro a la demande :
  references/synchro-notion.md.
• ocr-par-tour.sh ne deplace plus que les CV des 4 dernieres heures ; nettoyer-cv.sh emporte
  aussi ft-journal*.json et les fichiers de travail passes en argument.
• SKILL.md : 36,5 Ko -> 19,2 Ko ; replis, conformite detaillee, relecture manuelle du journal
  dans references/annexes.md.

(v9.0, 2026-09-29, demande de Julien) NOTION FAIT FOI, PAR L'API PUBLIQUE ; NOCODB EN MIROIR.
• Cause : le connecteur Notion MCP plafonne ses appels (usage_limit_reached ;
  query_multiple_data_sources reserve a l'offre payante). L'API publique Notion avec un jeton
  d'integration interne est gratuite et sans quota d'usage (~3 req/s).
• Connexion interne « Leads France Travail - API » creee dans l'espace CLAUDE PARTNERS, base
  connectee (sans cette connexion : 404 object_not_found), jeton NOTION_TOKEN_FT range dans le
  coffre (empreintes locale et distante identiques).
• scripts/notion.js : resume, connus, dedup, ecrire, reprendre, verifier, export,
  miroir-nocodb, amorcer, archiver-test. Teste sur 3 fiches TEST- : ecriture 2/2, verifier
  compte=2, dedup 2 doublons, echec force (jeton invalide) -> code 3 + file d'attente 1,
  reprise 1 creee, reprise d'une fiche deja ecrite -> « 1 deja dans Notion » sans doublon,
  Ecarte refuse, archivage 3/3 (base revenue a 257).
• amorcer --sec : 0 fiche NocoDB absente de Notion. Premier miroir : 8 modifications, 0
  creation, 0 suppression, relu = attendu = 226, relance a 0 ecart. Chemin de suppression du
  miroir et garde-fou non exerces sur donnees reelles (aucune suppression a faire).
• Incident : valeurs du coffre entourees de backticks ; un export bash non nettoye les a
  executees et a affiche une partie de NOCODB_TOKEN dans une erreur. Regle ajoutee en Phase 1.

(v9.1, 2026-09-29, audit demande par Julien) BUGS, ALLERS-RETOURS, QUALITE DES DONNEES.
• Skill personnelle claude.ai v5.3 toujours presente (skills/synced) et seule listee dans une
  session Claude Code sous le nom france-travail-extraction : la v9 etait contournee. A remplacer
  par le paquet v9.1 (import manuel par Julien). Copie ecole-naturo-ops restee en v8.0 : alignee.
• dedup : un NOUVEL anonyme etait classe doublon d'un ancien au meme intitule (cle nom + prenom +
  commune vide), mesure. Corrige : sans prenom, comparaison par email ou telephone seulement.
  Limite restante : deux anonymes sans email ni telephone ne se dedoublonnent pas.
• assembler.js : cas synthetique « CV 0 cite BERNARD Luc en reference » -> la v9.0 donnait
  l'email de MARTIN Paul a BERNARD Luc (ancre gloutonne). Plus longue suite croissante : 2 ancres
  justes + 1 par ordre. Email du CV choisi par le nom (contact@ecole -> marie.dupont@). Journal de
  plus de 2 h refuse ; seule la derniere recherche est gardee (deux recherches melangees dans la
  meme page rendaient des pag en double).
• extraction-profils.js : verrou (2e __run refuse, teste) ; budget 28 s (un tour peut durer 9 s) ;
  recherche detectee et journal archive a chaque changement (teste) ; retour compact (146-231
  caracteres au lieu du lot entier, coupe par le pont vers 1 000) ; commune lue apres « Adresse »,
  telephone et commune de repli jamais sous « Experiences » (page simulee : l'ancien code prenait
  le 01 et la ville de l'employeur).
• notion.js publier : dedup + ecriture + relecture + miroir en un appel (9 s pour 3 fiches) ;
  situer = resume + connus en une lecture. Delai de 30 s par requete (fetch sans delai = ~5 min par
  essai). Statut jamais ecrase par le miroir, ecart signale (teste sur fiche TEST).
• nocodb.js en lecture seule. ocr-par-tour.sh : tour 0 (marqueur de debut de lot, un PDF personnel
  de 3 h ne bouge plus, teste), attente des .crdownload (teste), Telechargements. nettoyer-cv.sh :
  un seul PowerShell (0,2 s par fichier auparavant).
• Mesures : lecture Notion 1,4-2,9 s pour 257 fiches ; OCR 0,4 s/CV et 12 ms par sous-processus :
  paralleliser l'OCR ne ferait rien gagner.
• Constate pendant l'audit : les 31 fiches Ecarte ont disparu de Notion entre ~16:40 et ~16:58
  (aucun script de la skill ne supprime dans Notion ; archiver-test refuse toute requete non TEST-).

(v9.2, 2026-09-29, demande de Julien) HORS-CIBLE, SECRETS, NETTOYAGE, DEDUP, UNE LECTURE DE MOINS.
• Hors-cible : plus ecrits nulle part depuis la v9.1, ils etaient retraites (CV + OCR) a chaque
  lot sur la meme requete. assembler.js lot range leur empreinte dans ecartes.json (180 j) ;
  situer la transmet ; extraction-profils.js les saute (`sautesEcartes`). Empreinte identique
  cote node et navigateur (teste). Teste : 1 range, anonymes jamais ranges, retire de la liste
  quand le profil est garde a un passage suivant.
• charger-secrets.sh : coffre -> secrets.env (backticks retires, sortie = noms seuls) ; lu par
  notion.js et nocodb.js via secrets-env.js ; supprime par nettoyer-cv.sh. Teste : 3 cles
  chargees, situer et miroir --sec passent sans export.
• nettoyer-cv.sh : fenetre = marqueur _cv-lot100/.debut-lot pose par ocr-par-tour.sh 0.
  Teste : un Document.pdf de 30 min d'avant le lot reste ; l'ancienne fenetre de 240 min
  l'emportait.
• doublons() : une personne deux fois dans le meme lot ne s'ecrit qu'une fois. Teste en reel
  (TEST-v92) : 3 lignes, 1 doublon interne, 2 ecrites, relu=2 attendu=2 ; relance : 0 ecrite ;
  archivage 2/2, base revenue a 226.
• publier : le miroir part de la base lue + pages rendues par Notion (plus de seconde lecture).
  Chemin non exerce en reel le 29/09 : le test a tourne en --sans-miroir pour ne pas supprimer
  les 10 lignes Ecarte presentes dans NocoDB sans l'accord de Julien.
• Constat : miroir --sec liste ~150 STATUT DIFFERENT, tous « Importe SalesHandy » dans Notion et
  « A importer » dans NocoDB. Le Statut vit donc dans Notion ; decision sur le maitre du Statut
  demandee a Julien. Notion compte aussi 10 fiches Ecarte (le miroir les retirera de NocoDB).
• Decision de Julien (29/09) : Notion maitre du Statut. miroir() recopie le Statut. Premier miroir
  reel : 0 creee, 137 modifiees (toutes A importer -> Importe SalesHandy), 10 supprimees (Ecarte),
  relu=216 attendu=216 ; relance --sec : 0 ecart.

(v9.3, 2026-09-29, demande de Julien) IMPORT SALESHANDY AUTOMATIQUE.
• Avant : l'import dans SalesHandy se faisait hors du skill (137 fiches « Importe SalesHandy »,
  133 prospects dans la sequence « Leads France Travail — reconversion (Ecole Naturo) », dont les
  29 fiches Infirmiere liberale). Les 64 fiches du 29/09 soir restaient « A importer ».
• publier (et notion.js saleshandy) : fiches A importer + email + prenom + requete de SH_REQUETES
  -> POST /v1/sequences/prospects/import-with-field-name (etape 1), suivi par
  /v1/prospects/import-status, rapport d'echec lu ; Statut Notion -> Importe SalesHandy pour les
  importes, puis miroir. Code de sortie 4 si l'import echoue ou refuse des prospects.
• Cle : SALESHANDY_API_KEY du coffre, chargee par charger-secrets.sh ; GET /v1/sequences = 200.
• Simulation du 29/09 : 28 a importer (toutes Formation naturopathie), 5 laissees (anonymes).
• Premier import reel (29/09) : 28 importees, sequence 133 -> 161 prospects, 28 statuts
  Notion -> Importe SalesHandy, miroir 28 modifiees, relu=280 attendu=280.
• Decisions de Julien (29/09) : Infirmiere liberale dans la sequence ; profils sans prenom
  importes aussi (sans prenom ni nom, « Bonjour , » accepte).

2026-10-04 — v10.0 : route Playwright, NocoDB abandonne.
• Pourquoi : Claude in Chrome prenait l onglet visible en Phase 2 et dependait d une extension
  qui se deconnecte ; Julien voulait garder sa souris et son Chrome.
• Test du 04/10 sur le profil Playwright ~/.chrome-claude : premiere connexion
  complete (code compris) -> cookie EnrolementEffectue (1 an). Relance du navigateur : retour
  a la connexion (cookies de session JSESSIONID_CVRECHERCHE, idtkes), puis identifiant + mot
  de passe SANS ecran de code (releve ecran par ecran, 55 s). navigator.webdriver = false.
  Le « blocage OTP » du 17/06 date d avant l enrolement.
• Session tombee une fois (17 h 24 -> 17 h 28 UTC), sans autre session France Travail ouverte ;
  cause inconnue. Ce n est pas l inactivite : le meme soir, elle a tenu plus de 9 min sans
  activite (20 h 33 -> 20 h 42, heure locale).
• Essai de bout en bout v10.0 (rien ecrit dans Notion) : situer, preparer, ft-connexion,
  recherche sauvegardee, ft-extraction (3 nouveaux, 15 deja en base sautes, 2 CV), OCR tour 1
  (2 emails, 2 telephones), ft-fin, revue (2 CV par ordre, 0 incertain), nettoyer-cv.sh (code
  0 apres correction du compte final).
• Lot d essai de 5 profils, rien ecrit : extraction-profils.js tourne tel quel ; 3 CV recus
  sans autorisation « telechargements multiples » ; fenetre reduite par CDP : page toujours
  visible, 2 profils en 2 s (Chrome lance avec --disable-backgrounding-occluded-windows et
  --disable-renderer-backgrounding). CV et email lisibles par pdftotext.
• Pieges : browser_run_code_unsafe n a pas `require` et n accepte en filename que le dossier
  de la session et .playwright-mcp/ -> playwright.js genere les ft-*.js ; le serveur MCP
  recopie chaque telechargement en .playwright-mcp/Document.pdf (ecrase) -> nettoyer-cv.sh
  le vide ; les CV sont enregistres par un ecouteur `download` sur le contexte, nommes comme
  Chrome (Document.pdf, Document (1).pdf…) dans %LOCALAPPDATA%/france-travail-extraction/
  telechargements.
• NocoDB : demande de Julien du 04/10, plus utilise. nocodb.js et le miroir de notion.js
  retires, jetons NocoDB retires de charger-secrets.sh. La table NocoDB n a pas ete touchee.

2026-10-04 (soir) — premier vrai lot v10.0, « Formation naturopathie », 10 nouveaux.
• Incident : apres un redemarrage de Claude Desktop, chaque telechargement faisait planter
  Chrome sur le profil .chrome-claude (3 rapports Crashpad), et le serveur MCP Playwright
  sortait sur une promesse rejetee (TargetClosedError) : « Connection closed ». Reproduit hors
  France Travail (blob sur example.com), absent avec un profil jetable. Regle en vidant les 7
  entrees de l historique de telechargements (toutes « complete ») ; cause exacte non prouvee.
  La session France Travail a survecu au plantage (Chrome restaure ses cookies de session).
• Run : 57 profils parcourus en un tour de 29 s, 47 deja en base sautes, 10 nouveaux, 8 CV
  (7 emails, 6 telephones). 6 anonymes : nom-du-cv.sh en identifie 4 deja en base (Crette x2,
  Pietri, Marceau ; Vitel par email). publier : 5 doublons retires, 5 ecrites, relu=5
  attendu=5, 2 importees dans SalesHandy. Nettoyage : 14 elements, 0 echec.

2026-10-04 — v10.1 : profils animaliers dans la sequence SalesHandy commune (decision de Julien).
• SH_EXCLURE_FONCTION retire de notion.js. `notion.js saleshandy` a importe les 8 fiches
  animalieres restees « A importer » (toutes « Reconversion bien-etre ») : 8 importees, code 0.

2026-10-08 — v10.3 : emails mal lus, prospects SalesHandy bloques sans alerte.
• Constat : 4 emails sur ~200 extraits des CV etaient faux. SalesHandy les a classes « bad » ;
  les prospects sont restes en « Waiting » dans la sequence, jamais contactes, sans aucune
  alerte. Defauts : (1) CV en deux colonnes, partie locale coupee en fin de ligne, seul le
  morceau avec @ garde (2 caracteres) ; (2) CV photo, debut de l email perdu et « 1 » lu « l » ;
  (3) caractere « _ » colle par l icone d enveloppe ; (4) lettres mal lues en tete de partie
  locale. Les 4 ont ete corriges a la main et reimportes (SalesHandy refuse de modifier l email
  d un prospect existant : « Field is not updatable »).
• Correctifs : lecture d email deplacee dans scripts/email-cv.js (teste, tests/ avec fichiers
  fictifs) : recollage d une partie locale coupee, retrait des caracteres de tete non
  alphanumeriques ; assembler.js signale « email douteux » (partie locale < 3 caracteres, rien
  du nom alors que le CV le porte, « l » colle au nom). notion.js relit verificationStatus
  apres l import, ecrit bad/risky dans la Note et le liste (code 5) ; commandes
  saleshandy-verifier et corriger-email ; limite de debit SalesHandy (20 appels par fenetre sur
  /v1/prospects) respectee.
• Mesure : saleshandy-verifier sur les lots du 04/10 (24 fiches, 2 min 30, aucune 429 remontee)
  et du 08/10 (10 fiches) : tous « valid ».
• Septembre, meme commande : 17/09, 92 fiches -> valid 91, skip 1 ; 29/09, 78 fiches -> valid 74,
  skip 3, risky 1. Le seul risky est une adresse info@ sur le domaine de la candidate, identique
  a celle publiee sur son site : juste, pas de correction (risky = domaine que SalesHandy ne peut
  pas confirmer). Aucun « bad » en septembre hors des 4 deja corriges.

2026-10-08 — v10.4 : fausse ancre d'appariement, et Chrome qui replante au telechargement.
• Lot « Formation naturopathie » de 50 nouveaux profils, 35 CV. Revue : 7 profils « non recu »
  alors que les 35 CV etaient arrives dans l'ordre exact du journal (dlRang 0 a 34). Cause :
  confirme() cherchait le nom dans la partie locale de l'email par sous-chaine ; « marin »
  (Amelie MARIN) etait trouve dans « 0619155518marinecrette » (CV de Marine CRETTE, deja en base),
  et cette fausse ancre rejetait les 7 premiers CV du segment. Le CV de Marine CRETTE serait parti
  sur Drive sous le nom d'Amelie MARIN.
• Correctif (assembler.js) : le nom doit former un mot entier dans la partie locale, ou y etre
  accompagne du prenom. Revue relancee : 35 CV rattaches (8 par nom, 27 par ordre), 0 incertain,
  0 non recu.
• Chrome (Playwright) plantait a chaque telechargement : meme incident que le 04/10, meme cure
  (historique des telechargements du profil vide). La premiere purge a ete annulee par un
  History-journal laisse par un plantage : voir annexes.md, Replis. 6 plantages avant de relire
  ce repli, deja documente : le lire des le premier « Connection closed ».
• Constat de choix : 13 des 50 « nouveaux » etaient des profils anonymes de candidats deja en
  base (identifies par leur CV) ; 1 « CV » etait une brochure d'ecole, son email ecarte.
• Resultat : 26 retenus, 5 doublons retires par publier, 21 fiches ecrites (relu=28 attendu=28),
  8 importees dans SalesHandy, 8 « valid ».

2026-10-08 — v10.5 : heure d'extraction dans Notion (demande de Julien).
• assembler.js lot ecrit « Date extraction » avec l'heure locale et son decalage
  (2026-10-08T16:22:00+03:00) quand --date est le jour meme ; --heure HH:MM sinon ; jour seul
  si ni l'un ni l'autre. Le nom des CV sur Drive garde le jour seul.
• notion.js : les filtres Notion « date equals » sont remplaces par un filtre local au jour
  (heure locale du poste), pour qu'une fiche avec heure et une fiche sans heure se comparent pareil.
• Mesure : les 40 fiches du 08/10 ont recu leur heure de creation Notion ; relecture Notion
  start=2026-10-08T16:22:00.000+03:00 ; « verifier 2026-10-08 Formation naturopathie » rend
  compte=28 avant comme apres.

2026-10-08 — v10.6 : Playwright sur son propre Chromium, purge automatique (decision de Julien).
• Serveur MCP passe de --browser chrome (Chrome 154.0.8037.98 du poste, mis a jour avec celui de
  Julien) a --browser chromium (canal chrome-for-testing, ms-playwright/chromium-1246,
  154.0.8037.0, fige avec @playwright/mcp 0.0.82), profil neuf ~/.chromium-claude.
  Sauvegarde de la config : ~/.claude.json.bak-20261008-chromium. Ancien profil garde.
• Mesure : 5 telechargements successifs sur le nouveau profil, aucun plantage.
• playwright.js preparer purge downloads, downloads_url_chains et downloads_slices du profil
  (node:sqlite, Node 24) ; teste : 5 puis 7 lignes purgees, reste 0. Navigateur ouvert :
  l'historique non encore ecrit sur disque n'est pas touche, la purge se fait au lot suivant.
• Heure ajoutee aux 325 fiches qui n'avaient que le jour (17/09 : 146, 29/09 : 144, 04/10 : 35),
  a partir de l'heure de creation de la page Notion ; toutes creees le jour de leur extraction,
  aucune laissee de cote. Les 365 fiches portent l'heure ; situer et verifier rendent les memes
  comptes (verifier 2026-09-29 Formation naturopathie : 104).

2026-10-08 — v10.6.1 : profil Chromium exclusif.
• Essai a blanc de la routine lot-france-travail-bihebdo : « Browser is already in use for
  ~/.chromium-claude ». La session du lot manuel gardait sa fenetre Chromium ouverte.
  Second essai, fenetre fermee : tous les outils passent. Regle ajoutee aux Replis (annexes.md) :
  fermer le navigateur en fin de lot.

2026-11-16 — v11.0 : plus d'import SalesHandy (decision de Julien).
• Julien n'utilise plus SalesHandy. Warmbly le remplace ailleurs, mais aucune sequence Warmbly
  n'existe pour Ecole Naturo : le skill n'importe dans aucun outil d'envoi, sauf instruction de
  Julien. Il s'arrete a Notion et au depot des CV sur Drive.
• Retire de notion.js : l'import dans la sequence, la relecture de verification des emails et les
  commandes saleshandy, saleshandy-verifier et corriger-email ; codes de sortie 4 et 5 ; option
  --sans-saleshandy. Le statut « Importe SalesHandy » des fiches anciennes reste lisible dans
  Notion, il ne s'ecrit plus.
• Retire l'Accroche (v10.2), qui ne servait qu'au premier e-mail SalesHandy : assembler.js ne
  l'exige plus, notion.js ne l'ecrit plus. La colonne Notion reste, avec les valeurs anciennes.
• charger-secrets.sh ne charge plus que NOTION_TOKEN_FT.
• Les entrees ci-dessus qui citent SalesHandy restent telles quelles : elles racontent les runs
  de l'epoque.

2026-11-26 — v11.3 : profils sans CV ecartes d'office, segment Warmbly par requete (Julien).
• Premier lot du profil mdc (« Creation d'entreprise », 10 profils, 9 CV, 9 fiches, 9 contacts
  Warmbly). Julien : la cible de tous les lots est desormais « profil avec CV ».
• extraction-profils.js : un profil sans bouton « Telecharger » (second regard apres 0,8 s) est
  journalise `deja: true, sansCV: true` et saute ; il ne compte plus dans les nouveaux, « Afficher
  le numero » n'est plus clique, aucune empreinte. Non teste sur le site le jour meme (session
  fermee) : au premier lot, lire `run.sansCV`.
• warmbly.js : cree une fois le segment « FT - <requete> » (custom.requete equals). Teste en reel :
  segments_crees=1 puis 0, 9 membres. L'operateur d'egalite est `equals`, pas `eq`.

2026-11-26 — v11.4 : quatre suites du premier lot mdc (Julien).
• Telephones d'outre-mer : +590, +594, +596, +262 lus comme +33 (emails-depuis-cv.sh, panneau,
  formatTel). « +596 696 74 50 86 » -> « 06 96 74 50 86 ». Fiche et contact de ce jour corriges.
• warmbly.js rend les comptes de verification d'adresses. Warmbly verifie seul a la creation
  (sonde SMTP) : inutile de lancer « contact verify ». Teste en reel avec une fiche d'essai
  (invalides=1 pour l'adresse d'essai), puis fiche archivee, contact et segment d'essai supprimes.
• Recherche enregistree : l'etape existait et avait ete sautee ; elle entre dans la barriere de
  la Phase 2, avec le controle des filtres restes d'un lot precedent.
• Dossier Drive : assembler.js cree deja le sous-dossier quand son parent existe (mkdirSync
  recursif). Rien a changer.

2026-11-26 — v11.5 : deuxieme lot mdc (20 profils avec CV) et corrections.
• BUG publie en 11.3 et 11.4 : une retouche avait colle « const boutonCV » a la fin d'un
  commentaire ; le parcours plantait au premier profil non connu (« boutonCV is not defined »).
  node --check ne le voit pas. Corrige, et tests/extraction-profils.test.js execute desormais le
  script sur une page factice (il echoue bien sur la version fautive).
• Mesures du lot : preparation 2 s, connexion 10 s, parcours 45 s pour 34 profils (20 nouveaux,
  9 deja en base, 5 sans CV), OCR 18 s pour 20 CV, lot + Notion + Drive + Warmbly 66 s. Le
  navigateur n'est pas le frein : le temps part dans la pose de la requete et la relecture des CV.
• playwright.js retire les lignes de commentaire du script injecte : 17 924 -> 7 717 caracteres
  renvoyes par le serveur MCP a chaque appel.
• email-cv.js : un telephone au-dessus de l'email n'est plus recolle devant lui.
• Non corrige : domaine coupe sur son extension (« @ik.m » / « e ») et email present seulement en
  lien souligne ; les deux se lisent a l'oeil sur le CV.
• Recherche « Creation entreprise dispo immediate » enregistree ; pieges notes dans annexes.md.

2026-11-26 — v11.6 : troisieme lot mdc (20 profils) et deux corrections.
• Lot : 63 profils parcourus, 24 CV, dont 4 profils anonymes deja en base retelecharges ; 14 sans
  CV ecartes. « playwright.js recherche » teste sur le site pour la premiere fois : fonctionne.
• Profils anonymes : « notion.js situer » rend `presentations` (empreinte des 120 premiers
  caracteres de la cle du texte de presentation, 40 au moins) ; la page saute le profil dont le
  texte est connu (`dejaPres`, compteur `sautesPres`). Teste sur page factice et sur les deux
  bases (44 et 382 empreintes) ; pas encore vu sur le site.
• email-cv.js : extension coupee en fin de ligne (« gmail.c » / « om », « gmail.co » / « m »,
  « ik.m » / « e ») recollee et marquee [RECOLLE], donc a relire sur le CV. Quatre CV du jour.

2026-11-26 — v11.6.1 : profil mdc, l'import declenche l'envoi (Julien).
• Campagne Warmbly « Email 1 - simulateur » liee au segment vivant « Tous les contacts - hors
  Invalid et Risky » (verification_status none of invalid, risky). Constate dans Warmbly :
  47 leads, 4 envoyes, 43 en attente, 10 envois par jour. Le segment du premier lot (7) reste lie.
• Filtre « Valid seul » abandonne : la sonde integree rend « inconclusive » sur Gmail, Hotmail,
  iCloud. Un « Re-verify » des 47 a fait passer les valides de 15 a 5 : ne pas le relancer.
• Entree automatique d'un nouveau contact dans la campagne : pas encore vue sur un vrai lot.

2026-11-26 — v11.6.2 : plafond de la campagne mdc passe de 10 a 20 envois par jour (Julien).
• Reglage « Maximum per mailbox per day » de la campagne, une seule boite d'envoi. Lu apres
  enregistrement : compteur « 5 of 20 sent today ».

2026-11-27 — v11.7.0 : textes de l'Email 1 (profil mdc). Constat : le modele Warmbly « Email 1 -
simulateur » attend les champs objet et accroche, que l'import ne posait pas ; seules les 7
fiches preparees a la main les avaient. 27 leads sur 34 ont recu un e-mail sans objet, avec
« J'ai lu votre profil sur France Travail : » suivi de rien (dossier Envoyes de
contact@mesdroitschomage.fr). Campagne mise en pause, modele passe en objet fixe, relancee.
Correctif : colonnes Notion Objet et Accroche (base mdc), redigees en Phase 4 dans choix.json,
exigees par assembler.js lot et par warmbly.js importer (FT_WARMBLY_REQUIS dans profils/mdc.env).

2026-12-04 — v11.8.0 : base de l'Ecole refaite (Julien). Ancienne base 1cfd41a2 (471 fiches, dont
262 importees dans SalesHandy, 199 A importer, 10 Ecarte, aucun Dernier contact) supprimee ;
nouvelle base 42ce7fe5 sous la page ECOLE NATURO, structure et vues de la base Mes Droits
Chomage, colonne Metier ajoutee (trois cibles : infirmiere, preparatrice en pharmacie,
aide-soignante). Les 387 anciens leads nommes ont laisse leur empreinte (deux ordres prenom/nom)
dans ecartes.json : 134 -> 908 empreintes. Base creee par Composio (deja connecte a ECOLE
NATURO), puis connectee a l'integration « Leads France Travail - API » ; vues creees par l'API
Notion (version 2026-03-11, POST /v1/views).

2026-12-04 — v11.9.0 : naturopathes deja formes hors-cible pour l'Ecole (Julien). Premier lot de
la nouvelle base (« Formation naturopathie », 10 fiches) : 6 naturopathes diplomes ou en exercice,
retires (corbeille Notion et Drive) et ajoutes aux empreintes ; 1 infirmiere, 1 aide-soignante.
Requete « Formation naturopathie » = surtout des naturopathes : lots suivants par metier
(« <metier> reconversion »).

2026-12-04 — v11.10.0 : aller plus vite (Julien). (1) Pre-filtre dans la page : sur les deux lots
du jour, la plupart des profils parcourus n'etaient pas du metier ou etaient naturopathes, et
chacun coutait un CV et un OCR. `preparer --filtre` les saute avant tout clic de telechargement,
sans empreinte (un faux refus ne cache personne 180 jours). (2) Dossier d'etat unique
~/.france-travail-extraction : Claude Desktop (MSIX) redirige %LOCALAPPDATA% vers son cache, la
CLI non ; ecartes.json avait 939 empreintes d'un cote, 926 de l'autre. Copies fusionnees (939).
(3) lancer-lot.ps1 : lot en CLI sur l'abonnement Claude (Max 20x verifie : authMethod claude.ai),
Sonnet 5.5 par defaut. Les cles OpenRouter du settings.local.json ne servent pas aux lots.

2026-12-04 — v11.11.0 : aspirants hors-cible (Julien). Premier lot par lanceur CLI (Sonnet 5.5,
3 passes, 64 profils, 23 fiches) : les requetes « aide-soignante reconversion » et « preparatrice
en pharmacie reconversion » ramenent surtout des personnes en reconversion VERS ces metiers
(6 sur 8 et 7 sur 13). Julien vise celles qui les exercent et les quittent. 14 fiches retirees
(corbeille Notion et Drive, empreintes gardees) ; une aspirante auxiliaire veterinaire, retiree
par erreur, remise (bien-etre animal = cible). Filtres metier : motifs « aspirante », « future »,
« devenir », « vers le metier de », DEUST/BP en exclusion.

2026-12-04 — v11.11.1 : projet vers le soin ou le bien-etre (Julien). Le lot 11.11 (18 fiches,
plus aucun aspirant) a garde 3 « aide-soignante vers secretariat medical » et 1 « preparatrice
en reconversion thanatopraxie », que le lot precedent ecartait. Retirees (corbeille Notion et
Drive, empreintes gardees) ; regle ecrite en Phase 4.

2026-12-04 — v11.11.2 : « infirmiere vers assistante dentaire » et « infirmiere vers medecine
esthetique » retirees aussi (Julien) ; ces deux projets ajoutes aux ecartes de la regle.

2026-12-04 — v11.11.3 : deux defauts du lot 11.11.2. (1) « Document (6).pdf » range dans
_cv-lot100/tour-1 mais note au tour 2 : assembler.js ne le trouvait pas, l agent l a copie a la
main. cheminCv cherche maintenant dans les autres tours (un seul resultat, sinon rien).
(2) notifier.ps1 -Alarme part avant ft-connexion.js : la fenetre n existait jamais encore
(« fenetre Chromium introuvable » a chaque lot). Elle est attendue 4 min dans un PowerShell cache
detache. Dans le PowerShell lance par Windows MCP, Get-CimInstance rend une ligne de commande
vide pour Chromium : secours par le chemin ms-playwright. Teste : fenetre deja la, fenetre
ouverte pendant l attente (trouvee en 6 s).

2026-12-05 — v11.12.0 : lot lancable dans Claude Desktop (demande de Julien). Constat : serveur
playwright connecte, tool_count 25, mais un seul outil visible de la session
(browser_emulate_media) ; ToolSearch ne trouve pas les 24 autres ; rien dans les arguments de
lancement ni dans les reglages. scripts/navigateur.js appelle les memes outils par Bash : relais
local qui garde le serveur MCP en stdio d un appel a l autre. Teste dans Desktop hors France
Travail (example.com) : navigation, snapshot, run_code par fichier, contexte garde sur trois
appels Bash separes, telechargement, refus d un fichier hors du dossier de session, arreter.
Appel de 250 s tenu a travers le relais (faux serveur MCP).
LOT REEL dans Desktop le 05/12/2026 (« infirmiere reconversion », cible 3, filtre infirmiere) :
ft-connexion.js connecte en 5 s, recherche enregistree lancee (318 resultats, deux filtres
affiches), un tour de 18 s (45 profils parcourus, 3 nouveaux, 3 CV enregistres, 0 erreur), OCR
3 emails sur 3, revue, lot, publier (1 fiche retenue, deja en base : doublon retire, 0 ecrite),
nettoyer-cv.sh 16 elements, arreter sans Chromium restant. Non mesure : une connexion ou
Julien tape son mot de passe (la session etait encore ouverte), et un lot de plusieurs tours.

2026-12-05 — LOT DE TROIS REQUETES dans Claude Desktop (navigateur.js, cible 17 par requete) :
infirmiere 131 parcourus, 17 nouveaux, 2 fiches ; aide-soignante 160, 17, 4 fiches ; preparatrice
140 (liste epuisee), 8, 0 fiche. Base 84 -> 90. Le vivier des trois requetes est presque epuise.
ANOMALIE passe preparatrice : apres le 1er profil (filtre hors-metier), clic « Suivant », la
modale est restee vide (dialog actif, document vide). attendre() rend null, different de
courant : la boucle continue et sort « panneau absent a l iteration 1 ». ft-suite.js ne peut
rien (iteration 0), et la modale vide bloque tout clic : ft-recherche.js relance sur la meme
page rend « recherche enregistree introuvable », ft-extraction.js un Timeout sur le premier titre.
Sorti par ft-connexion.js (page neuve) puis ft-recherche.js : parcours normal, profil 2 compris
(panne passagere du site, pas du profil).
v11.12.1 : playwright.js. (1) ft-extraction.js et ft-suite.js : si le tour finit sur « panneau
absent » sur la page de resultats, fermer la modale (Echap + bouton data-dismiss), rouvrir d un
vrai clic le titre de rang = dernier pag journalise (liste etendue par « Afficher les 10 profils
suivants »), relancer le tour UNE fois ; retour `rouvert`. ft-suite.js rouvre aussi avant le
tour si la fenetre est deja vide. (2) ft-recherche.js ferme toute modale avant de cliquer.
Teste sur page factice seulement (serveur local : panne en cours de tour, panne heritee avec
profil hors de la liste visible, recherche avec modale ouverte). PAS TESTE sur le site : la
panne ne se provoque pas ; hypothese a verifier au premier cas reel : pag n = n-ieme titre de
la liste, et Echap ou data-dismiss ferment bien la modale du site.
v11.13.0 (05/12/2026) : playwright.js, ft-connexion.js clique « Se connecter » si
input[type=password]:-webkit-autofill existe (bouton par role, nom exact, 15 s d attente puis
1,5 s) ; retour `clic`. Rien n est tape. Teste sur le portail : clic fait, connecte en 5 s, 8
recherches listees ; puis lot « Formation naturopathie » de 5 CV (4 tours, 91 profils vus, 5 CV
rattaches par ordre, 0 garde : naturopathes deja formes, tous anonymes donc sans empreinte).
Pas teste : mot de passe non prerempli, ecran de code.
v11.13.1 (05/12/2026) : (1) notifier.ps1 supprime, plus aucun toast ni sonnerie (Julien : la
connexion est automatique, l alarme genait) ; connexion manuelle demandee dans le fil seulement,
en routine arret propre apres deux `connecte: false`. (2) Regle « Sophrologue : garde » en
Phase 4 (Julien). (3) Recherche « Formation sophrologie dispo immediate maj 3 mois » creee.
Lots du jour : 4 requetes x 30 nouveaux (55 fiches), puis 2 requetes x 30. Constats : « Formation
naturopathie » 3 fiches sur 30 (naturopathes deja formes) ; « Naturopathie animale » epuisee
(69 vus sur 72). Piege vu : un profil dont le « CV » est un diplome scanne ; l email et le
telephone lus etaient ceux de l ecole de massage, pas du candidat (profil ecarte faute de
contact). Un email de CV au domaine d une ecole ou d une entreprise se relit a l oeil.
v11.15.0 (05/12/2026) : constat du lot de test « Formation naturopathie » : 5 CV telecharges, 5
anonymes, 0 garde, et aucune empreinte laissee, donc 5 CV a retelecharger au lot suivant.
(1) filtres.json, liste `naturopathes` : + conseiller(e) / therapeute / consultante en
naturopathie, « en qualite de naturopathe », « naturopathe humain », « naturopath* en cours de
formation » (lookbehind devenir / etre). (2) assembler.js lot : anonyme ecarte -> empreinte des
120 premiers caracteres de la cle de sa presentation (40 au moins), entree { h, d, p: 1 } ;
anonyme garde -> retiree. notion.js situer : ces entrees partent dans `presentations`, plus dans
`ecartes`. Teste : 3 profils du lot exclus, 6 contre-exemples gardes, 22 tests node, dossier d
essai FT_DOSSIER (2 anonymes ranges, 1 texte court non range, retrait apres choix corrige,
situer « dont 2 d anonymes ecartes »). PAS TESTE sur le site.
v11.15.0 confirmee au lot reel du 05/12 (19 h 41, « Formation naturopathie », 5 CV) : 18 profils
sautes par le filtre dont les 3 du lot du matin, sautesPres 1, 5 anonymes ecartes ranges par
leur presentation (liste : 3 -> 8). 3 naturopathes encore telecharges.
v11.15.1 (05/12/2026) : filtres.json, + « naturopathe en (cabinet|liberal) », « diplomee? /
certifiee? (en|de) naturopath » (pas apres un / le / du / ce / de : « diplome » et « diplôme »
ont la meme cle), « fini / termine / acheve / valide (ma) formation de naturopath », et
« naturopathe disponibilit » (titre finissant par naturopathe). Sonde sur le site, 6 profils :
panneau = date, nom ou intitule, titre facultatif, puis « Disponibilite… » sans ligne entre.
Teste : 5 cas a exclure, 7 a garder, 22 tests node. Pas encore vu en lot reel.
v11.15.1 confirmee au lot reel du 05/12 (19 h 56, « Formation naturopathie », 5 CV, 162 profils) :
filtresExclus 24 (18 au lot precedent ; nouveaux rangs 56, 105, 120, 126, 143, 149), sautesPres 7
dont les 5 anonymes du lot precedent. 0 fiche gardee : trois lots, 15 CV, 0 fiche sur cette
requete, epuisee pour l Ecole.
v11.15.2 (05/12/2026) : filtres.json, + « (realise|effectue|poursuis|suis|fais) (actuellement)
une formation de/en naturopath » et « profil mis a jour le <date> naturopathe » (intitule
anonyme commencant par Naturopathe ; date du site = jj/mm/aaaa, 10 caracteres une fois
normalisee). Teste : 4 cas a exclure, 6 a garder, 22 tests node. Pas encore vu en lot reel.
Lot reel du 05/12 (20 h 22, « infirmiere reconversion », 10 CV, skill 11.15.2) : 139 profils, 17
filtres, 4 sautes par presentation, 5 gardes, 4 fiches ecrites (1 doublon). 4 des 5 gardes ne
quittaient pas le metier (poste d infirmiere recherche, titre seul, specialite prevention) :
Julien tranche « garde seulement celles qui quittent le metier ». Les 4 fiches sont archivees
dans Notion, leurs CV retires de Drive, leurs empreintes rangees.
v11.16.0 (05/12/2026) : SKILL.md Phase 4, regle « Reste dans son metier : hors-cible ». Aucun
script change : le tri reste a la lecture du titre et de la presentation.
v11.17.0 (06/12/2026) : Julien veut que les nouveaux leads de l Ecole entrent seuls dans les
campagnes Warmbly « France Travail reconversion A, B, C », sans relecture. Constat du jour : le
workflow n8n 43 importait les contacts, mais objet, accroche, relance et couple avaient ete poses
a la main le 05/12 ; un lead importe ensuite restait hors campagne. Choix de Julien : textes
ecrits par Claude a l extraction, entree directe, lead douteux hors campagne, repartition a tour
de role par metier. assembler.js lot : sans profil, Objet (40), Accroche (320), Relance (160)
exiges sur chaque fiche avec email, ou « HorsCampagne » (motif, reporte dans Note) ; refus des
accolades, tirets longs, apostrophes et guillemets courbes, sauts de ligne, mots de financement.
notion.js : colonne Relance. Base Notion de l Ecole : colonnes Objet, Accroche, Relance ajoutees.
n8n 43 : lit les trois textes, compte les contacts des trois segments par metier, pose couple.
Teste : 15 cas sur le bloc d assembler.js, 21 controles sur le code des noeuds n8n. Pas encore
vu sur un lot reel.

2026-12-06 — LOT DE CINQ REQUETES dans Claude Desktop (navigateur.js, skill 11.17.0, Fable 5.2),
demande de Julien : ~200 nouveaux leads sans doublon. Base 192 -> 389 (197 fiches, 172 avec
email, 152 avec textes de sequence, 20 HorsCampagne, 185 CV sur Drive, doublons=0 partout).
« auxiliaire de vie reconversion » (filtre auxiliaire-de-vie) : 103 profils vus, 60 CV, 8 fiches ;
presque tous veulent DEVENIR auxiliaire de vie. Puis quatre requetes neuves, filtre ecole :
« formation reflexologie » 60 CV, 54 fiches ; « massage bien-etre » 70 CV, 67 fiches ;
« aromatherapie » 50 CV, 43 fiches ; « phytotherapie » 35 CV, 25 fiches. Julien valide ensuite
la regle « Praticien du bien-etre : garde » (v11.18).
• CHOIX DU LOT, DEVENU REGLE (v11.19) : sur « aromatherapie » et « phytotherapie », preparatrices
  et pharmaciens qui restent en officine mais affichent phyto, aroma ou micronutrition ont ete
  gardes (la regle « reste dans son metier » vise les requetes metier). Julien : « garde-les ».
• PREMIER LOT REEL DE LA v11.17 : assembler.js lot a accepte les 152 jeux Objet / Accroche /
  Relance. Il refuse « finance » (mot de financement) : ecrire « prevision boursiere ».
• NOUVELLE REQUETE PAR SCRIPT : un fichier run_code qui retire les tags (li.tag span.delete),
  tape le mot-cle dans #token-input-champsMultitagQuoi, clique « Ajouter : », puis
  #lancerRechercheCv par evaluate, enregistre la recherche (#search-name, #checkbox-pop-1
  decochee, #submitButtonPopinEnregistrer) a tenu 21 fois sur 21. PIEGE : dans un fichier passe
  a browser_run_code_unsafe, les antislashs sont perdus (« \d », « \n » dans une regex ->
  SyntaxError « missing / ») : aucune regex a antislash, String.fromCharCode(10) et split().
• RELECTURE EN RETARD : publier a rendu relu=24 attendu=25 (code 2) sur le dernier lot ; situer,
  une minute plus tard, comptait bien 25. Un code 2 a une fiche pres se recompte avant d alerter.
• revue coupe la presentation a 90 caracteres : trop court pour trier. Le journal
  ft-journal.json porte le texte entier (champ presentation, cle = pag).
v11.18.0 (06/12/2026) : SKILL.md, regle « Praticien du bien-etre : garde » en Phase 4, cibles
et rendements par requete en tete et en Phase 0 ; annexes.md, quatre recherches enregistrees et
les volumes sondes. Aucun script change.
v11.17 CONFIRMEE SUR LOT REEL (06/12/2026) : le passage n8n 43 de 12 h 17 (12 min pour 172
adresses, Emailit par lots de 2) a passe les 172 fiches avec email en « Importe Warmbly », dont
152 avec textes ; les 25 sans email restent « A importer ». Ne pas relancer n8n 43 a la main
pendant qu un passage tourne : deux passages creeraient chaque contact deux fois. Non verifie :
l entree des 152 contacts dans les campagnes A, B, C cote Warmbly.
v11.19.0 (06/12/2026) : SKILL.md Phase 4, regle « Officine et sante naturelle : garde » (Julien),
renvoi depuis « Reste dans son metier ». Aucun script change.
LOT DU 06/12/2026, SUITE (hypnose et yoga) : « formation hypnose » 60 CV -> 34 fiches (26 avec
email et textes) ; « professeur de yoga » 60 CV -> 54 fiches (44 avec email, 34 avec textes, 10
HorsCampagne « email sans rapport avec le nom »). Base 389 -> 477, doublons=0.
• Beaucoup de praticiens ont une adresse d activite (baiayogacours@, leyogavoiedelharmonie@) : la
  revue la signale « douteux », la fiche part en HorsCampagne. Exception relue a la main : l adresse
  qui porte le prenom, le nom ou les initiales (contact@daviddessolis.com, contact@yoga-emma.fr).
• nom-du-cv.sh reste muet ou rend un intertitre (« COORDONNEES », « A PROPOS ») sur les CV a
  colonnes : lire alors la colonne texte de cv.tsv (grep du nom de fichier), le nom y figure.
v11.19.1 (06/12/2026) : annexes.md, deux recherches enregistrees ; journal. Aucun script change.
LOT DU 06/12/2026, FIN (energeticienne et medecines douces) : « energeticienne » 60 CV -> 33
fiches (23 avec email, 16 avec textes, 7 HorsCampagne) ; « medecines douces » 60 CV -> 15 fiches
(12 avec email et textes). Base 477 -> 525, doublons=0.
• relu=N-1 juste apres « publier » (code 2) s est reproduit deux fois : retard d index Notion.
  Attendre 15 s, recompter par « situer » ; si le total est bon, lancer nettoyer-cv.sh a la main.
• nettoyer-cv.sh supprime secrets.env : relancer charger-secrets.sh avant toute passe suivante.
v11.19.2 (06/12/2026) : annexes.md, deux recherches enregistrees ; journal. Aucun script change.
LOT DU 06/12/2026, SOIR (auxiliaire de puericulture et dieteticienne) : 120 CV -> 8 fiches (2 et
6, toutes avec email et textes). Base 525 -> 533, doublons=0. Requetes a abandonner.
• DECISION DE JULIEN (06/12/2026) : un dieteticien diplome qui cherche un poste de dieteticien
  est ecarte, comme tout « reste dans son metier » sur une requete metier.
• Une eleve actuelle de l Ecole est sortie dans les resultats (en reconversion « conseillere en
  nutrition ») : ecartee. Avant d ecrire un profil qui se dit en formation de naturopathie ou de
  nutrition, chercher son nom dans drafts/ et dans les eleves connus.
v11.19.3 (06/12/2026) : annexes.md, deux recherches enregistrees ; journal. Aucun script change.
LOT DU 06/12/2026, NUIT (yoga et hypnose, deuxieme tranche) : « professeur de yoga » 60 CV -> 54
fiches (44 avec email, 35 avec textes, 9 HorsCampagne) ; « formation hypnose » 60 CV -> 19 fiches
(18 avec email, 16 avec textes, 2 HorsCampagne). Base 533 -> 606, doublons=0.
• Une meme personne peut avoir deux profils (un nomme sans CV rattache, un anonyme avec CV) :
  n ecrire que celui dont le CV est rattache, avec le nom lu sur le CV.
• relu=N-1 au premier « publier » d un lot s est encore produit (107/108) ; meme remede.
v11.19.4 (06/12/2026) : annexes.md, rendement de la deuxieme tranche ; journal. Aucun script change.
v11.22.0 (21/12/2026) : lot du matin (v11.21.1) = 271 CV pour 141 fiches et 90 completes. Trois causes :
130 CV telecharges pour des profils hors cible, chaque profil connu rouvert (3 s piece), une passe par
requete sans retour sur les meilleures. Corrige :
• Liste jugee sans ouvrir : la carte porte le titre et ~150 caracteres de presentation. 64 des 73
  profils connus reconnus ainsi ; 10 cartes chargees en 3 s contre 3 s par profil ouvert.
• Pre-filtre par regles (filtres.json) : rejoue sur les 271 profils du matin, 68 CV inutiles evites sur
  130, 0 profil garde perdu. Attention, regle sur ces memes donnees.
• passe.sh : deux commandes par passe. Ne jamais modifier passe.sh pendant qu il tourne : bash lit le
  fichier au fil de l eau. Pour travailler dessus, lancer une copie.
• Le mot « introuvable » figure dans le code que navigateur.js recopie apres « ### Ran Playwright code » :
  3 recherches enregistrees creees en double, supprimees le soir meme.
• Recherche creee : attendre les mots-cles du formulaire (liste vide lue trop tot), et ecraser les
  retours a la ligne avant de lire les libelles des filtres.
• Liste qui cesse de se charger : elle passait pour une fin de liste (20 profils lus sur 9 968). Le script
  dit « liste bloquee » et reessaie deux fois ; aucun CV lu sur panne = passe annulee, pas notee.
• PC sature (0,7 a 1 Go de memoire libre sur 15,7, autres sessions ouvertes) : la page se fige, le clic
  expire a 10 s, puis meme l ordre d arret reste sans reponse et des processus Chromium orphelins gardent le
  profil verrouille. passe.sh verifie que la page vit et redemarre le navigateur ; l arret tue l arbre entier
  au bout de 8 s. Fermer les autres sessions avant un lot reste la vraie solution.
• Un « CV » peut etre un diplome : l e-mail et le telephone lus sont alors ceux de l ecole. Email et
  Telephone vides dans choix.json (21/12, attestation d une ecole de massage).
LOT DU 21/12/2026, SOIR (v11.22, 40 CV par passe, entrees hors Microsoft) :
  massage bien-etre 40 CV, 38 fiches, 28 entrees (+ 4 Microsoft), 608 s
  professeur de yoga 40, 36, 26 (+ 3), 370 s ; praticienne bien-etre 40, 38, 23 (+ 7), 261 s
  infirmiere reconversion 40, 4, 4, 183 s ; formation nutrition 15, 5, 4 (+ 1), 299 s, liste bloquee
  praticienne bien-etre, 2e tranche apres minuit : 40, 40, 29 (+ 8), 1 719 s, PC sature ; 207 profils
  parcourus, dont 137 juges sur la liste
  Total 215 CV, 161 fiches, 114 entrees + 23 Microsoft : 53 entrees pour 100 CV, contre 33 le matin.
  Apres Emailit, environ une entree sur huit est refusee (catch_all, invalid, role) : viser 115 pour 100.
v11.22.1 (22/12/2026) : page de CV de 1 414 x 2 000 points, image de 3 928 x 5 555 : plus de 6 min pour un
seul CV. Grand cote plafonne a 2 340 px (A4 a 200 dpi), delai de 120 s par etape. La lecture optique avait
lu « evrine… » pour « cvrine… » : quand le debut de l adresse ressemble au nom a une ou deux lettres pres, relire
le CV. « routine-passes.json » garde trois jours : apres minuit, la premiere passe effacait la veille.
v11.22.4 (23/12/2026) : lot de 7 h arrete a 20 entrees sur 100, une passe au lieu de huit. PowerShell 5.1 n echappe
pas les guillemets d un argument : « extraire "praticienne bien-etre" ecole 40 » arrivait coupe apres « extraire
praticienne ». L apres-midi, 80 CV lus vides : MSYS_NO_PATHCONV=1 dans la session, pdftotext et tesseract
recevaient des chemins « /c/... ». Les deux sont dans tests/lancement.test.js. Ne jamais essayer lancer-lot.ps1
avec un faux « claude » pose dans le PATH : absent, c est le vrai qui part (fait le 23/12, arrete en deux minutes,
rien d ecrit dans Notion).
v11.23.0 (24/12/2026) : plus aucun CV garde, demande de Julien (place prise sur le PC). La copie sur Drive est
retiree, et nettoyer-cv.sh efface au lieu de mettre a la corbeille : 520 elements et 466 Mo y dormaient. Le
telechargement lui-meme reste, le temps d une passe : l email d un candidat n est que dans son CV.
