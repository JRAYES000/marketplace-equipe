// Script d'extraction v9.6 — un lot de profils France Travail Pro.
// v11.10 (2026-12-04) : pre-filtre par mots du panneau (`window.__filtre`), avant tout CV.
// v11.3 (2026-11-26) : profil sans CV ecarte d'office (`deja: true, sansCV: true`), plus aucun
//   clic « Afficher le numero ».
// v10.0 (2026-10-04) : route Playwright. Injecte par ft-extraction.js (scripts/playwright.js), qui
//   ouvre lui-meme le premier profil d'un vrai clic. Les points 1, 1 bis et la LIMITE CONNUE
//   ci-dessous ne valent plus que pour le repli Claude in Chrome : Playwright ne bride pas les
//   fenetres cachees et n'exige aucune autorisation de telechargements multiples.
// v9.6 (2026-10-04) : plus aucune localisation lue (commune, adresse) : Julien n'en a pas besoin.
// v9.2 (2026-09-29) : les hors-cible deja vus sont sautes comme les profils deja en base.
//   `window.__connusBruts` peut etre l'objet { noms, ecartes } rendu par « notion.js situer » :
//   `ecartes` = empreintes SHA-256 tronquees (16 hex) de la cle « prenom nom », calculees ici
//   avec crypto.subtle. La ligne du journal porte `deja: true, ecarte: true`.
// v9.1 (2026-09-29, audit) :
//   • verrou : un second `__run` pendant qu'un premier tourne (timeout CDP) est refuse au lieu
//     de cliquer « Suivant » en double ;
//   • budget 28 s au lieu de 35 : un tour peut durer ~9 s, et 35 + 9 frolait le timeout de 45 s ;
//   • recherche detectee (« N resultats pour : X ») : si elle change, `__log` est archive et
//     remis a zero, sinon ses numeros de pagination faisaient sauter les profils de la nouvelle
//     recherche. Chaque ligne porte `recherche`. `window.__reset()` le fait a la main ;
//   • retour compact (compteurs + « pag nom ») : le pont coupe la sortie vers 1 000 caracteres,
//     le lot complet se lit par `__exporter()` ;
//   • commune lue d'abord apres « Adresse », telephone du texte cherche avant « Experiences »
//     (sinon ceux d'un employeur pouvaient etre pris).
// v8.0 (2026-09-29) : chaque profil telecharge porte `dlRang` (0, 1, 2…), son rang
//   de telechargement dans la session. `window.__exporter()` fait telecharger le
//   journal en `ft-journal.json` : plus de transcription a la main, `assembler.js`
//   le lit directement dans Downloads.
// v5.3 (2026-09-29) : chaque profil journalise aussi `presentation`, le texte
//   que le candidat ecrit sur son profil. Il alimente la Note de la fiche Notion, qui ne
//   doit plus jamais rester vide (deux fiches du 29/09 l'etaient).
// v5.2 (2026-09-29) : dedoublonnage PENDANT le parcours. `window.__connus`
//   (Set de cles « prenom nom » normalisees, construit depuis `window.__connusBruts`
//   injecte avant le script)
//   fait sauter un profil deja en base AVANT tout clic : ni « Afficher le
//   numero », ni telechargement, ni OCR, ni appariement. `__run(n)` compte
//   desormais n NOUVEAUX profils, et s'arrete sur un budget de temps pour tenir
//   sous le timeout CDP. Mesure du 29/09 : 17 profils sur 20 etaient deja en
//   base, et chacun coutait un CV, un OCR et un appariement pour rien.
// Réécrit le 2026-09-17 après un run réel : la version de juin ne fonctionnait
// plus, son sélecteur de panneau ne trouvait plus rien et rendait `done: 0`.
//
// AVANT de l'injecter :
//   1. INJECTER `scripts/arriere-plan.js`. Il rebranche les attentes et les
//      animations sur un Web Worker, seul moyen de travailler onglet caché :
//      sinon le parcours rampe à 25 s par profil SANS lever d'erreur, et la
//      modale du profil ne s'ouvre jamais (requestAnimationFrame est gelé) ;
//   1 bis. l'onglet doit être VISIBLE pour LANCER la recherche et ouvrir le
//      premier profil — les clics du protocole de débogage n'atteignent pas un
//      onglet caché, et la liste de résultats ne s'y rend pas. Une fois le
//      premier profil ouvert, l'onglet peut repasser en arrière-plan : le bouton
//      « Suivant » répond au clic JavaScript ordinaire ;
//   2. être connecté (le nom du compte s'affiche en haut à droite ; « Connexion »
//      signifie que la session est fermée, et sans elle ni nom ni CV) ;
//   3. avoir lancé la recherche et appliqué les filtres ;
//   4. avoir ouvert le PREMIER profil d'un VRAI CLIC de souris. Un `.click()` en
//      JavaScript sur `button.lienclic-profil` ne l'ouvre pas : le handler exige
//      un événement de confiance.
//
// L'INJECTER PRÉCÉDÉ DE `await` : l'IIFE rend une promesse, et sans `await` le
// résultat revient en `{}` — ce qui se lit comme un lot vide.
//
// Pièges encodés ici, à ne pas réintroduire en le réécrivant :
//   • Le panneau est `div.modal-body`. Le repérer par « Profil mis à jour le »
//     SEUL : exiger « Adresse » en plus le fait rater tous les profils qui n'ont
//     pas de bloc adresse, et le script s'arrête en croyant la liste finie.
//   • `textContent` ne contient PAS « EXPÉRIENCES » : la majuscule vient du CSS.
//     Tout test de libellé passe par `innerText`, ou par du texte normalisé.
//   • Le bouton « Suivant » est re-sélectionné à chaque tour (re-render), et la
//     comparaison de libellé se fait sur du texte normalisé.
//   • L'attente après « Suivant » est conditionnelle : on sonde le compteur de
//     pagination, on n'attend pas un délai fixe.
//   • `window.__log` n'est jamais réassigné : un lot perdu reste récupérable par
//     `JSON.stringify(window.__log)`.
//
// LIMITE CONNUE — téléchargement des CV : le `.click()` JS sur « Télécharger »
// ne ramène qu'UN fichier par session. Chrome bloque les téléchargements
// automatiques multiples et affiche une demande d'autorisation dans la barre
// d'adresse. Autoriser pro.francetravail.fr à télécharger plusieurs fichiers
// AVANT de lancer un lot, sinon tous les emails manqueront sauf un.

