#!/usr/bin/env node
// Usage : node scripts/controler-annonce.mjs <NN.final.txt> [autre.final.txt]...
// Structure imposee d'une annonce (etape 3 de SKILL.md) : ordre des blocs, tarif, gras, puces, bloc final mot
// pour mot, interdits. Le gras s'accepte en **markdown** ou en Unicode.
// Sortie 0 si aucun ecart, 1 sinon (un ecart par ligne). Un AVIS n'est pas un ecart.
import { readFileSync } from "node:fs";
import { normaliser } from "./docx.mjs";

export const TARIF = "800 € HT par jour";
export const BLOC_FINAL = [
  "👉 Vous avez fait un projet proche ? Racontez-le en commentaire : le contexte, ce que vous avez construit, ce que vous referiez autrement.",
  "Pour être retenu, créez votre fiche (lien en premier commentaire). Mes critères de sélection : le nombre de vos expériences sur des projets similaires, vos certifications officielles et votre tarif journalier.",
].join("\n\n");
const BLOCS = ["💼", "🎯", "🧭", "⚙", "📍", "👉"];
const GRAS = [TARIF + ".", "Ce que vous allez construire", "Qui je cherche", "Vous avez fait un projet proche ?"];
const INTERDITS = [
  [/https?:\/\/|www\.|lnkd\.in/i, "lien dans le texte"],
  [/#[\p{L}\d]/u, "hashtag"],
  [/[—–]/, "tiret long"],
  [/\bTTC\b|\$|dollars?\b/i, "tarif en TTC ou en dollars"],
  [/sur devis/i, "tarif sur devis"],
  [/vaut le coup|envoyez-lui|commentez oui|^source ?:/im, "formule interdite"],
  [/upwork/i, "mention d'Upwork"],
  [/[Vv]ous (?:vivez|habitez|résidez)|résidant|lieu de résidence|[Pp]rofils? (?:basés? (?:en|à)|en (?:Île-de-France|IDF|France|région|Europe|Belgique|Suisse|Luxembourg|Canada))/, "lieu de résidence demandé : écrire la contrainte de travail"],
];

const enGras = (s) => [...s].map((c) => {
  const p = c.codePointAt(0);
  const b = p >= 65 && p <= 90 ? 0x1d5d4 - 65 : p >= 97 && p <= 122 ? 0x1d5ee - 97 : p >= 48 && p <= 57 ? 0x1d7ec - 48 : 0;
  return b ? String.fromCodePoint(p + b) : c;
}).join("");

export function controler(brut) {
  const src = brut.replace(/^\uFEFF/, "").replace(/\r/g, "").trim();
  const t = normaliser(src.replace(/\*\*/g, "")), lignes = t.split("\n"), ecarts = [], avis = [];
  const rang = BLOCS.map((e) => lignes.findIndex((l) => l.startsWith(e)));
  BLOCS.forEach((e, i) => { if (rang[i] < 0) ecarts.push(`bloc absent : ${e}`); });
  if (rang.every((r) => r >= 0) && rang.some((r, i) => i && r < rang[i - 1])) ecarts.push("blocs dans le désordre");
  if (lignes[0].startsWith("💼 Mission freelance : ")) avis.push("ligne 1 sans « IA » : admis seulement si la mission n'en comporte pas");
  else if (!lignes[0].startsWith("💼 Mission freelance IA : ")) ecarts.push("ligne 1 : doit commencer par « 💼 Mission freelance IA : »");
  if (!lignes[0].endsWith(`${TARIF}.`)) ecarts.push(`ligne 1 : doit finir par « ${TARIF}. »`);
  const conditions = lignes[rang[4]] || "";
  if (!conditions.includes(`Rémunération : ${TARIF}.`)) ecarts.push(`Conditions : « Rémunération : ${TARIF}. » absent`);
  if (!/mission (?:freelance portée|repérée) par AI Skills Agency/.test(conditions)) ecarts.push("Conditions : mention « portée par AI Skills Agency » absente");
  for (const g of GRAS) if (!src.includes(`**${g}**`) && !src.includes(enGras(g))) ecarts.push(`gras manquant : ${g}`);
  const puces = lignes.filter((l) => l.startsWith("• "));
  if (puces.length !== 5) ecarts.push(`${puces.length} puce(s) au lieu de 5`);
  if (puces.some((l) => l.endsWith("."))) ecarts.push("point final sur une puce");
  if (!t.endsWith(normaliser(BLOC_FINAL))) ecarts.push("bloc final différent du texte imposé");
  for (const [motif, nom] of INTERDITS) if (motif.test(t)) ecarts.push(nom);
  if ((t.match(/\?/g) || []).length > 1) ecarts.push("une autre question que celle du bloc final");
  const n = [...src.replace(/\*\*/g, "")].length;
  if (n > 2100 || n < 1200) ecarts.push(`longueur : ${n} caractères (1 600 à 2 100)`);
  else if (n < 1600) avis.push(`${n} caractères, sous la cible de 1 600 : admis si la source n'en dit pas plus`);
  return { ecarts, avis };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/").replace(/^\//, "")}`) {
  const fichiers = process.argv.slice(2);
  if (!fichiers.length) { console.error("Usage : node scripts/controler-annonce.mjs <NN.final.txt>..."); process.exit(2); }
  let total = 0;
  for (const f of fichiers) {
    const { ecarts, avis } = controler(readFileSync(f, "utf8"));
    for (const e of ecarts) console.log(`ECART ${f} : ${e}`);
    for (const a of avis) console.log(`AVIS ${f} : ${a}`);
    total += ecarts.length;
  }
  console.log(`${total} ecart(s).`);
  process.exit(total ? 1 : 0);
}
