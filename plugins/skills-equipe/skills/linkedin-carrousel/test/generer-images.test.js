'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');
const {
  genererImagesParDiapo,
  genererImageCouverture,
  lireDimensionsPng,
} = require('../generer-images');
const { genererPdf } = require('../generer-pdf');

const diapos = require('../fixtures/diapos-exemple.json');
const diaposTestJulienPartners = require('../fixtures/diapos-test-julien-partners-ia-pme.json');

function dossierTemporaire() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'linkedin-carrousel-test-'));
}

test('genererImagesParDiapo produit une image 1080x1350 par diapo, dans l\'ordre', async () => {
  const dossierSortie = dossierTemporaire();
  try {
    const resultat = await genererImagesParDiapo({ compte: 'julien-partners', diapos, dossierSortie });

    assert.equal(resultat.nombreImages, diapos.length);
    assert.deepEqual(
      resultat.chemins.map((c) => path.basename(c)),
      ['diapo-01.png', 'diapo-02.png', 'diapo-03.png', 'diapo-04.png']
    );
    // Planche : 4 pages de 375 px par ligne, ecarts de 12 px.
    assert.equal(lireDimensionsPng(resultat.planche).largeur, 1560);

    for (const chemin of resultat.chemins) {
      const { largeur, hauteur, tailleOctets } = lireDimensionsPng(chemin);
      assert.equal(largeur, 1080, `largeur incorrecte pour ${chemin}`);
      assert.equal(hauteur, 1350, `hauteur incorrecte pour ${chemin}`);
      // Repere de qualite minimal : une diapo texte+fond rendue en PNG a ce
      // format ne descend pas sous quelques Ko -- un fichier plus petit
      // signalerait un rendu vide/casse (police non chargee, page blanche).
      assert.ok(tailleOctets > 5000, `fichier suspicieusement petit (${tailleOctets} octets) pour ${chemin}`);
    }
  } finally {
    fs.rmSync(dossierSortie, { recursive: true, force: true });
  }
});

test('genererImageCouverture utilise la diapo "hook" quand elle existe', async () => {
  const dossierSortie = dossierTemporaire();
  const cheminCouverture = path.join(dossierSortie, 'couverture.png');
  try {
    const resultat = await genererImageCouverture({ compte: 'julien-partners', diapos, sortie: cheminCouverture });
    assert.equal(resultat.indexDiapoUtilisee, 0);

    const { largeur, hauteur } = lireDimensionsPng(cheminCouverture);
    assert.equal(largeur, 1080);
    assert.equal(hauteur, 1350);
  } finally {
    fs.rmSync(dossierSortie, { recursive: true, force: true });
  }
});

test('genererImageCouverture retombe sur la premiere diapo si aucune n\'a le role "hook"', async () => {
  const diaposSansHook = diapos.map((d) => ({ ...d, role: 'contenu' }));
  const dossierSortie = dossierTemporaire();
  const cheminCouverture = path.join(dossierSortie, 'couverture.png');
  try {
    const resultat = await genererImageCouverture({ compte: 'julien-partners', diapos: diaposSansHook, sortie: cheminCouverture });
    assert.equal(resultat.indexDiapoUtilisee, 0);
  } finally {
    fs.rmSync(dossierSortie, { recursive: true, force: true });
  }
});

test('le rendu local fonctionne aussi pour julien-agency', async () => {
  const dossierSortie = dossierTemporaire();
  const cheminCouverture = path.join(dossierSortie, 'couverture.png');
  try {
    const resultat = await genererImageCouverture({ compte: 'julien-agency', diapos, sortie: cheminCouverture });
    const { largeur, hauteur, tailleOctets } = lireDimensionsPng(resultat.cheminSortie);
    assert.equal(largeur, 1080);
    assert.equal(hauteur, 1350);
    assert.ok(tailleOctets > 5000, `fichier suspicieusement petit (${tailleOctets} octets)`);
  } finally {
    fs.rmSync(dossierSortie, { recursive: true, force: true });
  }
});

/**
 * Audit du 15/09/2026 : aucun carrousel a contenu reel n'avait jamais ete
 * genere pour julien-partners via le pipeline complet (`genererPdf`, pas
 * seulement le rendu image isole) -- seul julien-agency avait des sorties
 * reelles dans sortants/. Ce test genere reellement le PDF (Playwright,
 * meme chemin de code qu'une generation en conditions reelles) a partir du
 * fixture dedie, dans un dossier temporaire (jamais dans sortants/, jamais
 * publie).
 */