// S'injecte une fois, puis se rappelle par `await window.__run(n)` : re-injecter
// le script entier a chaque lot coute des jetons pour rien. Chaque appel s'arrete
// de lui-meme sur son budget de temps (28 s), sous le timeout CDP de 45 s.
window.__log = window.__log || [];
window.__logArchive = window.__logArchive || [];
// Vide `__log` sans le reassigner ; ce qu'il contenait reste dans `__logArchive`.
window.__reset = (motif = 'a la main') => {
  const n = window.__log.length;
  window.__jugesJusqu = 0;
  window.__logArchive.push(...window.__log.splice(0));
  return 'journal remis a zero (' + motif + ') : ' + n + ' ligne(s) archivee(s)';
};
// Signature de la recherche affichee : l'en-tete « N resultats pour : X ».
window.__signature = () => {
  const m = (document.body.innerText || '').match(/(\d[\d\s ]*)\s*r[ée]sultats?\s+pour\s*:?\s*([^\n]+)/i);
  return m ? (m[1].replace(/\D/g, '') + ' | ' + m[2].replace(/\s+/g, ' ').trim()) : null;
};
// Rang du prochain telechargement. Chrome enregistre les CV dans cet ordre :
// `assembler.js` s'en sert pour rattacher chaque CV a son profil.
window.__dl = window.__dl || 0;
window.__connus = window.__connus || new Set();

