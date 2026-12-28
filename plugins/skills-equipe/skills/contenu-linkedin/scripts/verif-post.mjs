#!/usr/bin/env node
// Mise en gras Unicode et controle d'un brouillon de post LinkedIn.
//   node verif-post.mjs gras "Trois mois pour rien"
//   node verif-post.mjs verif C:/chemin/vers/post.txt
// Chemins : toujours la forme C:/Users/... (node ne resout pas /c/Users/...).

import { readFileSync } from 'node:fs';

const OFF = { maj: 0x1d5d4 - 65, min: 0x1d5ee - 97, chiffre: 0x1d7ec - 48 };
// « € » (18/10/2026) n'est pas un accent : il reste maigre sans casser le mot (« 800 € HT/jour »).
const NON_ASCII = /[^\u0000-\u007F€]/u;
const EMOJI = /\p{Extended_Pictographic}/gu;
const ACCENT = /[\u00C0-\u00FF\u0152\u0153]/u;

const estGras = (p) =>
  (p >= 0x1d5d4 && p <= 0x1d607) || (p >= 0x1d7ec && p <= 0x1d7f5);

function gras(segment) {
  if (NON_ASCII.test(segment)) {
    const fautifs = [...new Set([...segment].filter((c) => NON_ASCII.test(c)))].join(' ');
    throw new Error(
      `segment accentue, gras impossible : ${fautifs}\n` +
        `  Le bloc Unicode gras ne contient pas les accents : ils retomberaient en maigre\n` +
        `  au milieu du mot. Reformuler pour obtenir un segment sans accent.`
    );
  }
  return [...segment]
    .map((c) => {
      const p = c.codePointAt(0);
      if (p >= 65 && p <= 90) return String.fromCodePoint(p + OFF.maj);
      if (p >= 97 && p <= 122) return String.fromCodePoint(p + OFF.min);
      if (p >= 48 && p <= 57) return String.fromCodePoint(p + OFF.chiffre);
      return c;
    })
    .join('');
}

// Brouillon ecrit en **markdown** (le workflow n8n 38 le convertit a la publication) : meme
// mesure que le gras Unicode. Un accent reste en maigre, donc accentsDansDuGras le signale.
const markdownEnGras = (texte) =>
  texte.replace(/\*\*([^*\n]+)\*\*/g, (_, s) =>
    s.replace(/[A-Za-z0-9€]+/g, (m) => gras(m))
  );

const sansGras = (texte) =>
  [...texte]
    .map((c) => {
      const p = c.codePointAt(0);
      if (p >= 0x1d5d4 && p <= 0x1d5ed) return String.fromCodePoint(p - OFF.maj);
      if (p >= 0x1d5ee && p <= 0x1d607) return String.fromCodePoint(p - OFF.min);
      if (p >= 0x1d7ec && p <= 0x1d7f5) return String.fromCodePoint(p - OFF.chiffre);
      return c;
    })
    .join('');

// Un accent reste en maigre au milieu d'un mot mis en gras : le defaut que la
// regle « segments sans accent » existe pour eviter. Se detecte a l'arrivee,
// y compris sur un texte colle depuis ailleurs.
function accentsDansDuGras(texte) {
  const cp = [...texte];
  const trouves = [];
  for (let i = 0; i < cp.length; i++) {
    if (!ACCENT.test(cp[i])) continue;
    const avant = i > 0 ? cp[i - 1].codePointAt(0) : 0;
    const apres = i < cp.length - 1 ? cp[i + 1].codePointAt(0) : 0;
    if (estGras(avant) || estGras(apres)) {
      trouves.push(cp.slice(Math.max(0, i - 4), i + 5).join(''));
    }
  }
  return trouves;
}

// Humanizer F8 : en francais, une typographie parfaite est elle-meme un tell.
// Un humain sur AZERTY ne produit ni guillemets courbes ni points de suspension
// en un seul caractere.
const TYPO_IA = [
  ['apostrophe courbe', /\u2019/],
  ['guillemets francais', /[\u00AB\u00BB]/],
  ['guillemets courbes', /[\u201C\u201D]/],
  ['points de suspension', /\u2026/],
  ['tiret cadratin ou demi', /[\u2014\u2013]/],
  ['double tiret', / -- /],
];

// Sous-ensemble mecanique de la liste noire d'humanizer : des EXPRESSIONS, pas
// des mots isoles, pour ne pas produire de faux positifs. La passe de fond
// reste celle de la skill humanizer.
const EXPRESSIONS_IA = [
  /dans un monde o[uù]/i,
  /[aà] l'[eè]re (du|de la|des)/i,
  /il est important de noter/i,
  /il convient de/i,
  /force est de constater/i,
  /n'h[eé]sitez pas [aà]/i,
  /au c(?:\u0153|oe)ur de/i,
  /v[eé]ritable levier/i,
  /tirer parti de/i,
  /r[eé]pondre aux besoins/i,
  /que vous soyez .{1,30} ou/i,
  /ce n'est pas (?:seulement|juste) .{1,40}, c'est/i,
];

