// Dictionnaire francais du controle des accents dans le gras (package an-array-of-french-words, MIT,
// 4,5 Mo). Le plugin arrive sans node_modules sur chaque poste et a chaque version : jusqu'au
// 24/12/2026, les scripts sortaient en ENOENT et chaque session recopiait le plugin pour lancer npm.
// Ordre : node_modules de la skill, celui de linkedin-carrousel (meme paquet), puis un cache qui
// survit aux mises a jour du plugin, rempli une seule fois par `npm ci` (version et empreinte du
// package-lock.json de la skill).
import { readFileSync, existsSync, mkdirSync, copyFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = fileURLToPath(new URL("..", import.meta.url));
const INDEX = ["node_modules", "an-array-of-french-words", "index.json"];
export const CACHE = join(homedir(), ".cache", "skills-equipe", "linkedin-mise-en-forme");
const DOSSIERS = [SKILL, join(SKILL, "..", "linkedin-carrousel")];

export function installerDans(cache, commande = "npm ci --ignore-scripts --no-audit --no-fund") {
  mkdirSync(cache, { recursive: true });
  for (const f of ["package.json", "package-lock.json"]) copyFileSync(join(SKILL, f), join(cache, f));
  // Rien sur stdout : la sortie des scripts se montre telle quelle avec le brouillon.
  execSync(commande, { cwd: cache, stdio: ["ignore", "ignore", "pipe"], timeout: 120000 });
}

export function lireDictionnaire({ dossiers = DOSSIERS, cache = CACHE, installer = installerDans } = {}) {
  const chemins = [...dossiers, cache].map((d) => join(d, ...INDEX));
  let trouve = chemins.find((c) => existsSync(c));
  if (!trouve) {
    console.error(`Dictionnaire absent : installation unique dans ${cache}`);
    try { installer(cache); } catch (e) {
      throw new Error(`Dictionnaire francais introuvable et installation en echec dans ${cache} : ${String(e.stderr || e.message).trim().slice(0, 300)}\nRelancer avec un acces reseau, ou lancer \`npm ci\` dans ${SKILL}`);
    }
    trouve = chemins[chemins.length - 1];
  }
  return JSON.parse(readFileSync(trouve, "utf8"));
}
