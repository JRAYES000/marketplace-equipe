---
name: email-prospection
description: "Rédige un e-mail de prospection à froid qui obtient une réponse : partenariat, demande de lien ou article sponsorisé (netlinking), pitch presse, proposition à un média, un blog ou un annuaire. Ordre imposé par Julien : accroche qui interpelle, offre irrésistible, une seule question pour répondre. Vente à froid : accroche frontale sur ce que le prospect perd, ton sec, aucune phrase de présentation. Moins de 125 mots, puis passe humanizer et mise en forme message-outlook. Couvre aussi l'envoi en série par Warmbly (gras, signature sans image, test). Se déclenche pour « rédige un mail de prospection », « cold mailing », « campagne Warmbly », « pitch ce média », « demande de lien », « mail de partenariat », « rends ce mail plus percutant ». Pas pour une réponse à un client ou un collègue (message-outlook seule), ni un post de réseau social."
---

# E-mail de prospection à froid

Le destinataire lit l'objet et les deux premières lignes (l'aperçu de sa boîte), puis décide en
cinq secondes. Tout le message sert cette décision.

Cette skill dit **quoi écrire**. La forme Outlook (HTML inline, presse-papiers) vient de
`message-outlook`, la chasse aux tics IA de `humanizer` (mode embarqué). Charger les deux.

## Avant d'écrire

1. **Lire ce que le destinataire a publié** (article, fiche, page) et vérifier en direct :
   titre exact, date, liens déjà présents, mention existante de nous. Un fait faux tue le
   message. Jamais de mémoire ni depuis un relevé ancien. Un lot : déléguer la lecture à un
   sous-agent, un article récent par site, contact revérifié.
2. **Trouver le bon destinataire** : prénom de l'auteur affiché sur le site, sinon adresse de
   rédaction, sinon formulaire. Noter la source. Tutoyer si le site tutoie ses lecteurs.
3. **Définir l'offre** (voir plus bas). Sans offre, pas de message.

## L'ordre (exigence de Julien, 21/11/2026)

| Bloc | Contenu | Longueur |
|---|---|---|
| Objet | Le bénéfice pour lui, chiffré si possible : « 80 € pour un article déjà écrit » | 3 à 7 mots |
| **1. Accroche, en gras** | Ce qu'il gagne, tout de suite, en parlant de lui : « Vous pouvez gagner 80 € en publiant sur [site] un article que j'écris à votre place. » | 1 phrase |
| 2. Pourquoi lui | Un fait précis tiré de **son** contenu, relié à l'offre | 1 phrase |
| 3. Qui je suis | Prénom, structure, ce qu'elle fait | 1 à 2 phrases |
| **4. Ce que vous recevez** | 2 ou 3 puces, début en gras : le livrable, l'argent ou la contrepartie, la garantie | 1 ligne par puce |
| **5. En échange** | Notre demande, une ligne, conditions comprises | 1 phrase |
| 6. Question | Une seule, qui se répond en un mot : « Je vous l'envoie ? Un "oui" suffit. » | 1 phrase |
| Signature | Nom, structure, site | 3 lignes |

**Corps : 125 mots au plus** (75 à 125 obtiennent le plus de réponses), lisible sans défiler sur
mobile. Plus long : couper.