test('genererPdf produit un PDF reel et non vide pour le carrousel de test julien-partners', async () => {
  const dossierSortie = dossierTemporaire();
  const cheminSortie = path.join(dossierSortie, 'test-julien-partners.pdf');
  try {
    const resultat = await genererPdf({ compte: 'julien-partners', diapos: diaposTestJulienPartners, sortie: cheminSortie });
    assert.equal(resultat.nombreDiapos, 10);
    assert.ok(fs.existsSync(cheminSortie));
    const tailleOctets = fs.statSync(cheminSortie).size;
    // Un PDF de 10 pages avec polices embarquees ne descend pas sous
    // quelques dizaines de Ko -- un fichier plus petit signalerait un rendu
    // casse (pages vides, polices non chargees).
    assert.ok(tailleOctets > 20000, `PDF suspicieusement petit (${tailleOctets} octets)`);
    // PDF balise : seule voie de lecture par un lecteur d'ecran une fois le document telecharge.
    assert.ok(fs.readFileSync(cheminSortie, 'latin1').includes('/StructTreeRoot'), 'PDF non balise');
  } finally {
    fs.rmSync(dossierSortie, { recursive: true, force: true });
  }
});

/**
 * Depuis le 18/09/2026 : la couverture (mode "image seule", pas de document
 * feuilletable) n'est PLUS identique a diapo-01 du rendu par-diapo (mode
 * "carrousel", ou chaque image fait partie d'une serie a televerser toutes
 * ensemble). Incident reel qui a motive ce changement : premiere publication
 * image-seule pour julien-partners, fleche "Balayez" et numero "01" visibles
 * sans rien a balayer derriere -- repere de carrousel trompeur sur un post a
 * une seule image. Voir generer-pdf.js (injecterDiapo, parametre {{CONTEXTE}})
 * et templates/*.html (regle CSS `[data-contexte="image-seule"]`).
 */
