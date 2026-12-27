import { test } from "node:test";
import assert from "node:assert/strict";
import { controler, BLOC_FINAL } from "../scripts/controler-annonce.mjs";
import { ecarts } from "../scripts/controler-faits.mjs";

const FINAL = BLOC_FINAL.replace("Vous avez fait un projet proche ?", "**Vous avez fait un projet proche ?**");
const REMPLI = "Une phrase de description factuelle, tirée de la source, pour donner sa taille normale à l'annonce. ".repeat(6).trim();
const annonce = (o = {}) => [
  `💼 Mission freelance IA : développeur d'agents IA, 3 mois, Paris. ${o.tarif ?? "**800 € HT par jour.**"}`,
  o.phrase ?? "Un cabinet veut automatiser sa prise de rendez-vous, sans changer de logiciel.",
  "🎯 **Ce que vous allez construire**", REMPLI,
  "Concrètement :\n• Relier l'agenda\n• Répondre aux messages\n• Relancer les absents\n• Passer la main\n• Former l'équipe",
  "🧭 **Qui je cherche**", o.profil ?? "Trois ans d'expérience en agents IA. Une expérience du secteur est appréciée.",
  "⚙️ Environnement : n8n, API LLM.",
  `📍 Conditions : ${o.mandat ?? "mission freelance portée par AI Skills Agency"}. 3 mois, 3 jours par semaine à Paris. Rémunération : ${o.remu ?? "800 € HT par jour"}.`,
  o.final ?? FINAL,
].join("\n\n");
const dit = (a, motif) => assert.ok(controler(a).ecarts.some((e) => e.includes(motif)), JSON.stringify(controler(a).ecarts));

test("une annonce conforme n'a aucun écart, gras markdown ou Unicode, fins de ligne Windows comprises", () => {
  assert.deepEqual(controler(annonce()).ecarts, []);
  assert.deepEqual(controler(annonce({ tarif: "𝟴𝟬𝟬 € 𝗛𝗧 𝗽𝗮𝗿 𝗷𝗼𝘂𝗿." }).replace(/\n/g, "\r\n")).ecarts, []);
  assert.deepEqual(controler(annonce({ mandat: "mission repérée par AI Skills Agency" })).ecarts, []);
  const sansIA = controler(annonce().replace("freelance IA :", "freelance :"));
  assert.deepEqual(sansIA.ecarts, []);
  assert.ok(sansIA.avis.some((a) => a.includes("sans « IA »")));
});

test("le tarif fixe est exigé en ligne 1 et dans les conditions", () => {
  dit(annonce({ tarif: "**Tarif sur devis.**" }), "ligne 1");
  dit(annonce({ remu: "450 € HT par jour" }), "Conditions");
  dit(annonce({ remu: "800 € TTC par jour" }), "TTC");
});

test("l'ancien nom de l'agence est signalé (bascule du 28/12/2026)", () => {
  dit(annonce({ mandat: "mission freelance portée par Claude Agency" }), "AI Skills Agency");
  dit(annonce({ mandat: "mission repérée par Claude Agency" }), "AI Skills Agency");
});

test("l'ancien bloc final, un lien, une question ou un lieu de résidence sont signalés", () => {
  dit(annonce({ final: "👉 **Vous vous reconnaissez ?** Créez votre fiche (lien en premier commentaire)." }), "bloc final");
  dit(annonce({ phrase: "Voir https://exemple.test pour le détail." }), "lien");
  dit(annonce({ phrase: "Un cabinet perd des rendez-vous. Et vous ?" }), "question");
  dit(annonce({ profil: "Un développeur IA. Vous vivez en Île-de-France." }), "résidence");
  dit(annonce({ profil: "Profils en Île-de-France uniquement." }), "résidence");
});

test("« profil à l'aise » n'est pas pris pour un lieu de résidence", () => {
  assert.deepEqual(controler(annonce({ profil: "Un profil à l'aise en Python, expert en agents IA." })).ecarts, []);
  assert.deepEqual(controler(annonce({ profil: "Un profil en IA ou en Python." })).ecarts, []);
});

test("le tarif fixe n'est pas un écart avec la source, un autre montant oui", () => {
  assert.deepEqual(ecarts("Durée : 3 mois. TJM : 450 €", "3 mois. 800 € HT par jour.", ["3 mois"]), []);
  assert.ok(ecarts("TJM : 450 €", "900 € HT par jour.").some((e) => e.includes("900€")));
});