Ce qui ne passe pas : une première ligne qui parle de nous (« Je suis… », « Nous sommes… ») ou de
notre produit. La présentation vient en troisième, jamais avant l'accroche (en vente à froid, elle
disparaît : section suivante). Un pitch en ouverture
fait chuter les réponses (Gong, jusqu'à −57 %, chiffre de vendeur, indicatif).

## Vente à froid : l'accroche frontale (décisions de Julien, 18/12/2026)

Pour un mail qui vend un service à une entreprise qui ne nous connaît pas (campagnes « Domaines »
de Claude Agency). Le tableau ci-dessus reste celui d'une demande de partenariat ou de lien.

- **La première phrase interrompt.** Elle affirme, sans nuance, ce que le prospect perd, avec un
  détail qui n'appartient qu'à lui : « Quelqu'un qui tape "un coach sportif à Mouans-Sartoux"
  sur Google n'a aucune chance de vous trouver. » C'est la phrase la plus importante du mail :
  l'écrire en premier, la réécrire en dernier.
- **Jamais « J'ai lu votre site » en ouverture** : c'est la marque du mail généré. La preuve
  qu'on a regardé vient en deuxième ligne, en une phrase sèche : « J'ai regardé tmcoaching06.fr :
  coaching en studio à Mouans-Sartoux, diplôme BPJEPS. Personne ne le voit. »
- **Aucune phrase de présentation dans le corps** : ni « Je suis Julien Rayes, de… », ni preuve
  tirée d'une autre activité. La signature dit qui écrit.
- **Ton** : vouvoiement, phrases courtes et sèches, un peu familier et un peu agressif (« on
  crame son budget pour rien », « j'appelle ça de l'escroquerie », « pas de demandes de clients,
  pas de facture »). Une opinion assumée par mail. Pas de tutoiement.
- **Pas de puces** dans ce format : cinq ou six paragraphes d'une ou deux phrases, un seul
  passage en gras (la promesse de paiement au résultat).
- **Objet dans le même ton**, 3 à 6 mots : « Google ne vous connaît pas », « Vos clients sont
  chez vos concurrents ».
- **100 à 125 mots**, mention d'origine de l'adresse comprise.
- **Une affirmation non vérifiée se signale à Julien avant l'envoi** (« ChatGPT cite trois noms,
  pas le vôtre » n'est vrai que si la question a été posée). Lui seul décide de l'assumer.

Mesure du 18/12/2026, lot « Domaines Test 2 » : trois variantes de 116 à 133 mots. Aucun taux de
réponse encore : ces règles sont un choix de Julien, pas un résultat.

## L'offre irrésistible

Elle lève toutes les objections avant qu'il les formule :

- **Le travail est fait** : texte écrit, relu, prêt à publier ; données ou tableau prêts à
  intégrer ; interview écrite d'un expert ; mise à jour d'un article daté.
- **L'argent est clair** quand il y en a : montant HT, mode et moment du paiement (« par virement,
  le jour de la mise en ligne »). Jamais de « tarif à discuter » : un chiffre.
- **Le risque est nul pour lui** : il garde le dernier mot, modifie ce qu'il veut, ne publie pas
  si le texte ne lui plaît pas.
- **Aucun effort** : il relit et publie, c'est tout.

Règles :

- **Ne promettre que ce qui existe ou que Julien a validé** : disponibilité d'un expert, code
  promo, accès gratuit, délai de livraison. Demander avant de l'écrire.
- **Argent seulement sur décision explicite de Julien.** Le prix vient de la grille du projet
  (École Naturo : `netlinking-ecole-naturo`, `references/prix-reference.md`).
