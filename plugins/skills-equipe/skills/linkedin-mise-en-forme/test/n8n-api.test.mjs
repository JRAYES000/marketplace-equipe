import test from "node:test";
import assert from "node:assert/strict";
import { lireTable, depassementsAvecPublies, precedentsTable } from "../scripts/n8n-api.mjs";

const reponse = (corps, ok = true, status = 200) => ({ ok, status, headers: new Headers({ date: "Thu, 24 Dec 2026 17:23:26 GMT" }), json: async () => corps });

test("lireTable : suit les pages, rend l'heure du serveur, envoie la cle en en-tete", async () => {
  const vus = [];
  const pages = [{ data: [{ id: 1 }], nextCursor: "a b" }, { data: [{ id: 2 }] }];
  const r = await lireTable({ cle: "essai", recuperer: async (url, o) => { vus.push([url, o.headers["X-N8N-API-KEY"]]); return reponse(pages[vus.length - 1]); } });
  assert.deepEqual(r, { lignes: [{ id: 1 }, { id: 2 }], maintenant: "2026-12-24T17:23:26.000Z" });
  assert.match(vus[1][0], /cursor=a%20b$/);
  assert.equal(vus[0][1], "essai");
});

test("lireTable : une erreur HTTP ou une reponse sans lignes arrete tout, jamais une file vide en silence", async () => {
  await assert.rejects(lireTable({ cle: "x", recuperer: async () => reponse({}, false, 401) }), /HTTP 401/);
  await assert.rejects(lireTable({ cle: "x", recuperer: async () => reponse({ message: "?" }) }), /sans liste/);
});

test("depassementsAvecPublies : 2 posts deja partis + 1 a venir le meme jour = regle 1 ; un autre jour ou un autre compte ne compte pas", () => {
  const ligne = (id, heure, compte = "agency") => ({ id, compte, statut: "publie", format: "texte", texte: `Post ${id}`, publier_le: `2026-12-24T${heure}:00.000Z` });
  const lignes = [ligne(1, "08:00"), ligne(2, "10:00"), ligne(3, "09:00", "partners"), ligne(4, "09:30", "mdc")];
  const post = (date, compte = "julien-agency") => [{ id: "B", compte, date, heure: "18:00", texte: "Brouillon" }];
  const [c] = depassementsAvecPublies(post("2026-12-24"), lignes, 2);
  assert.equal(c.regle, 1);
  assert.match(c.motif, /3 posts .*dont 2 déjà publié/);
  assert.deepEqual(depassementsAvecPublies(post("2026-12-25"), lignes, 2), []);
  assert.deepEqual(depassementsAvecPublies(post("2026-12-24", "julien-partners"), lignes, 2), []);
});

test("precedentsTable : posts publies ou programmes avant le brouillon ; ni annule, ni annonce, ni autre compte, ni lui-meme", () => {
  const l = (id, jour, texte, plus = {}) => ({ id, compte: "agency", statut: "publie", format: "texte", texte, publier_le: `2026-12-${jour}T09:00:00.000Z`, source: "lot", ...plus });
  const lignes = [l(1, "10", "Premier **post** du compte"), l(2, "11", "Post retire", { statut: "annule" }), l(3, "12", "💼 Mission freelance IA : essai"),
    l(4, "13", "Signal", { source: "signal-linkedin (n8n 108)" }), l(5, "14", "Autre compte", { compte: "mdc" }), l(8, "14", "**Micro-mission PoC IA** — essai"), l(6, "15", "Deuxieme post", { statut: "a_publier" }), l(7, "20", "Post plus tardif")];
  const ids = (o) => precedentsTable(lignes, { compte: "julien-agency", ...o }).map((p) => p.id);
  assert.deepEqual(ids({ corps: "Brouillon neuf", jour: "2026-12-16" }), [6, 1]);
  assert.deepEqual(ids({ corps: "Deuxieme post", jour: "2026-12-30" }), [1], "deja dans la table : seulement ceux d'avant lui");
  assert.deepEqual(ids({ corps: "Brouillon neuf" }), [7, 6, 1]);
});
