#!/usr/bin/env node
// Appelle un outil du serveur MCP Playwright depuis Bash (v11.12, 2026-12-05).
//
// Claude Desktop ne montre a la session qu'un outil Playwright sur 25 (serveur connecte, outils
// masques). Ce script lance le MEME serveur MCP (meme paquet, meme profil Chromium) derriere un
// relais local, qui le garde en vie d'un appel a l'autre : ecouteur de telechargements, page et
// session France Travail survivent, comme avec les outils MCP. Marche aussi en CLI.
//
//   node navigateur.js <outil> ['<arguments JSON>' | @fichier.json]
//   node navigateur.js browser_run_code_unsafe '{"filename":".playwright-mcp/ft-connexion.js"}'
//   node navigateur.js browser_snapshot
//   node navigateur.js outils      liste des outils du serveur
//   node navigateur.js etat        relais en marche ou non (code 0 / 1)
//   node navigateur.js arreter     browser_close, puis arret du relais
//
// A lancer depuis le dossier de la session, comme playwright.js : le serveur n'accepte en
// `filename` que ce dossier et son .playwright-mcp/. Le relais n'ecoute que 127.0.0.1, avec un
// jeton tire au hasard, range dans .playwright-mcp/relais.json.
//
// FT_PLAYWRIGHT_MCP    : chemin de cli.js du paquet @playwright/mcp
// FT_PROFIL_PLAYWRIGHT : profil Chromium (~/.chromium-claude)
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const dossier = path.join(process.cwd(), '.playwright-mcp');
const fichierEtat = path.join(dossier, 'relais.json');
const fichierJournal = path.join(dossier, 'relais.log');

function lireEtat() {
  try { return JSON.parse(fs.readFileSync(fichierEtat, 'utf8')); } catch { return null; }
}

function requete(etat, corps, delaiMs) {
  return new Promise((resolve, reject) => {
    const donnees = Buffer.from(JSON.stringify(corps));
    const req = http.request({
      host: '127.0.0.1', port: etat.port, path: '/appel', method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': donnees.length, 'x-jeton': etat.jeton },
    }, (res) => {
      const morceaux = [];
      res.on('data', (m) => morceaux.push(m));
      res.on('end', () => {
        try { resolve(JSON.parse(Buffer.concat(morceaux).toString('utf8'))); } catch (e) { reject(e); }
      });
    });
    if (delaiMs) req.setTimeout(delaiMs, () => req.destroy(new Error('delai depasse')));
    req.on('error', reject);
    req.end(donnees);
  });
}

async function relaisVivant() {
  const etat = lireEtat();
  if (!etat) return null;
  try {
    const r = await requete(etat, { action: 'ping' }, 3000);
    return r && r.ok ? etat : null;
  } catch { return null; }
}

async function assurerRelais() {
  let etat = await relaisVivant();
  if (etat) return etat;
  fs.mkdirSync(dossier, { recursive: true });
  try { fs.unlinkSync(fichierEtat); } catch {}
  const enfant = spawn(process.execPath, [__filename, '--relais'], {
    cwd: process.cwd(), detached: true, stdio: 'ignore', windowsHide: true,
  });
  enfant.unref();
  for (let i = 0; i < 100; i++) {
    await new Promise((r) => setTimeout(r, 200));
    etat = await relaisVivant();
    if (etat) return etat;
  }
  let fin = '';
  try { fin = fs.readFileSync(fichierJournal, 'utf8').split('\n').slice(-8).join('\n'); } catch {}
  throw new Error('le relais Playwright ne demarre pas.\n' + fin);
}

// ---------------------------------------------------------------- relais (processus de fond)