test('couverture masque la fleche "Balayez" et le numero de page (contexte image-seule)', async () => {
  const dossierSortie = dossierTemporaire();
  try {
    const couverture = await genererImageCouverture({ compte: 'julien-partners', diapos, sortie: path.join(dossierSortie, 'couverture.png') });
    assert.ok(fs.existsSync(couverture.cheminSortie));
    // Rendu HTML direct (sans capture d'ecran) pour verifier la regle CSS
    // appliquee, plutot que d'inspecter des pixels.
    const { chargerGabarit, injecterDiapo } = require('../generer-pdf');
    const { entete, blocDiapo, pied } = chargerGabarit('julien-partners');
    const html = `${entete}${injecterDiapo(blocDiapo, diapos[0], 0, { contexte: 'image-seule' })}${pied}`;
    // Cible l'attribut sur la balise .slide elle-meme (pas la regle CSS du
    // <style>, qui contient aussi litteralement la chaine "image-seule").
    assert.match(html, /<div class="slide [^>]*data-contexte="image-seule"/);
  } finally {
    fs.rmSync(dossierSortie, { recursive: true, force: true });
  }
});

test('par-diapo et le PDF gardent le contexte "carrousel" par defaut (fleche + numero inchanges)', async () => {
  const { chargerGabarit, injecterDiapo } = require('../generer-pdf');
  const { entete, blocDiapo, pied } = chargerGabarit('julien-partners');
  const htmlParDiapo = `${entete}${injecterDiapo(blocDiapo, diapos[0], 0)}${pied}`;
  assert.match(htmlParDiapo, /<div class="slide [^>]*data-contexte="carrousel"/);
  assert.doesNotMatch(htmlParDiapo, /<div class="slide [^>]*data-contexte="image-seule"/);
});

/**
 * La couverture est une image unique, jamais suivie d'une page 2 : le logo doit y etre (incident du
 * 18/09/2026), et la fleche "Balayez" comme le numero de page doivent en etre absents. Rendu reel de
 * genererImageCouverture, puis inspection du meme HTML dans le navigateur.
 */
test('genererImageCouverture : vraie image du logo, titre en grand et trois lignes, ni fleche ni numero', async () => {
  const dossierSortie = dossierTemporaire();
  const cheminCouverture = path.join(dossierSortie, 'couverture-logo.png');
  try {
    const diapoHook = diapos.find((d) => d.role === 'hook');
    assert.ok(diapoHook, 'le fixture doit contenir une diapo hook pour que ce test soit probant');

    const resultat = await genererImageCouverture({ compte: 'julien-partners', diapos, sortie: cheminCouverture });
    const { largeur, hauteur, tailleOctets } = lireDimensionsPng(resultat.cheminSortie);
    assert.equal(largeur, 1080);
    assert.equal(hauteur, 1350);
    assert.ok(tailleOctets > 5000, `couverture suspicieusement petite (${tailleOctets} octets)`);

    const { chargerGabarit, injecterDiapo } = require('../generer-pdf');
    const { entete, blocDiapo, pied } = chargerGabarit('julien-partners');
    const navigateur = await chromium.launch();
    try {
      // Diapo hook, et premiere diapo "contenu" quand la liste n'a pas de hook.
      for (const role of ['hook', 'contenu']) {
        const html = `${entete}${injecterDiapo(blocDiapo, { ...diapoHook, role }, 0, { contexte: 'image-seule' })}${pied}`;
        const page = await navigateur.newPage({ viewport: { width: 1080, height: 1350 } });
        try {
          await page.setContent(html, { waitUntil: 'load' });
          await page.evaluate(() => document.fonts.ready);
          const logo = page.locator('.logo-img');
          assert.ok(await logo.isVisible(), `logo absent de la couverture (${role})`);
          assert.ok(await logo.evaluate((el) => el.tagName === 'IMG' && el.naturalWidth > 0 && el.naturalHeight > 0), `logo casse (${role})`);
          assert.ok(await page.locator('.motif').isVisible(), `les trois lignes manquent (${role})`);
          assert.equal(await page.$eval('.title', (el) => getComputedStyle(el).fontSize), '88px', role);
          assert.equal(await page.locator('.swipe-hint').isVisible(), false, `fleche visible (${role})`);
          assert.equal(await page.locator('.pagenum').isVisible(), false, `numero visible (${role})`);
        } finally {
          await page.close();
        }
      }
    } finally {
      await navigateur.close();
    }
  } finally {
    fs.rmSync(dossierSortie, { recursive: true, force: true });
  }
});

/**
 * Trou de couverture trouve le 22/09/2026 en diagnostiquant un retour de
 * Julien ("aucun logo sur les 10 pages du carrousel julien-partners du
 * 17/09") : le bug ne s'est pas reproduit (logo bien present, source et
 * gabarit inchanges depuis), mais aucun test existant ne verifiait la
 * visibilite reelle du logo pour le mode `genererImagesParDiapo` -- seul
 * `genererImageCouverture` (mode image-seule) etait couvert. Une regression
 * future sur ce point (regle CSS `.logo` cassee, template qui oublie le
 * bloc `.logo`, injecterDiapo qui perd le role) serait donc passee inapercue
 * jusqu'a ce qu'un client la remarque -- exactement le scenario diagnostique.
 *
 * Rendu Playwright reel (comme le fait `genererImagesParDiapo`), verifie
 * avec `isVisible()` plutot qu'une simple presence dans le HTML source :
 * une regle CSS qui masquerait le logo par erreur laisserait l'element dans
 * le DOM mais invisible a l'ecran -- un test sur le HTML brut ne l'aurait
 * pas detecte.
 *
 * Depuis le 28/12/2026, une seule marque et un seul gabarit : les trois comptes montrent le logo
 * d'AI Skills Agency sur toutes les pages, page 1 comprise (Julien, 24/09/2026).
 */
test('le logo et le nom AI Skills Agency sont visibles sur toute diapo, page 1 comprise, pour les trois comptes', async () => {
  const { chargerGabarit, injecterDiapo } = require('../generer-pdf');
  const diapoHook = { role: 'hook', titre: 'Titre de test pour la diapo hook', accent: 'test' };
  const diapoContenu = { role: 'contenu', titre: 'Titre de test pour une diapo contenu', texte: 'Texte de test.' };

  const selecteur = '.logo-img';

  const navigateur = await chromium.launch();
  try {
    for (const compte of ['julien-agency', 'julien-partners', 'page-claude']) {
      const { entete, blocDiapo, pied } = chargerGabarit(compte);

      for (const [role, diapo] of [['hook', diapoHook], ['contenu', diapoContenu]]) {
        const html = `${entete}${injecterDiapo(blocDiapo, diapo, 0)}${pied}`;
        const page = await navigateur.newPage({ viewport: { width: 1080, height: 1350 } });
        try {
          await page.setContent(html, { waitUntil: 'load' });
          await page.evaluate(() => document.fonts.ready);
          const logo = page.locator(selecteur);
          assert.ok(await logo.isVisible(), `logo absent sur une diapo "${role}" (${compte})`);
          assert.equal(await page.locator('.brandname').textContent(), 'AI Skills Agency', compte);

          const etat = await logo.evaluate((el) => ({
            balise: el.tagName.toLowerCase(),
            largeur: el.naturalWidth,
            hauteur: el.naturalHeight,
            dataUri: el.getAttribute('src').startsWith('data:image/'),
          }));
          assert.equal(etat.balise, 'img', compte);
          assert.ok(etat.dataUri, `le logo doit etre embarque en base64, pas un chemin relatif (${compte})`);
          assert.ok(etat.largeur > 0 && etat.hauteur > 0, `logo casse (${compte})`);
        } finally {
          await page.close();
        }
      }
    }
  } finally {
    await navigateur.close();
  }
});