// Cle de dedoublonnage : minuscules, sans accents ni ponctuation, espaces
// reduits. Doit rester identique a celle construite depuis Notion (SKILL.md,
// Phase 1) : « Prenom NOM » cote page, `Prenom || ' ' || Nom` cote base.
window.__cle = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Noms connus injectes BRUTS avant le script (`window.__connusBruts = [...]`,
// « Prenom NOM » tels que « notion.js situer » les rend) : la normalisation se fait ici, une
// seule fois, avec la meme fonction que pour les noms lus dans le panneau.
const __bruts = window.__connusBruts || [];
(Array.isArray(__bruts) ? __bruts : (__bruts.noms || [])).forEach(n => window.__connus.add(window.__cle(n)));
// Hors-cible deja vus : empreintes seules (assembler.js), jamais un nom en clair.
window.__ecartes = window.__ecartes || new Set();
(Array.isArray(__bruts) ? [] : (__bruts.ecartes || [])).forEach(h => window.__ecartes.add(h));
// Empreintes des textes de presentation des fiches deja en base (v11.6).
window.__presConnues = window.__presConnues || new Set();
(Array.isArray(__bruts) ? [] : (__bruts.presentations || [])).forEach(h => window.__presConnues.add(h));
// Doit rester egale a `empreinte` d'assembler.js : SHA-256 de la cle, 16 premiers hex.
window.__empreinte = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(window.__cle(s))))]
  .map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);

// v11.22 : tri d'un profil avant tout CV. `texte` = panneau entier ; `titre` = nom affiche + titre ;
// `pres` = texte ecrit par le candidat. Rend '' (garde), ou { motif, regle }.
//   F.exclure / F.inclure : motifs sur le panneau entier (v11.10) ;
//   F.regles : [{ nom, champ: 'titre' | 'profil', motifs, sauf }] : saute si un motif est trouve et
//     aucun « sauf » (toujours cherche dans titre + presentation, ou le titre si sauf_champ = titre) ;
//   F.exiger : au moins un motif dans titre + presentation (« en reconversion » sur une requete metier).
// Presentation vide : `exiger` se lit sur le panneau entier, pour ne pas sauter a l'aveugle.
window.__trier = (texte, titre, pres, F) => {
  if (!F) return '';
  const tx = window.__cle(texte), ti = window.__cle(titre), pr = ti + ' ' + window.__cle(pres);
  const un = (l, s) => (l || []).some(m => new RegExp(m).test(s));
  if (un(F.exclure, tx)) return { motif: 'exclu', regle: 'naturopathe ou aspirant' };
  if ((F.inclure || []).length && !un(F.inclure, tx)) return { motif: 'hors-metier', regle: 'metier absent' };
  for (const g of F.regles || []) {
    if (un(g.motifs, g.champ === 'titre' ? ti : pr) && !un(g.sauf, g.sauf_champ === 'titre' ? ti : pr)) return { motif: 'hors-cible', regle: g.nom };
  }
  if ((F.exiger || []).length && !un(F.exiger, window.__cle(pres) ? pr : tx)) return { motif: 'hors-metier', regle: 'depart du metier non dit' };
  return '';
};