// Cloture d'appat : activement supprimee par le ranker (cf. algorithme-2026.md).
const CLOTURES_INTERDITES = [
  /qu'en pensez-vous\s*\?/i,
  /des avis\s*\?/i,
  /dites-le[- ]moi en commentaire/i,
  /taguez quelqu'un/i,
  /d'accord\s*\?/i,
  /commente(z)? ["«]?oui/i,
  // « Commente MOT-CLE » : portee divisee par deux depuis le 27/07/2026 (algorithme-2026.md).
  /\bcommente[zr]?\s+(?:le mot\s+)?["«“']/i,
  /\b[Cc]ommente[zr]?\s+(?:le mot\s+)?[A-ZÀ-Þ]{3,}/u,
  /\bdi(?:s|tes)[- ](?:le[- ])?moi\b.{0,40}\ben commentaires?/i,
];

function verifier(brut) {
  const texte = markdownEnGras(brut);
  // Le meme texte sans gras : mots, chiffres et formules se cherchent aussi dans le gras.
  const clair = sansGras(texte);
  const lignes = texte.split(/\r?\n/);
  const lignesPleines = lignes.filter((l) => l.trim());
  const hook = (lignesPleines[0] || '').trim();
  const emojis = texte.match(EMOJI) || [];
  const enGras = [...texte].filter((c) => estGras(c.codePointAt(0))).length;
  // 18/10/2026 (Julien) : 4 passages en gras au plus, jamais toute la ligne 1. Un passage =
  // une suite de caracteres gras ; espace, apostrophe, « / », « % », « € », « , » et « - » ne le coupent pas
  // (« 800 € HT/jour » compte pour un).
  // En markdown, un passage = une paire de ** : « **47,20 €** » ne compte pas pour deux.
  const segmentsGras = [
    ...(brut.match(/\*\*[^*\n]+\*\*/g) || []),
    ...(brut.match(/[\u{1D5D4}-\u{1D607}\u{1D7EC}-\u{1D7F5}](?:[\u{1D5D4}-\u{1D607}\u{1D7EC}-\u{1D7F5} '’\/€%,-]*[\u{1D5D4}-\u{1D607}\u{1D7EC}-\u{1D7F5}])?/gu) || []),
  ];
  const lettresHook = [...hook].filter((c) => /[\p{L}\p{N}]/u.test(c));
  const hookToutGras = lettresHook.length > 0 && lettresHook.every((c) => estGras(c.codePointAt(0)));
  // Compte comme le workflow n8n 38 et linkedin-mise-en-forme : une lettre en gras ou un emoji vaut 2.
  const nbCar = texte.length;

  const emojisHorsPuce = lignes
    .filter((l) => l.match(EMOJI) && !/^\s*\p{Extended_Pictographic}/u.test(l))
    .map((l) => l.trim().slice(0, 50));

  const sansEmoji = texte.replace(EMOJI, '');
  const phrases = sansEmoji
    .split(/[.!?\n]+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => p.split(/\s+/).filter(Boolean).length)
    .filter((n) => n > 0);

  const phrasesLongues = phrases.filter((n) => n > 20).length;
  const moyenne = phrases.length
    ? Math.round((phrases.reduce((a, b) => a + b, 0) / phrases.length) * 10) / 10
    : 0;

  const motsLongs = [
    ...new Set((clair.match(/[\p{L}]{15,}/gu) || []).map((m) => m.toLowerCase())),
  ];

  const nbMots = sansEmoji.split(/\s+/).filter(Boolean).length;
  const nbChiffres = (clair.match(/\d+(?:[.,]\d+)?/g) || []).length;
  const chiffresRequis = Math.max(1, Math.floor(nbMots / 100));

  const hashtags = texte.match(/#[\p{L}\d_]+/gu) || [];
  const deuxDernieres = lignesPleines.slice(-2).join('\n');
  const hashtagsEnFin = hashtags.every((h) => deuxDernieres.includes(h));

  const premierePersonne = /\b(je|j'|mon|ma|mes|moi)\b/i.test(clair);

  // Entite nommee : heuristique. Un mot capitalise qui ne commence ni une ligne
  // ni une phrase. Faux negatif possible sur un post sans nom propre.
  const entites = [
    ...new Set(
      (clair.replace(EMOJI, '').match(/(?<=[a-zà-ÿ,]\s)[A-ZÀ-Þ][\p{L}]{2,}/gu) || []).filter(
        (m) => !/^(Je|Il|Elle|On|Nous|Vous|Ils|Mais|Et|Or|Donc)$/.test(m)
      )
    ),
  ];

  // Deux dernieres lignes : une ligne de hashtags ou de source peut suivre la cloture.
  const clotureFautive = CLOTURES_INTERDITES.map((re) => sansGras(deuxDernieres).match(re)).filter(Boolean);

  const paragraphes = texte
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.split(/\r?\n/).filter((l) => l.trim()).length)
    .filter((n) => n > 0);
  const parasLongs = paragraphes.filter((n) => n > 3).length;

  // 21/11/2026 (Julien, linkedin-mise-en-forme regle 5) : le lien va en premier commentaire,
  // jamais dans le post, post d'offre compris.
  const liens = texte.match(/(?:https?:\/\/|www\.)\S+/gi) || [];
  const typo = TYPO_IA.filter(([, re]) => re.test(texte)).map(([nom]) => nom);
  const expressions = EXPRESSIONS_IA.filter((re) => re.test(clair)).map(
    (re) => (clair.match(re) || [''])[0]
  );
  const grasCasse = accentsDansDuGras(texte);


  return [
    ['hook <= 140 caracteres', [...hook].length <= 140, `${[...hook].length} caracteres`],
    // 21/11/2026 (Julien) : longueur et emojis suivent linkedin-mise-en-forme.
    ['longueur <= 3000 caracteres', nbCar <= 3000, `${nbCar} caracteres`],
    ['6 emojis au plus', emojis.length <= 6, `${emojis.length} trouve(s)`],
    [
      'emojis en tete de ligne',
      emojisHorsPuce.length === 0,
      emojisHorsPuce.length ? `hors puce : ${emojisHorsPuce.join(' | ')}` : 'toutes en tete',
    ],
    ['au moins un segment en gras', enGras > 0, `${enGras} caractere(s) gras`],
    ['4 passages en gras au plus', segmentsGras.length <= 4, `${segmentsGras.length} trouve(s)`],
    ['hook pas entierement en gras', !hookToutGras, hookToutGras ? 'toute la ligne 1 est en gras' : 'ok'],
    [
      'aucun accent dans un gras',
      grasCasse.length === 0,
      grasCasse.length ? grasCasse.join(' / ') : 'ok',
    ],
    ['aucune phrase > 20 mots', phrasesLongues === 0, `${phrasesLongues} phrase(s)`],
    ['moyenne <= 14 mots/phrase', moyenne <= 14, `${moyenne} mots`],
    [
      'aucun mot de 15 lettres ou plus',
      motsLongs.length === 0,
      motsLongs.length ? motsLongs.join(', ') : 'ok',
    ],
    ['paragraphes <= 3 lignes', parasLongs === 0, `${parasLongs} bloc(s) trop long(s)`],
    ['typographie non-IA', typo.length === 0, typo.length ? typo.join(', ') : 'ok'],
    [
      'aucune expression de la liste noire',
      expressions.length === 0,
      expressions.length ? expressions.join(' | ') : 'ok',
    ],
    [
      `>= 1 chiffre par 100 mots`,
      nbChiffres >= chiffresRequis,
      `${nbChiffres} chiffre(s) pour ${nbMots} mots, ${chiffresRequis} requis`,
    ],
    [
      'au moins une entite nommee',
      entites.length > 0,
      entites.length ? entites.slice(0, 4).join(', ') : 'aucune trouvee',
    ],
    ['detail a la premiere personne', premierePersonne, premierePersonne ? 'ok' : 'aucun je/mon/ma : demander le fait a Julien, ne pas l\'inventer'],
    [
      '0-2 hashtags, en fin de post',
      hashtags.length <= 2 && hashtagsEnFin,
      hashtags.length ? `${hashtags.length} : ${hashtags.join(' ')}${hashtagsEnFin ? '' : ' (pas en fin)'}` : 'aucun',
    ],
    [
      'cloture non interdite',
      clotureFautive.length === 0,
      clotureFautive.length ? `« ${clotureFautive[0][0]} »` : 'ok',
    ],
    ['aucun lien dans le corps', liens.length === 0, liens.length ? liens.join(' ') : 'ok'],
  ];
}

const [, , commande, argument] = process.argv;

if (commande === 'gras') {
  if (!argument) {
    console.error('usage : node verif-post.mjs gras "texte a mettre en gras"');
    process.exit(2);
  }
  try {
    console.log(gras(argument));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
} else if (commande === 'verif') {
  if (!argument) {
    console.error('usage : node verif-post.mjs verif C:/chemin/post.txt');
    process.exit(2);
  }
  const resultats = verifier(readFileSync(argument, 'utf8'));
  for (const [nom, ok, detail] of resultats) {
    console.log(`${ok ? 'OK  ' : 'ECHEC'} ${nom.padEnd(34)} ${detail}`);
  }
  const echecs = resultats.filter(([, ok]) => !ok).length;
  console.log(`\n${resultats.length - echecs}/${resultats.length} criteres passes`);
  process.exit(echecs ? 1 : 0);
} else {
  console.error('commandes : gras "<texte>" | verif <fichier>');
  process.exit(2);
}
