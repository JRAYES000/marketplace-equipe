import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lireDictionnaire } from "../scripts/dictionnaire.mjs";

const dossier = () => mkdtempSync(join(tmpdir(), "dico-"));
const poser = (d, mots) => {
  mkdirSync(join(d, "node_modules", "an-array-of-french-words"), { recursive: true });
  writeFileSync(join(d, "node_modules", "an-array-of-french-words", "index.json"), JSON.stringify(mots));
};
const interdit = () => assert.fail("aucune installation attendue");

test("lireDictionnaire : premier dossier qui l'a, puis le cache, sans rien installer", () => {
  const [vide, plein, cache] = [dossier(), dossier(), dossier()];
  poser(cache, ["cache"]);
  assert.deepEqual(lireDictionnaire({ dossiers: [vide], cache, installer: interdit }), ["cache"]);
  poser(plein, ["local"]);
  assert.deepEqual(lireDictionnaire({ dossiers: [vide, plein], cache, installer: interdit }), ["local"]);
});

test("lireDictionnaire : absent partout, installe dans le cache une seule fois", () => {
  const [vide, cache] = [dossier(), dossier()];
  let appels = 0;
  const installer = (d) => { appels++; poser(d, ["installe"]); };
  assert.deepEqual(lireDictionnaire({ dossiers: [vide], cache, installer }), ["installe"]);
  assert.deepEqual(lireDictionnaire({ dossiers: [vide], cache, installer }), ["installe"]);
  assert.equal(appels, 1);
});

test("lireDictionnaire : installation impossible, message clair avec la commande de repli", () => {
  const installer = () => { throw new Error("ENOTFOUND registry.npmjs.org"); };
  assert.throws(() => lireDictionnaire({ dossiers: [dossier()], cache: dossier(), installer }), /ENOTFOUND[\s\S]*npm ci/);
});