// v11.22 : juge les profils depuis la liste de resultats, sans les ouvrir. Chaque carte porte le titre et
// les ~150 premiers caracteres de la presentation : assez pour reconnaitre une fiche deja en base (meme
// empreinte de 120 caracteres que le panneau), un profil vu sans CV depuis moins de 30 jours, ou un titre
// hors cible. Mesure du 21/12/2026 : 64 des 73 profils connus reconnus, 3 s pour 10 cartes au lieu de 3 s
// par profil ouvert. Le n-ieme titre de la liste est le profil n du panneau. Un doute = le profil est ouvert.
// Rend { suivant: rang du premier profil a ouvrir (0 si aucun), aOuvrir, titres }.
window.__sansCV = window.__sansCV || new Set();
(Array.isArray(__bruts) ? [] : (__bruts.sansCV || [])).forEach(h => window.__sansCV.add(h));
window.__lireCarte = brut => {
  const L = (brut || '').split('\n').map(s => s.trim()).filter(Boolean);
  const d = L.findIndex(s => /^Disponibilit/i.test(s));
  if (d < 1) return null;
  const f = L.findIndex((s, i) => i > d && /^Points forts/i.test(s));
  const pres = L.slice(d + 1, f < 0 ? undefined : f).join(' ');
  return { titre: L.slice(0, d).join(' '), pres, coupee: /(\.\.\.|…)$/.test(pres) || pres.length >= 145 };
};
window.__juger = async () => {
  window.__sauts = true;
  const titres = [...document.querySelectorAll('button.lienclic-profil.text-entreprise')];
  const faits = new Set(window.__log.map(r => r.pag)), F = window.__filtre;
  let premier = 0, aOuvrir = 0;
  for (let i = 0; i < titres.length; i++) {
    const pag = i + 1;
    if (faits.has(pag)) continue;
    const bloc = titres[i].closest('.media-body'), c = bloc && window.__lireCarte(bloc.innerText);
    let e = null;
    if (c) {
      const k = window.__cle(c.pres).slice(0, 120);
      const h = k.length >= 40 ? await window.__empreinte(k) : '';
      if (h && window.__presConnues.has(h)) e = { dejaPres: true };
      else if (h && window.__sansCV.has(h)) e = { sansCV: true };
      else if (F) {
        // Presentation coupee : seules les regles qui se lisent en entier dans le titre s'appliquent.
        const G = { exclure: F.exclure, regles: (F.regles || []).filter(g => g.champ === 'titre' && (g.sauf_champ === 'titre' || !c.coupee)) };
        const tri = window.__trier(c.titre + ' ' + c.pres, c.titre, c.pres, G);
        if (tri) e = { filtre: tri.motif, regle: tri.regle, titre: c.titre, presentation: c.pres };
      }
    }
    if (e) window.__log.push({ pag, nom: '', deja: true, liste: true, ...e, recherche: window.__recherche || null });
    else { aOuvrir++; if (!premier) premier = pag; }
  }
  window.__jugesJusqu = titres.length;
  return { suivant: premier, aOuvrir, titres: titres.length };
};

// BATCH = nombre de NOUVEAUX profils voulus. BUDGET_MS = duree max d'un appel :
// un profil deja connu coute ~0,3 s, un nouveau ~2-3 s, et un tour peut aller a ~9 s
// (1,6 + 1,5 + 6) ; 28 s + 9 s reste sous le timeout CDP de 45 s. Relancer `__run`
// tant que `arret` vaut « budget ».
window.__run = async (BATCH = 8, BUDGET_MS = 28000) => {
  if (window.__enCours) return JSON.stringify({
    erreur: '__run deja en cours depuis ' + Math.round((Date.now() - window.__enCours) / 1000) + ' s : ne pas relancer, sonder window.__log.length jusqu a stabilisation'
  });
  window.__enCours = Date.now();
  try { return await window.__corps(BATCH, BUDGET_MS); } finally { window.__enCours = 0; }
};

// Rang affiche par la fenetre de profil (« 12 / 5029 »), pour verifier qu'un clic a ouvert le bon.
window.__rang = () => {
  const p = [...document.querySelectorAll('div.modal-body')].find(e => (e.textContent || '').includes('Profil mis à jour le'));
  const m = p && (p.closest('.modal') || p).innerText.match(/(\d+)\s*\/\s*\d+/);
  return m ? +m[1] : null;
};

