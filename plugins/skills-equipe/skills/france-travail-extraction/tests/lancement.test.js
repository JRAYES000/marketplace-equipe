// node --test tests/lancement.test.js
// Deux pannes du 23/12/2026 : la consigne du lot coupee au premier guillemet (PowerShell 5.1), et des CV lus
// vides avec MSYS_NO_PATHCONV. Aucun vrai lancement : les appels a « claude » sont remplaces, et le PATH des
// essais ne contient pas la CLI.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');

const SCRIPTS = path.join(__dirname, '..', 'scripts');
const windows = process.platform === 'win32';
const dossier = t => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ft-lancement-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };

for (const shell of ['powershell.exe', 'pwsh.exe']) {
  const la = windows && spawnSync('where.exe', [shell]).status === 0;
  test('lancer-lot : la consigne arrive entiere (' + shell + ')', { skip: !la }, t => {
    const d = dossier(t), recu = path.join(d, 'recu.json'), faux = path.join(d, 'faux.js'), copie = path.join(d, 'lancer-lot.ps1');
    fs.writeFileSync(faux, "const a = process.argv.slice(2);\nif (a[0] === 'auth') console.log('{\"authMethod\":\"claude.ai\"}');\nelse if (a[0] !== 'plugin') require('fs').writeFileSync(" + JSON.stringify(recu) + ', JSON.stringify(a));\n');
    const source = fs.readFileSync(path.join(SCRIPTS, 'lancer-lot.ps1'), 'utf8');
    const essai = source.replace(/\bclaude (?=auth |plugin |-)/g, 'node "' + faux + '" ');
    assert.ok(!/\bclaude (auth|plugin|-)/.test(essai), 'un appel a la vraie CLI reste dans la copie');
    fs.writeFileSync(copie, essai);
    const exe = spawnSync('where.exe', [shell], { encoding: 'utf8' }).stdout.split(/\r?\n/)[0];
    const env = { ...process.env };
    for (const k of Object.keys(env)) if (k.toUpperCase() === 'PATH') delete env[k];
    env.PATH = [path.dirname(process.execPath), path.join(process.env.SystemRoot, 'System32')].join(';');
    const lancer = suite => spawnSync(exe, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', copie, '-Requete', 'praticienne bien-être,massage bien-être', '-Filtre', 'ecole,ecole', '-Taille', '40', '-Dossier', d, ...suite], { env, encoding: 'utf8', timeout: 40000 });
    const voulu = lancer(['-Voir']);
    assert.strictEqual(voulu.status, 0, voulu.stderr);
    const r = lancer(['-SansFil', '-Journal', path.join(d, 'j.log')]);
    assert.ok(fs.existsSync(recu), 'rien recu : ' + r.stdout + r.stderr);
    const args = JSON.parse(fs.readFileSync(recu, 'utf8')), net = s => s.replace(/\r\n/g, '\n').trim();
    assert.strictEqual(net(args.at(-1)), net(voulu.stdout));
    assert.strictEqual((args.at(-1).match(/extraire "[^"]+" ecole 40/g) || []).length, 2);
    assert.strictEqual(args.length, 6);
  });
}

// PDF d'une page avec une couche texte, sans donnee de candidat.
const pdf = texte => {
  const flux = 'BT /F1 18 Tf 60 700 Td (' + texte + ') Tj ET', o = [
    '<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    '<< /Length ' + flux.length + ' >>\nstream\n' + flux + '\nendstream', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let s = '%PDF-1.4\n'; const pos = [];
  o.forEach((x, i) => { pos.push(s.length); s += (i + 1) + ' 0 obj\n' + x + '\nendobj\n'; });
  return s + 'xref\n0 6\n0000000000 65535 f \n' + pos.map((p, i) => String(p).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + s.length + '\n%%EOF\n';
};
const bash = 'C:/Program Files/Git/bin/bash.exe';
test('emails-depuis-cv : un CV se lit meme avec MSYS_NO_PATHCONV', { skip: !(windows && fs.existsSync(bash)) }, t => {
  const d = dossier(t), sortie = path.join(d, 'cv.tsv');
  fs.writeFileSync(path.join(d, 'Document.pdf'), pdf('Camille Essai camille.essai@example.com 06 12 34 56 78'), 'latin1');
  const r = spawnSync(bash, [path.join(SCRIPTS, 'emails-depuis-cv.sh').replace(/\\/g, '/'), '60', sortie.replace(/\\/g, '/')], { env: { ...process.env, FT_SOURCE: d.replace(/\\/g, '/'), MSYS_NO_PATHCONV: '1' }, encoding: 'utf8', timeout: 50000 });
  if (/absent/.test(r.stderr)) return t.skip('poppler ou tesseract absent');
  assert.match(fs.readFileSync(sortie, 'utf8'), /camille\.essai@example\.com/, r.stderr);
});
test('nettoyer-cv : le dossier du lot et ses fichiers de travail sont effaces, l etat reste', { skip: !(windows && fs.existsSync(bash)) }, t => {
  const d = dossier(t), tour = path.join(d, 'telechargements', '_cv-lot100', 'tour-1', 'Downloads');
  fs.mkdirSync(tour, { recursive: true });
  fs.writeFileSync(path.join(d, 'telechargements', '_cv-lot100', '.debut-lot'), '');
  for (const f of [path.join(tour, 'Document (1).pdf'), path.join(d, 'telechargements', 'ft-journal.json'), path.join(d, 'cv.tsv'), path.join(d, 'ecartes.json')]) fs.writeFileSync(f, 'x');
  const u = f => f.replace(/\\/g, '/');
  const r = spawnSync(bash, [u(path.join(SCRIPTS, 'nettoyer-cv.sh')), u(path.join(d, 'cv.tsv'))], { cwd: d, env: { ...process.env, FT_DOSSIER: u(d) }, encoding: 'utf8', timeout: 50000 });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /2 element\(s\) efface\(s\) definitivement, 0 echec/);
  assert.deepEqual(fs.readdirSync(d), ['ecartes.json']);
});
test('passe.sh : un lot abandonne ou interrompu ne laisse aucun CV, un lot recent est epargne', { skip: !(windows && fs.existsSync(bash)) }, t => {
  const u = f => f.replace(/\\/g, '/');
  const lot = () => {
    const d = dossier(t), cv = path.join(d, 'telechargements', '_cv-lot100', 'tour-1', 'Downloads', 'Document (1).pdf');
    for (const f of [cv, path.join(d, 'telechargements', '_cv-lot100', '.debut-lot'), path.join(d, 'passe', 'depart.sh'), path.join(d, 'passe', 'cv-1.tsv'), path.join(d, '.playwright-mcp', 'Document.pdf'), path.join(d, 'ecartes.json')]) {
      fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '');
    }
    return { d, cv };
  };
  // gh sans jeton : « extraire » s'arrete au coffre, avant tout navigateur.
  const passe = (d, ...a) => spawnSync(bash, [u(path.join(SCRIPTS, 'passe.sh')), ...a], { cwd: d, env: { ...process.env, FT_DOSSIER: u(d), GH_TOKEN: 'faux', NOTION_TOKEN_FT: '' }, encoding: 'utf8', timeout: 50000 });
  const reste = d => fs.readdirSync(d, { recursive: true }).filter(f => /\.pdf$|\.tsv$/.test(f));
  const a = lot(), ra = passe(a.d, 'abandonner');
  assert.equal(ra.status, 0, ra.stdout + ra.stderr);
  assert.deepEqual(reste(a.d), []);
  assert.ok(fs.existsSync(path.join(a.d, 'ecartes.json')));
  const b = lot(), rb = passe(b.d, 'extraire', 'essai', 'aucun', '1');
  assert.match(rb.stdout, /un lot recent/); assert.ok(fs.existsSync(b.cv));
  const vieux = new Date(Date.now() - 3600e3); fs.utimesSync(b.cv, vieux, vieux);
  const rc = passe(b.d, 'extraire', 'essai', 'aucun', '1');
  assert.match(rc.stdout, /lot interrompu : 1, effaces/); assert.match(rc.stdout, /ARRET : jeton Notion/);
  assert.deepEqual(reste(b.d), []);
});

test('passe.sh cloturer : une passe sous un profil n entre pas dans la routine de l Ecole', { skip: !(windows && fs.existsSync(bash)) }, t => {
  const u = f => f.replace(/\\/g, '/'), faux = path.join(dossier(t), 'faux-notion.js');
  // Notion remplace par une base vide : aucun appel reseau.
  fs.writeFileSync(faux, 'globalThis.fetch = async () => new Response(JSON.stringify({ results: [], has_more: false }), { status: 200 });\n');
  const cloturer = projet => {
    const d = dossier(t), ecrire = (f, s) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), s); };
    ecrire('telechargements/ft-journal.json', '[]'); ecrire('telechargements/_cv-lot100/.debut-lot', '');
    ecrire('passe/cv.tsv', ''); ecrire('passe/choix.json', '{}');
    ecrire('passe/passe.json', JSON.stringify({ date: '2026-12-28', requete: 'essai', cv: 40, parcourus: 60, sans_cv: 3, filtres: 0, secondes_extraction: 9 }));
    const env = { ...process.env, FT_DOSSIER: u(d), NOTION_TOKEN_FT: 'faux', FT_PROJET: projet, NODE_OPTIONS: '--require "' + u(faux) + '"' };
    const r = spawnSync(bash, [u(path.join(SCRIPTS, 'passe.sh')), 'cloturer'], { cwd: d, env, encoding: 'utf8', timeout: 50000 });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    return { sortie: r.stdout, notee: fs.existsSync(path.join(d, 'routine-passes.json')), reste: fs.existsSync(path.join(d, 'passe')) };
  };
  const mdc = cloturer('mdc'), ecole = cloturer('');
  assert.deepEqual([mdc.notee, mdc.reste, ecole.notee, ecole.reste], [false, false, true, false]);
  assert.doesNotMatch(mdc.sortie, /suivante :/); assert.match(mdc.sortie, /passe faite.*"cv":40/);
  assert.match(ecole.sortie, /passe notee/); assert.match(ecole.sortie, /suivante : \{/);
});

test('passe.sh cloturer : relance apres une relecture fausse, la passe garde son compte de fiches', { skip: !(windows && fs.existsSync(bash)) }, t => {
  const u = f => f.replace(/\\/g, '/'), d = dossier(t), base = path.join(d, 'base.json'), faux = path.join(dossier(t), 'faux-notion.js');
  // Notion remplace par un fichier : la relecture ne voit rien au premier « cloturer », tout au second.
  fs.writeFileSync(faux, `const fs = require('fs'), f = ${JSON.stringify(base)};
const lire = () => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return []; } };
const type = v => { const k = Object.keys(v)[0]; return { type: k, [k]: Array.isArray(v[k]) ? v[k].map(x => ({ plain_text: x.text.content })) : v[k] }; };
globalThis.fetch = async (url, o) => {
  const b = JSON.parse(o.body);
  if (/\\/pages$/.test(url)) { fs.writeFileSync(f, JSON.stringify([...lire(), { id: 'p', properties: Object.fromEntries(Object.entries(b.properties).map(([k, v]) => [k, type(v)])) }])); return new Response('{}'); }
  return new Response(JSON.stringify({ results: process.env.FAUX_VIDE ? [] : lire(), has_more: false }));
};
`);
  const ecrire = (f, s) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), s); };
  ecrire('telechargements/ft-journal.json', JSON.stringify([{ pag: 1, recherche: 'essai', nom: 'Camille ESSAI', titre: 'Praticienne', presentation: 'Presentation inventee', aCV: true, telecharge: true, dlRang: 0 }]));
  ecrire('telechargements/_cv-lot100/.debut-lot', '');
  ecrire('passe/cv.tsv', '=== TOUR 1 ===\n0\tDocument.pdf\tcamille.essai@example.com\t06 12 34 56 78\tCamille ESSAI camille.essai@example.com\tcouche\n');
  ecrire('passe/choix.json', '{"1":["Praticienne","A","votre projet","Vous massez depuis deux ans","votre projet"]}');
  ecrire('passe/passe.json', JSON.stringify({ date: '2026-12-28', requete: 'essai', cv: 40, parcourus: 60, sans_cv: 3, filtres: 0, secondes_extraction: 9 }));
  const cloturer = vide => spawnSync(bash, [u(path.join(SCRIPTS, 'passe.sh')), 'cloturer'], { cwd: d, env: { ...process.env, FT_DOSSIER: u(d), NOTION_TOKEN_FT: 'faux', FT_PROJET: '', FAUX_VIDE: vide, NODE_OPTIONS: '--require "' + u(faux) + '"' }, encoding: 'utf8', timeout: 60000 });
  const un = cloturer('1');
  assert.equal(un.status, 2, un.stdout + un.stderr); assert.match(un.stdout, /relu=0 attendu=1/);
  const deux = cloturer('');
  assert.equal(deux.status, 0, deux.stdout + deux.stderr); assert.match(deux.stdout, /doublons=1 a ecrire=0/);
  assert.equal(JSON.parse(fs.readFileSync(base, 'utf8')).length, 1);
  const [p] = JSON.parse(fs.readFileSync(path.join(d, 'routine-passes.json'), 'utf8')).slice(-1);
  assert.deepEqual([p.fiches, p.entrees], [1, 1]);
});
test('relire-cv : texte et image du CV, meme avec MSYS_NO_PATHCONV', { skip: !(windows && fs.existsSync(bash)) }, t => {
  const u = f => f.replace(/\\/g, '/'), d = dossier(t), tour = path.join(d, 'telechargements', '_cv-lot100', 'tour-1', 'Downloads');
  fs.mkdirSync(tour, { recursive: true });
  fs.writeFileSync(path.join(tour, 'Document (3).pdf'), pdf('Camille Essai camille.essai@example.com'), 'latin1');
  const r = spawnSync(bash, [u(path.join(SCRIPTS, 'relire-cv.sh')), 'Document (3).pdf', 'Document (4).pdf'], { cwd: d, env: { ...process.env, FT_DOSSIER: u(d), MSYS_NO_PATHCONV: '1' }, encoding: 'utf8', timeout: 50000 });
  if (/absent/.test(r.stderr)) return t.skip('poppler absent');
  assert.match(r.stdout, /camille\.essai@example\.com/); assert.match(r.stdout, /== Document \(4\)\.pdf\nABSENT/); assert.equal(r.status, 1);
  assert.ok(fs.existsSync(r.stdout.match(/image : (.*)/)[1].trim()));
});
