import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { absentsDuReleve, convertirStatsN8n, ENTETE, lignesDe, postsAvecNotreCommentaire } from '../scripts/lib/releve-n8n.mjs';
import { lireTable } from '../scripts/lib/n8n-api.mjs';
import { lireCsvBuffer } from '../scripts/lib/lundi.mjs';

const ligne = (o) => ({
  releve_le: '2026-11-23T06:30:05.000Z', compte: 'partners', format: 'texte', post_id: 'urn:li:share:1',
  post_url: 'https://www.linkedin.com/feed/update/urn:li:share:1/', publie_le: '2026-11-20T09:15:00.000Z',
  reactions: 12, commentaires: 3, abonnes: 1620, source: 'scrapecreators', ...o,
});

test('aller-retour : le CSV se relit par lireCsvBuffer avec les mêmes chiffres', () => {
  const rows = [
    ligne({}),
    ligne({ compte: 'agency', format: 'carrousel', post_id: 'urn:li:ugcPost:2', post_url: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:2/', publie_le: '2026-11-18T16:40:00.000Z', reactions: 0, commentaires: 0 }),
    ligne({ format: 'image', post_id: 'urn:li:share:3', post_url: 'https://www.linkedin.com/feed/update/urn:li:share:3/', publie_le: '2026-11-21T07:00:00.000Z', reactions: 5, commentaires: 1 }),
  ];
  const { date, csv, n } = convertirStatsN8n(rows);
  assert.equal(date, '2026-11-23');
  assert.equal(n, 3);
  assert.equal(csv.split('\n')[0], ENTETE);
  const posts = lireCsvBuffer(csv, 'test');
  assert.deepEqual(posts.map((p) => [p.compte, p.format, p.publieLe, p.reactions, p.commentaires, p.impressions, p.idBuffer]), [
    ['julien-agency', 'carrousel', '2026-11-18T16:40:00.000Z', 0, 0, null, 'urn:li:ugcPost:2'],
    ['julien-partners', 'texte', '2026-11-20T09:15:00.000Z', 12, 3, null, 'urn:li:share:1'],
    ['julien-partners', 'image', '2026-11-21T07:00:00.000Z', 5, 1, null, 'urn:li:share:3'],
  ]);
});

test('relevé le plus récent par défaut, --date pour un autre, dernière mesure d’un post gardée', () => {
  const rows = [
    ligne({ releve_le: '2026-11-16T06:30:00.000Z', reactions: 4 }),
    ligne({ releve_le: '2026-11-23T06:30:00.000Z', reactions: 9 }),
    ligne({ releve_le: '2026-11-23T08:00:00.000Z', reactions: 11 }),
  ];
  assert.equal(lireCsvBuffer(convertirStatsN8n(rows).csv)[0].reactions, 11);
  const ancien = convertirStatsN8n(rows, { date: '2026-11-16' });
  assert.equal(ancien.date, '2026-11-16');
  assert.equal(lireCsvBuffer(ancien.csv)[0].reactions, 4);
  assert.throws(() => convertirStatsN8n(rows, { date: '2026-11-09' }), /Aucun relevé/);
});

test('entrées refusées : compte inconnu, table vide, virgule dans un champ', () => {
  assert.throws(() => convertirStatsN8n([ligne({ compte: 'autre' })]), /Compte « autre » inconnu/);
  assert.throws(() => convertirStatsN8n([]), /rien à convertir/);
  assert.throws(() => convertirStatsN8n([ligne({ post_url: 'https://x/a,b' })]), /virgule/);
  assert.deepEqual(lignesDe([{ rows: [1] }, { rows: [2] }]), [1, 2]);
  assert.throws(() => lignesDe({}), /illisible/);
});

test('commande : écrit le relevé, puis refuse de l’écraser', () => {
  const dossier = mkdtempSync(join(tmpdir(), 'releve-n8n-'));
  const entree = join(dossier, 'stats.json');
  writeFileSync(entree, JSON.stringify({ rows: [ligne({})], count: 1 }));
  const script = fileURLToPath(new URL('../scripts/releve-depuis-n8n.mjs', import.meta.url));
  execFileSync(process.execPath, [script, '--entree', entree, '--sortie', dossier]);
  const csv = readFileSync(join(dossier, 'releve-buffer-2026-11-23.csv'), 'utf8');
  assert.equal(lireCsvBuffer(csv).length, 1);
  const r = spawnSync(process.execPath, [script, '--entree', entree, '--sortie', dossier], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /existe déjà/);
});

test('dossier des livrables : LIVRABLES_DIR, puis le premier emplacement existant, sinon le premier', async () => {
  const { dossierLivrables } = await import('../../../lib/livrables.mjs');
  const home = join('H');
  assert.equal(dossierLivrables({ env: { LIVRABLES_DIR: 'X' }, home, existe: () => false }), 'X');
  assert.equal(dossierLivrables({ env: {}, home, existe: (d) => !d.includes('OneDrive') }), join('H', 'Documents', 'GitHub', 'livrables-Claude-Agency'));
  assert.equal(dossierLivrables({ env: {}, home, existe: () => false }), join('H', 'OneDrive', 'Documents', 'GitHub', 'livrables-Claude-Agency'));
});

const publication = (o) => ({ compte: 'agency', format: 'texte', statut: 'publie', post_id: 'urn:li:share:1', premier_commentaire: 'Le lien', publie_le: '2026-11-20T09:15:00.000Z', ...o });

test('notre premier commentaire est retiré, jamais celui d’un post sans commentaire posé', () => {
  const notre = postsAvecNotreCommentaire([
    publication({}),
    publication({ post_id: 'urn:li:share:2', statut: 'publie_alerte' }),
    publication({ post_id: 'urn:li:share:3', premier_commentaire: '' }),
    publication({ post_id: 'urn:li:share:4' }),
  ]);
  const rows = [1, 2, 3].map((n) => ligne({ post_id: `urn:li:share:${n}`, commentaires: 1 })).concat(ligne({ post_id: 'urn:li:share:4', commentaires: 0 }));
  const { csv, corriges } = convertirStatsN8n(rows, { notreCommentaire: notre });
  assert.equal(corriges, 1);
  assert.deepEqual(Object.fromEntries(lireCsvBuffer(csv).map((p) => [p.idBuffer.at(-1), p.commentaires])), { 1: 0, 2: 1, 3: 1, 4: 0 });
});

test('posts publiés absents du relevé : à reprendre, ou sortis de la fenêtre de 28 jours', () => {
  const { aReprendre, tropAnciens } = absentsDuReleve([
    publication({}),
    publication({ post_id: 'b' }),
    publication({ post_id: 'c', publie_le: '2026-10-01T09:00:00.000Z' }),
    publication({ post_id: 'd', publie_le: '2026-11-23T12:00:00.000Z' }), // parti après le relevé
    publication({ post_id: 'e', statut: 'a_publier' }),
    publication({ post_id: 'f', compte: 'mdc' }),
  ], [ligne({})]);
  assert.deepEqual([aReprendre.map((p) => p.post_id), tropAnciens.map((p) => p.post_id)], [['b'], ['c']]);
});

test('lecture directe : toutes les pages, erreur HTTP dite', async () => {
  const vues = [];
  const recuperer = async (url) => {
    vues.push(url);
    return { ok: true, json: async () => (vues.length === 1 ? { data: [1], nextCursor: 'x=' } : { data: [2] }) };
  };
  assert.deepEqual(await lireTable('stats', { cle: 'k', recuperer }), [1, 2]);
  assert.match(vues[1], /cursor=x%3D$/);
  await assert.rejects(lireTable('stats', { cle: 'k', recuperer: async () => ({ ok: false, status: 401 }) }), /HTTP 401/);
});

test('commande --tous : un fichier par relevé manquant, relançable', () => {
  const dossier = mkdtempSync(join(tmpdir(), 'releve-tous-'));
  const entree = join(dossier, 'stats.json');
  writeFileSync(entree, JSON.stringify({ rows: [ligne({}), ligne({ releve_le: '2026-11-16T06:30:00.000Z' })] }));
  const script = fileURLToPath(new URL('../scripts/releve-depuis-n8n.mjs', import.meta.url));
  const lancer = () => spawnSync(process.execPath, [script, '--entree', entree, '--tous', '--sortie', dossier], { encoding: 'utf8' });
  assert.equal(lancer().status, 0);
  assert.deepEqual(readdirSync(dossier).sort(), ['releve-buffer-2026-11-16.csv', 'releve-buffer-2026-11-23.csv', 'stats.json']);
  const encore = lancer();
  assert.equal(encore.status, 0);
  assert.equal(encore.stdout.match(/Déjà là/g).length, 2);
  assert.match(encore.stderr, /Dernier relevé de la table : 2026-11-23/);
});

test('--help n’écrit rien, le calendrier existant n’est pas écrasé', () => {
  const livrables = mkdtempSync(join(tmpdir(), 'livrables-'));
  const dossier = join(livrables, 'linkedin', 'test-formats-2026-10');
  mkdirSync(dossier, { recursive: true });
  writeFileSync(join(dossier, 'calendrier.json'), '{}');
  const lancer = (nom, ...args) => spawnSync(process.execPath, [fileURLToPath(new URL(`../scripts/${nom}.mjs`, import.meta.url)), ...args], { encoding: 'utf8', env: { ...process.env, LIVRABLES_DIR: livrables } });
  for (const nom of ['analyse-lundi', 'file-depuis-n8n', 'generer-calendrier', 'objectif-julien', 'releve-depuis-n8n', 'verifier-creneaux']) {
    const r = lancer(nom, '--help');
    assert.equal(r.status, 0, nom);
    assert.match(r.stdout, /^Usage : /, nom);
  }
  const config = join(livrables, 'plan-config.json');
  writeFileSync(config, '{}');
  const r = lancer('generer-calendrier', '--config', config);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /existe déjà/);
  assert.equal(readFileSync(join(dossier, 'calendrier.json'), 'utf8'), '{}');
  assert.deepEqual(readdirSync(dossier), ['calendrier.json']);
});