window.__corps = async (BATCH, BUDGET_MS) => {
  const debut = Date.now();
  let reset = '';
  const sig = window.__signature();
  if (sig && window.__recherche && sig !== window.__recherche) reset = window.__reset('recherche changee : ' + sig);
  if (sig) window.__recherche = sig;
  // Toutes les attentes passent par le Worker de `arriere-plan.js`. Sans lui, repli
  // sur setTimeout : le script tourne, mais 22 fois plus lentement en arriere-plan.
  const pause = window.__pause || (ms => new Promise(r => setTimeout(r, ms)));
  // Le parcours tourne en arriere-plan, mais SEULEMENT si les parades sont en place.
  // Sans elles, il ne plante pas : il rampe a 25 s par profil, ce qui se lit comme un
  // site lent et fait chercher la panne au mauvais endroit.
  if (document.hidden && !window.__pause) return JSON.stringify({
    erreur: 'ONGLET CACHE ET PARADES ABSENTES — injecter scripts/arriere-plan.js, ou remettre l onglet au premier plan. Sans cela le parcours passe de 0,3 s a 25 s par profil, sans lever d erreur.'
  });
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const P = () => [...document.querySelectorAll('div.modal-body')]
    .filter(e => (e.textContent || '').includes('Profil mis à jour le'))
    .sort((a, b) => (a.textContent || '').length - (b.textContent || '').length)[0];

  const modale = () => { const p = P(); return p ? (p.closest('.modal') || p.parentElement.parentElement) : null; };
  const pag = () => { const m = modale(); const r = (m ? m.innerText : '').match(/(\d+)\s*\/\s*\d+/); return r ? +r[1] : null; };
  const suivant = () => [...document.querySelectorAll('button,a')]
    .filter(e => e.offsetParent !== null)
    .find(e => /^suivant$/i.test(norm(e.textContent)));
  const attendre = async prev => {
    const t0 = Date.now();
    while (Date.now() - t0 < 6000) {
      await pause(200);
      const p = pag();
      if (p !== null && p !== prev) return p;
    }
    return pag();
  };

  // Passe au profil suivant. v11.22 : quand la liste a deja juge les suivants (`__juger`), le trou se
  // saute d'un coup : `arret: saut`, et playwright.js ouvre d'un vrai clic le prochain a lire.
  const avancer = async courant => {
    if (window.__sauts) {
      const faits = new Set(window.__log.map(r => r.pag));
      let k = courant + 1;
      while (faits.has(k)) k++;
      // Trou de deux profils ou plus, ou carte pas encore jugee : on repasse par la liste.
      if (k > courant + 2 || k > (window.__jugesJusqu || 0)) return 'saut';
    }
    const nx = suivant();
    if (!nx) return 'suivant introuvable';
    nx.click();
    return await attendre(courant) === courant ? 'pagination bloquee a ' + courant : '';
  };

  // Texte de presentation du panneau, coupe avant « Adresse » (un candidat y avait colle la sienne).
  const presDe = t => norm((t.match(/\nDisponibilit[^\n]*\n([\s\S]*?)(?:\n\s*(?:Points forts|Pour des raisons de s|Adresse\b)|$)/) || [])[1] || '');

  const lot = [];
  let arret = 'batch atteint';
  let sautes = 0, sautesEcartes = 0, sansCV = 0, sautesPres = 0, filtresExclus = 0, filtresHorsMetier = 0, filtresHorsCible = 0;

  for (let i = 0; lot.length < BATCH; i++) {
    if (Date.now() - debut > BUDGET_MS) { arret = 'budget'; break; }
    const p = P();
    if (!p) { arret = 'panneau absent a l iteration ' + i; break; }
    const courant = pag();

    // Reprise après interruption : on saute ce qui est déjà journalisé.
    if (window.__log.some(r => r.pag === courant)) {
      const a = await avancer(courant);
      if (a) { arret = a; break; }
      continue;
    }

    // Deja en base ? On le sait avant tout clic : le nom est dans le panneau.
    // Un profil anonyme (nom remplace par l'intitule) n'est jamais saute : son
    // identite ne se lit que dans le CV.
    const t0 = p.innerText || '';
    // `\n+` : le panneau met une ligne vide entre la date et le nom (mesure du 29/09/2026 :
    // sans cela nom0 restait vide et aucun profil deja en base n'etait saute).
    const nom0 = ((t0.match(/Profil mis à jour le [^\n]+\n+([^\n]+)/) || [])[1] || '').trim();
    const ecarte = !!nom0 && window.__ecartes.size > 0 && !window.__connus.has(window.__cle(nom0)) &&
      window.__ecartes.has(await window.__empreinte(nom0));
    if (nom0 && (ecarte || window.__connus.has(window.__cle(nom0)))) {
      window.__log.push({ pag: courant, nom: nom0, deja: true, ...(ecarte ? { ecarte: true } : {}), recherche: window.__recherche || null });
      sautes++;
      if (ecarte) sautesEcartes++;
      const a = await avancer(courant);
      if (a) { arret = a; break; }
      continue;
    }

    // Le téléphone vient du CV par OCR, pas du panneau : mesuré le 2026-09-17,
    // l'OCR en rend 25 sur 26 CV, contre 25 profils sur 30 pour le clic, et il
    // trouve des numéros que le panneau n'affiche pas du tout.
    // v11.6 : profil deja en base reconnu a son texte de presentation. Un profil anonyme n'a
    // pas de nom a comparer, et il etait retelecharge a chaque lot (4 sur 24 le 26/11/2026).
    // Meme calcul que « notion.js situer » : empreinte des 120 premiers caracteres de la cle,
    // 40 au moins pour ne pas confondre deux textes courts.
    const clePres = window.__cle(presDe(t0)).slice(0, 120);
    if (window.__presConnues.size && clePres.length >= 40 && window.__presConnues.has(await window.__empreinte(clePres))) {
      window.__log.push({ pag: courant, nom: nom0, deja: true, dejaPres: true, recherche: window.__recherche || null });
      sautes++;
      sautesPres++;
      const a = await avancer(courant);
      if (a) { arret = a; break; }
      continue;
    }

    // v11.10 : pre-filtre (`window.__filtre = { inclure: [...], exclure: [...] }`, pose par
    // ft-extraction.js depuis `playwright.js preparer --filtre`). Regex sur le texte normalise
    // (__cle) de tout le panneau. Profil refuse = saute sans CV ni OCR, ne compte pas dans la
    // cible, ne laisse aucune empreinte : un lot sans filtre ou avec un autre filtre le reverra.
    const F = window.__filtre;
    if (F) {
      const bloc0 = ((t0.match(/Profil mis à jour le [^\n]+\n([\s\S]*?)\nDisponibilit/) || [])[1] || '').split('\n').map(s => s.trim()).filter(Boolean);
      const titre0 = bloc0.length > 1 ? bloc0[1] : (bloc0[0] || nom0);
      const pres0 = presDe(t0);
      const tri = window.__trier(t0, titre0, pres0, F);
      if (tri) {
        // Titre et debut du texte gardes au journal : « assembler.js filtres » les relit pour controler le filtre.
        window.__log.push({ pag: courant, nom: nom0, deja: true, filtre: tri.motif, regle: tri.regle, titre: titre0, presentation: pres0.slice(0, 160), recherche: window.__recherche || null });
        if (tri.motif === 'exclu') filtresExclus++; else if (tri.motif === 'hors-metier') filtresHorsMetier++; else filtresHorsCible++;
        const a = await avancer(courant);
        if (a) { arret = a; break; }
        continue;
      }
    }

    const boutonCV = () => { const x = P(); return !!(x && [...x.querySelectorAll('a,button')].find(e => /Télécharger/i.test(norm(e.textContent)))); };
    let aCV = boutonCV();
    // Second regard avant d'ecarter : un bouton rendu en retard ferait perdre un profil avec CV.
    if (!aCV) { await pause(800); aCV = boutonCV(); }
    // v11.3 (Julien, 26/11/2026) : un profil sans CV est ecarte d'office, pour tous les lots.
    // Sans CV, pas d'email. Il ne compte pas dans les nouveaux, n'est pas ecrit, et ne laisse
    // aucune empreinte : s'il depose un CV plus tard, un lot suivant le prendra.
    if (!aCV) {
      // v11.22 : empreinte de sa presentation notee (passe.sh la garde 30 jours) : il est alors saute
      // depuis la liste, sans etre rouvert a chaque passe.
      window.__log.push({ pag: courant, nom: nom0, deja: true, sansCV: true, ...(clePres.length >= 40 ? { emp: await window.__empreinte(clePres) } : {}), recherche: window.__recherche || null });
      sansCV++;
      const a = await avancer(courant);
      if (a) { arret = a; break; }
      continue;
    }

    const q = P();
    const t = q ? (q.innerText || '') : '';
    const bloc = (t.match(/Profil mis à jour le [^\n]+\n([\s\S]*?)\nDisponibilit/) || [])[1] || '';
    const L = bloc.split('\n').map(s => s.trim()).filter(Boolean);

    // Date de mise a jour du profil, convertie en ISO pour la base. C est le seul
    // indicateur de fraicheur d un lead : un profil de trois mois n a pas la
    // meme valeur qu un profil d hier.
    const dm = t.match(/Profil mis à jour le\s+(\d{2})\/(\d{2})\/(\d{4})/);
    const maj = dm ? dm[3] + '-' + dm[2] + '-' + dm[1] : '';

    // Le champ dédié affiche souvent « Information indisponible », alors que le
    // candidat a écrit son numéro dans son texte de présentation. On prend le
    // champ en priorité, le texte en repli, et on note d'où vient la valeur.
    const zoneTel = (t.match(/Numéro de téléphone\n([^\n]+)/) || [])[1] || '';
    const telChamp = (zoneTel.match(/(?:\+33|\+590|\+594|\+596|\+262|0)[ .]?[1-9](?:[ .]?\d{2}){4}/) || [])[0] || '';
    // Le repli ne lit que le haut du panneau : sous « Experiences », un numero est celui d'un employeur.
    const hautPanneau = t.split(/\n\s*Exp[ée]riences?\b/i)[0];
    const telTexte = (hautPanneau.match(/(?:\+33|\+590|\+594|\+596|\+262|0)[ .]?[1-9](?:[ .]?\d{2}){4}/) || [])[0] || '';
    // Aucune localisation lue (v9.6, Julien 04/10/2026) : ni commune, ni adresse, ni code postal.

    const btnDL = q ? [...q.querySelectorAll('a,button')].find(e => /Télécharger/i.test(norm(e.textContent))) : null;
    let dl = false;
    let dlRang = null;
    if (btnDL) { btnDL.click(); dl = true; dlRang = window.__dl++; await pause(1500); }

    const rec = {
      pag: courant,
      nom: L[0] || '',
      titre: L[1] || '',
      maj,
      recherche: window.__recherche || null,
      tel: telChamp || telTexte,
      telSource: telChamp ? 'champ' : (telTexte ? 'texte' : ''),
      aCV: !!btnDL,
      telecharge: dl,
      dlRang,
      // Texte de presentation ecrit par le candidat, entre la ligne
      // « Disponibilite » et « Points forts ». C'est la source OBLIGATOIRE de la
      // Note de la fiche (depuis le 29/09/2026). Coupe avant « Adresse » : un
      // candidat y avait colle son adresse postale.
      presentation: presDe(t)
    };
    window.__log.push(rec);
    lot.push(rec);

    const a = await avancer(courant);
    if (a) { arret = a; break; }
  }

  // Compact : le pont coupe vers 1 000 caracteres. Le detail se lit par `__exporter()`.
  return JSON.stringify({
    nouveaux: lot.length, sautes, sautesEcartes, sautesPres, sansCV, filtresExclus, filtresHorsMetier, filtresHorsCible, total: window.__log.length,
    nouveauxTotal: window.__log.filter(r => !r.deja).length,
    telecharges: window.__log.filter(r => r.telecharge).length,
    arret, secondes: Math.round((Date.now() - debut) / 1000),
    ...(reset ? { reset } : {}),
    noms: lot.map(r => r.pag + ' ' + r.nom.slice(0, 28)).join(' ; ').slice(0, 600)
  });
};

// Fait telecharger le journal complet en `ft-journal.json` (Downloads). Remplace
// la relecture par get_page_text, tronquee et couteuse : `assembler.js` lit ce
// fichier tel quel. Donnees de candidats : `nettoyer-cv.sh` l'envoie a la corbeille.
window.__exporter = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(window.__log)], { type: 'application/json' }));
  a.download = 'ft-journal.json';
  document.body.appendChild(a); a.click(); a.remove();
  return 'journal exporte : ' + window.__log.length + ' ligne(s), dont ' +
    window.__log.filter(r => r.telecharge).length + ' CV telecharge(s)';
};

// Premier lot des l'injection, pour ne pas perdre un aller-retour.
await window.__run(8)