function relais() {
  fs.mkdirSync(dossier, { recursive: true });
  const journal = (t) => { try { fs.appendFileSync(fichierJournal, new Date().toISOString() + ' ' + t + '\n'); } catch {} };
  const cli = process.env.FT_PLAYWRIGHT_MCP
    || path.join(os.homedir(), 'Claude', 'Tools', 'playwright-mcp', 'node_modules', '@playwright', 'mcp', 'cli.js');
  const profil = process.env.FT_PROFIL_PLAYWRIGHT || path.join(os.homedir(), '.chromium-claude');
  if (!fs.existsSync(cli)) { journal('ERREUR : serveur MCP Playwright introuvable : ' + cli); process.exit(1); }

  // v11.21.1 : sous Claude Desktop, %LOCALAPPDATA%\ms-playwright est une copie privee de l'appli,
  // d'ou Chromium ne se lance pas (« spawn UNKNOWN », mesure le 20/12/2026 sur le portable) et que
  // la tache planifiee ne voit pas. Si ~/Claude/Tools/ms-playwright existe, c'est lui qui sert.
  const navigateurs = path.join(os.homedir(), 'Claude', 'Tools', 'ms-playwright');
  const env = { ...process.env };
  if (!env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync(navigateurs)) env.PLAYWRIGHT_BROWSERS_PATH = navigateurs;

  const serveur = spawn(process.execPath, [cli, '--browser', 'chromium', '--user-data-dir', profil], {
    cwd: process.cwd(), stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, env,
  });
  let suivant = 1;
  const attentes = new Map();
  let reste = '';
  const envoyer = (m) => serveur.stdin.write(JSON.stringify(m) + '\n');
  const appeler = (method, params) => new Promise((resolve, reject) => {
    const id = suivant++;
    attentes.set(id, { resolve, reject });
    envoyer({ jsonrpc: '2.0', id, method, params });
  });
  serveur.stdout.on('data', (d) => {
    reste += d.toString('utf8');
    let i;
    while ((i = reste.indexOf('\n')) >= 0) {
      const ligne = reste.slice(0, i).trim();
      reste = reste.slice(i + 1);
      if (!ligne) continue;
      let m;
      try { m = JSON.parse(ligne); } catch { journal('ligne illisible : ' + ligne.slice(0, 200)); continue; }
      if (m.id !== undefined && m.method) {
        // Requete du serveur : il demande les dossiers autorises, ou un ping.
        if (m.method === 'roots/list') envoyer({ jsonrpc: '2.0', id: m.id, result: { roots: [{ uri: pathToFileURL(process.cwd()).href, name: 'session' }] } });
        else if (m.method === 'ping') envoyer({ jsonrpc: '2.0', id: m.id, result: {} });
        else envoyer({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'non gere' } });
      } else if (m.id !== undefined && attentes.has(m.id)) {
        const a = attentes.get(m.id);
        attentes.delete(m.id);
        if (m.error) a.reject(new Error(m.error.message || JSON.stringify(m.error))); else a.resolve(m.result);
      }
    }
  });
  serveur.stderr.on('data', (d) => journal('serveur : ' + d.toString('utf8').trim().slice(0, 500)));
  const finir = (code) => { try { fs.unlinkSync(fichierEtat); } catch {} process.exit(code); };
  serveur.on('exit', (c) => {
    journal('serveur MCP arrete, code ' + c);
    for (const a of attentes.values()) a.reject(new Error('Connection closed : le serveur Playwright s\'est arrete'));
    finir(0);
  });

  const pret = appeler('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: { roots: { listChanged: false } },
    clientInfo: { name: 'france-travail-navigateur', version: '1' },
  }).then(() => envoyer({ jsonrpc: '2.0', method: 'notifications/initialized' }));

  const jeton = crypto.randomBytes(24).toString('hex');
  let dernier = Date.now();
  const ecoute = http.createServer((req, res) => {
    const morceaux = [];
    req.on('data', (m) => morceaux.push(m));
    req.on('end', async () => {
      const repondre = (o) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
      if (req.headers['x-jeton'] !== jeton) { res.writeHead(403); res.end(); return; }
      let c;
      try { c = JSON.parse(Buffer.concat(morceaux).toString('utf8')); } catch { res.writeHead(400); res.end(); return; }
      dernier = Date.now();
      try {
        await pret;
        if (c.action === 'ping') return repondre({ ok: true });
        if (c.action === 'outils') return repondre({ ok: true, resultat: await appeler('tools/list', {}) });
        if (c.action === 'arreter') {
          let fermeture = 'navigateur ferme';
          // Page figee : browser_close ne rend jamais la main (21/12/2026). Au bout de 8 s on tue le serveur, Chromium se ferme avec lui.
          try { await Promise.race([appeler('tools/call', { name: 'browser_close', arguments: {} }), new Promise((_, non) => setTimeout(() => non(new Error('page figee, serveur tue')), 8000))]); } catch (e) { fermeture = 'browser_close : ' + e.message; }
          repondre({ ok: true, resultat: fermeture });
          setTimeout(() => {
            // Page figee : l'arbre entier, sinon les processus orphelins de Chromium gardent le profil verrouille.
            if (process.platform === 'win32' && fermeture !== 'navigateur ferme') { try { spawnSync('taskkill', ['/T', '/F', '/PID', String(serveur.pid)], { windowsHide: true }); } catch {} }
            try { serveur.kill(); } catch {}
            finir(0);
          }, 200);
          return;
        }
        if (c.action === 'appel') return repondre({ ok: true, resultat: await appeler('tools/call', { name: c.name, arguments: c.arguments || {} }) });
        repondre({ ok: false, erreur: 'action inconnue' });
      } catch (e) {
        repondre({ ok: false, erreur: e.message });
      } finally { dernier = Date.now(); }
    });
  });
  ecoute.requestTimeout = 0;
  ecoute.headersTimeout = 0;
  ecoute.timeout = 0;
  ecoute.listen(0, '127.0.0.1', () => {
    fs.writeFileSync(fichierEtat, JSON.stringify({ port: ecoute.address().port, jeton, pid: process.pid, serveur: serveur.pid }));
    journal('relais pret, port ' + ecoute.address().port);
  });
  // Oublie apres 6 h sans appel : un relais ne survit pas a un lot abandonne.
  setInterval(() => {
    if (attentes.size === 0 && Date.now() - dernier > 6 * 3600 * 1000) { try { serveur.kill(); } catch {} finir(0); }
  }, 60000).unref();
}

