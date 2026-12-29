import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeIndex, findProducts, hasIngredientReference } from "./pk-search.ts";
const data = makeIndex(
  JSON.parse(readFileSync(new URL("./pk-index.json", import.meta.url), "utf8")),
);
const search = (query: string) => findProducts(data, query);
test("snapshot preserves source separation and leading zeros", () => {
  assert.equal(data.length, 28412);
  assert.equal(data.filter((row) => row.reg).length, 17686);
  assert.match(search("001541")[0].label, /BRUFEN/);
  assert.equal(search("1541").length, 0);
  assert.equal(search("00154").length, 0);
  assert.equal(search("unlistedxyz").length, 0);
});
test("Urdu digits, brand variations and exact strength units", () => {
  assert.ok(search("پیناڈول ۵۰۰ mg").some((row) => row.reg === "101138"));
  assert.ok(search("brufen 400 mg").some((row) => row.reg === "001541"));
  assert.equal(search("brufen 40mg").length, 0);
  assert.equal(search("brufen 400mcg").length, 0);
  assert.ok(search("Panadol 80mg/0.8ml").some((row) => row.reg === "101140"));
});
test("no brand inference, no single amoxicillin card for Augmentin", () => {
  const nameOnly = search("panadol extra").find((row) => !row.reg);
  assert.ok(nameOnly);
  assert.equal(hasIngredientReference(nameOnly, "paracetamol"), false);
  const combo = search("017297")[0];
  assert.equal(hasIngredientReference(combo, "amoxicillin"), false);
  assert.equal(
    hasIngredientReference(combo, "co-amoxiclav (amoxicillin with clavulanic acid)"),
    true,
  );
  assert.equal(hasIngredientReference(search("101138")[0], "paracetamol (acetaminophen)"), true);
});

import { matchingLessons, questionName, specialGuide } from "./medicine-guide.ts";
import { medicineWarning } from "./drug-info.ts";

test("questions keep the exact strength and work in three writing styles", () => {
  for (const q of [
    "What is Muscorex used for?",
    "Muscorex kis kaam ki hai?",
    "مسکوریکس کس کام کی ہے؟",
    "Is Muscorex safe for children?",
  ]) {
    const hits = search(questionName(q));
    assert.equal(specialGuide(hits[0]), "muscorex");
    assert.equal(specialGuide(hits.find((h) => !h.reg)!), null);
  }
  assert.equal(questionName("What is Brufen 400 mg used for?"), "brufen 400 mg");
});
test("combination tablets and injections cannot share safety guidance", () => {
  const [im, tablet] = search("thiocolchicoside");
  assert.equal(specialGuide(im), "muscorex");
  assert.equal(specialGuide(tablet), "perocell");
  assert.equal(specialGuide({ ...tablet, reg: im.reg }), null);
  assert.equal(specialGuide({ ...tablet, text: tablet.text.replace("paracetamol", "") }), null);
  assert.equal(specialGuide({ ...im, text: im.text.replace("2ml", "20ml") }), null);
});
test("extra references require ingredient words in registration-bearing listings", () => {
  const row = search("ceftriaxone")[0];
  assert.ok(matchingLessons(row).length);
  assert.deepEqual(matchingLessons({ ...row, reg: "" }), []);
  assert.deepEqual(matchingLessons({ ...row, text: "ceftriaxonez" }), []);
});
test("potential overdose and severe symptoms interrupt routine searches", () => {
  for (const q of [
    "Panadol overdose",
    "I took too much Muscorex",
    "زیادہ خوراک",
    "I cannot breathe",
  ])
    assert.equal(medicineWarning(q)?.kind, "emergency");
  assert.equal(medicineWarning("what is Panadol for?"), null);
});

import { packWords } from "./pack-label.ts";
test("pack photo suggestions use printed terms and labelled registration numbers only", () => {
  assert.deepEqual(packWords("GILLMAN PHARMACEUTICALS DML 137150\nCompany Limited", data), []);
  assert.deepEqual(packWords("Reg. No. 137150\nMUSCOREX 4mg/2ml\nThiocolchicoside", data), [
    "137150",
    "muscorex",
    "thiocolchicoside",
  ]);
  assert.deepEqual(packWords("PANADOL EXTRA\nParacetamol 500 mg", data), [
    "panadol",
    "paracetamol",
  ]);
  assert.deepEqual(packWords("Batch 137150\nMisspeltxyz", data), []);
});