- **Lien payé** : suivre la règle en vigueur de la skill netlinking du projet (attribut, ancre).
  École Naturo au 21/11/2026 : dofollow par défaut, jamais d'ancre exacte, mention « article
  sponsorisé » (obligation légale d'identifier une publicité), lien gardé 12 mois.
- Une rédaction de presse ne vend pas ses articles : pitch éditorial seulement, sans argent.
- Lien déjà présent chez lui : remercier d'abord, proposer de l'améliorer, ne pas le redemander.
- Ne pas chercher le contrôle éditorial : on paie le travail, pas l'opinion.

## Ce qu'on bannit

- Formules : « Je me permets », « J'espère que vous allez bien », « Je reste à votre
  disposition », « un rapide échange de 15 minutes », « n'hésitez pas », « suite à », « J'ai lu votre site » en
  ouverture.
- Demande de rendez-vous ou d'appel au premier message : une question d'intérêt (« ça vous
  intéresse ? », « je vous l'envoie ? ») répond mieux à froid.
- Plusieurs demandes ou plusieurs questions. Paragraphes de plus de deux phrases.
- Superlatifs sur nous. Faits inventés pour faire concret, y compris sur ses lecteurs
  (« beaucoup de vos lectrices… ») : écrire ce qu'on a vu, pas ce qu'on suppose.
- Objet en capitales, points d'exclamation, « gratuit » dans l'objet.
- Typographie trop parfaite (`humanizer` F8) : guillemets droits `"..."`, apostrophe droite.

## Contenu santé (École Naturo et sites YMYL)

Aucune allégation thérapeutique, ni « CPF », ni « reconnue », pas de chiffre de santé sans
source. Ne pas reprendre dans l'accroche une affirmation santé du site visé (complément, hormone,
symptôme) : s'accrocher à son sujet, pas à sa promesse.

## Livraison

- Brouillon en HTML `message-outlook`, avec un cadre interne non collé : destinataire et source
  de l'adresse, objet, article d'accroche avec URL et date, cible et ancre, prix et prix max,
  points à vérifier.
- Lot : un gabarit unique par script, une accroche et un « pourquoi lui » écrits à la main par
  site, puis un récapitulatif HTML de tous les messages pour relecture d'un coup.
- Contrôle avant de rendre, par script : aucun tiret cadratin, aucune formule bannie, aucun mot
  interdit, corps sous 125 mots.
- **Ne jamais envoyer ni remplir de formulaire sans l'accord explicite de Julien.** Montrer les
  messages, attendre le oui.

## Envoi en série par Warmbly (décisions de Julien, 26/11/2026)

Pour un lot de contacts chargé dans Warmbly (CLI `warmbly`, clé d'API de l'espace dans un
fichier hors dépôt, jamais affichée). La délivrabilité passe avant l'esthétique.

- **Gras par défaut**, sans que Julien le redemande : 3 ou 4 mots ou groupes de mots par mail,
  ceux qui portent la promesse (gratuit, durée, livrable, le choix à faire). Jamais une phrase
  entière de politesse, jamais l'accroche personnalisée. Balise `<b>` dans `body_html`, et la
  même version sans balise dans `body_plain`.
- **HTML léger** : campagne avec `text_only=false`, suivi des ouvertures et des clics coupé.
  Du texte, des `<div>` et du gras. Ni image, ni logo, ni couleur de fond, ni bouton, ni tableau.
- **Pas de logo ni d'image dans la signature** : une image fait basculer un mail à froid vers
  « Promotions » ou le courrier indésirable, et beaucoup de messageries la bloquent. Signature
  en texte : nom en gras, domaine, une ligne de statut en gris. Si Julien redemande un logo,
  rappeler ce coût avant de le poser.
- **Pas de lien au premier mail** quand Julien choisit la question finale (« On vous envoie le
  lien ? ») : le lien part à ceux qui répondent.
- **La signature est celle de la boîte** (`mailbox edit`, `signature_plain` et `signature_html`,
  `signature_sync` à `true`, sinon elle n'est pas ajoutée en HTML). Ne pas la répéter dans le
  corps : Warmbly l'ajoute après.
- **Ligne de désinscription** : Warmbly en ajoute une après la signature (anglais par défaut).
  Le texte se règle dans le tableau de bord, Settings > Sending > Unsubscribe > Wording ; par
  campagne, Settings > Deliverability > Opt-out line (« Nothing » quand le corps porte déjà la
  mention). `settings edit` et `campaign set-advanced` ne modifient pas ce texte (essayé le 26/11).
- **Variables** : syntaxe Go, `{{.FirstName}}`, et `{{.nom_du_champ}}` pour un champ
  personnalisé du contact. Accroche et objet propres à chaque contact se rangent en champs
  personnalisés (`accroche`, `objet`), un champ `lot` sert à bâtir le segment.
- **Dernière phrase du corps** : comment s'opposer (« Répondez "stop" et nous les supprimons »).
  Ne jamais écrire que des coordonnées viennent de France Travail, ne jamais parler du CPF
  (règle de Julien du 16/12/2026). Ne citer aucune donnée de santé ou de handicap.
- **Toujours un test avant de rendre** : `campaign test <id> --mailbox … --to <adresse de
  Julien> --contact <id>`, puis lire le mail reçu (corps, signature, mention, onglet d'arrivée).
  Le contrôle avant envoi de Warmbly ne montre pas ces ajouts.
- **La campagne reste en `draft`** : `campaign start` seulement sur l'accord explicite de Julien.

## Relance

Une seule, 7 jours après, sans réponse : deux phrases, même offre, objet repris avec « Re : ».
Après, on arrête.

## Sources (relevées le 21/11/2026)

Longueur, accroche, question finale : [Overloop](https://overloop.com/blog/whats-the-best-email-length-for-sales-outreach),
[Gong](https://www.gong.io/blog/cold-email-stats), [Lavender](https://lavender.ai/blog/sales-email-frameworks),
[lemlist](https://www.lemlist.com/fr/blog/cold-email-copywriting). Démarchage de blogs (montant et
conditions annoncés, pas de contrôle éditorial) : [Seer Interactive](https://www.seerinteractive.com/insights/good-bad-blogger-outreach-examples),
[G2](https://learn.g2.com/blog-outreach). Chiffres de vendeurs : des tendances, pas des lois.