// ---------------------------------------------------------------- client

function afficher(resultat) {
  let n = 0;
  for (const bloc of resultat.content || []) {
    if (bloc.type === 'text') process.stdout.write(bloc.text + '\n');
    else if (bloc.type === 'image' && bloc.data) {
      const ext = (bloc.mimeType || 'image/png').split('/')[1].replace('jpeg', 'jpg');
      const f = path.join(dossier, 'capture-' + Date.now() + '-' + (n++) + '.' + ext);
      fs.writeFileSync(f, Buffer.from(bloc.data, 'base64'));
      process.stdout.write('[image] ' + f + '\n');
    } else process.stdout.write('[' + bloc.type + ']\n');
  }
}

async function principal() {
  const [commande, brut] = process.argv.slice(2);
  if (!commande || commande === '--aide') {
    process.stdout.write('usage : node navigateur.js <outil|outils|etat|arreter> [\'<arguments JSON>\' | @fichier.json]\n');
    process.exit(commande ? 0 : 1);
  }
  if (commande === '--relais') return relais();
  if (commande === 'etat') {
    const e = await relaisVivant();
    process.stdout.write(e ? 'relais en marche (port ' + e.port + ')\n' : 'relais arrete\n');
    process.exit(e ? 0 : 1);
  }
  if (commande === 'arreter') {
    const e = await relaisVivant();
    if (!e) { process.stdout.write('relais deja arrete\n'); return; }
    const r = await requete(e, { action: 'arreter' });
    // Le relais sort 200 ms apres sa reponse : on attend qu'il ne reponde plus.
    for (let i = 0; i < 25 && await relaisVivant(); i++) await new Promise((x) => setTimeout(x, 200));
    process.stdout.write((r.resultat || r.erreur) + ', relais arrete\n');
    return;
  }
  const etat = await assurerRelais();
  if (commande === 'outils') {
    const r = await requete(etat, { action: 'outils' });
    if (!r.ok) throw new Error(r.erreur);
    for (const o of r.resultat.tools) process.stdout.write(o.name + '\n');
    return;
  }
  let args = {};
  if (brut) {
    const texte = brut.startsWith('@') ? fs.readFileSync(brut.slice(1), 'utf8') : brut;
    try { args = JSON.parse(texte); } catch (e) { throw new Error('arguments JSON illisibles : ' + e.message); }
  }
  const r = await requete(etat, { action: 'appel', name: commande.replace(/^(mcp__)?playwright[:_]+/, ''), arguments: args });
  if (!r.ok) throw new Error(r.erreur);
  afficher(r.resultat);
  if (r.resultat.isError) process.exit(1);
}

principal().catch((e) => { process.stderr.write('ERREUR : ' + e.message + '\n'); process.exit(1); });
